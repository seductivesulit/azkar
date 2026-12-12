import { prisma } from "@/lib/db";
import { getResource, type ResourceDefinition } from "@/config/resources";

type Row = Record<string, unknown>;

interface Delegate {
  findMany(args: { where?: Row; orderBy?: Row; take?: number }): Promise<Row[]>;
  findFirst(args: { where: Row }): Promise<Row | null>;
  count(args: { where?: Row }): Promise<number>;
  create(args: { data: Row }): Promise<Row>;
  update(args: { where: Row; data: Row }): Promise<Row>;
  updateMany(args: { where: Row; data: Row }): Promise<{ count: number }>;
}

function delegateFor(resource: ResourceDefinition): Delegate {
  const delegates = prisma as unknown as Record<string, Delegate | undefined>;
  const delegate = delegates[resource.model];
  if (!delegate) {
    throw new Error(`Unknown Prisma model for resource "${resource.key}": ${resource.model}`);
  }
  return delegate;
}

export interface ResourceFilter {
  [key: string]: string | number | boolean | string[];
}

function buildWhere(
  resource: ResourceDefinition,
  organizationId: string,
  userId: string,
  filter?: ResourceFilter,
): Row {
  const where: Row = {};

  const scope = resource.scope ?? "organization";
  if (scope === "organization") where.organizationId = organizationId;
  if (scope === "user") where.userId = userId;

  /* Archived records stay in the audit trail but never appear in active lists. */
  if (resource.softDeleteField) where[resource.softDeleteField] = null;

  for (const [key, value] of Object.entries(filter ?? {})) {
    if (
      ["organizationId", "userId", "id", "AND", "OR", "NOT"].includes(key) ||
      key === resource.softDeleteField
    )
      continue;
    if (key === "scheduled") {
      if (value === true) where.scheduledDate = { not: null };
      continue;
    }
    if (key === "supplierLinked") {
      if (value === true) where.supplierId = { not: null };
      continue;
    }
    if (Array.isArray(value)) {
      where[key] = { in: value };
      continue;
    }
    where[key] = value;
  }

  return where;
}

export interface ResourceRows {
  rows: Row[];
  total: number;
}

/**
 * Loads a single record scoped to the caller's organisation. The scope filter
 * is part of the query, so a guessed identifier from another organisation can
 * never be read through the registry.
 */
export async function loadResourceRow(
  resourceKey: string,
  id: string,
  organizationId: string,
  userId: string,
): Promise<Row | null> {
  const resource = getResource(resourceKey);
  if (!resource) throw new Error(`Unknown resource "${resourceKey}"`);

  const delegate = delegateFor(resource);
  return delegate.findFirst({
    where: { ...buildWhere(resource, organizationId, userId), id },
  });
}

export async function loadResourceRows(
  resourceKey: string,
  organizationId: string,
  userId: string,
  filter?: ResourceFilter,
): Promise<ResourceRows> {
  const resource = getResource(resourceKey);
  if (!resource) throw new Error(`Unknown resource "${resourceKey}"`);

  const delegate = delegateFor(resource);
  const where = buildWhere(resource, organizationId, userId, filter);

  const rows = await delegate.findMany({
    where,
    ...(resource.orderBy ? { orderBy: { [resource.orderBy]: "desc" } } : {}),
    take: 200,
  });

  const total = await delegate.count({ where });

  return { rows, total };
}

function toFieldValue(type: string, raw: string | null): string | number | boolean | Date | null {
  if (raw === null || raw === undefined || raw === "") return null;
  if (type === "number") {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (type === "boolean") return raw === "true" || raw === "1";
  if (type === "date") {
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return raw;
}

export interface CreateRecordInput {
  resourceKey: string;
  organizationId: string;
  userId: string;
  values: Record<string, string | null>;
  extraValues?: Record<string, string | null>;
}

export async function createResourceRecord(input: CreateRecordInput): Promise<Row> {
  const resource = getResource(input.resourceKey);
  if (!resource) throw new Error(`Unknown resource "${input.resourceKey}"`);

  const data: Row = {};
  for (const field of resource.fields) {
    const raw = input.values[field.name];
    if (field.required && (raw === undefined || raw === null || raw === "")) {
      throw new Error(`Field "${field.label}" is required`);
    }
    if (field.type === "select" && raw && field.options && !field.options.includes(raw)) {
      throw new Error(`Field "${field.label}" has an invalid value`);
    }
    const value = toFieldValue(field.type, raw ?? null);
    if (value !== null) data[field.name] = value;
  }

  for (const [key, raw] of Object.entries(input.extraValues ?? {})) {
    if (raw === null || raw === undefined || raw === "") continue;
    if (key !== "auditId" || !["auditChecklists", "ncrs"].includes(resource.key))
      throw Error("Invalid parent relation");
    const parent = await prisma.audits.findFirst({
      where: { id: raw, organizationId: input.organizationId, archivedAt: null },
      select: { id: true },
    });
    if (!parent) throw Error("Parent record unavailable");
    data[key] = raw;
  }

  const scope = resource.scope ?? "organization";
  if (scope === "organization") data.organizationId = input.organizationId;
  if (scope === "user") data.userId = input.userId;

  const delegate = delegateFor(resource);
  return delegate.create({ data });
}

export interface UpdateRecordInput {
  resourceKey: string;
  id: string;
  organizationId: string;
  userId: string;
  values: Record<string, string | null>;
}

export async function updateResourceRecord(input: UpdateRecordInput): Promise<void> {
  const resource = getResource(input.resourceKey);
  if (!resource) throw new Error(`Unknown resource "${input.resourceKey}"`);

  const data: Row = {};
  for (const field of resource.fields) {
    const raw = input.values[field.name];
    if (raw === undefined) continue;
    if (field.required && (raw === null || raw === "")) {
      throw new Error(`Field "${field.label}" is required`);
    }
    if (field.type === "select" && raw && field.options && !field.options.includes(raw)) {
      throw new Error(`Field "${field.label}" has an invalid value`);
    }
    const value = toFieldValue(field.type, raw);
    if (value !== null) data[field.name] = value;
  }

  const delegate = delegateFor(resource);
  const scopeWhere = buildWhere(resource, input.organizationId, input.userId);
  const result = await delegate.updateMany({ where: { ...scopeWhere, id: input.id }, data });

  if (result.count === 0) throw new Error("The record no longer exists.");
}

export async function archiveResourceRecord(input: UpdateRecordInput): Promise<void> {
  const resource = getResource(input.resourceKey);
  if (!resource) throw new Error(`Unknown resource "${input.resourceKey}"`);
  if (!resource.softDeleteField) throw new Error("This record cannot be archived.");

  const delegate = delegateFor(resource);
  const scopeWhere = buildWhere(resource, input.organizationId, input.userId);
  const result = await delegate.updateMany({
    where: { ...scopeWhere, id: input.id },
    data: { [resource.softDeleteField]: new Date() },
  });

  if (result.count === 0) throw new Error("The record no longer exists.");
}
