import Link from "next/link";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  PageHeader,
} from "@/components/ui/primitives";
import { ResourceForm } from "@/components/registry/resource-form";
import { ResourceTable } from "@/components/registry/registry-page";
import { formatValue, statusTone } from "@/components/registry/format";
import { archiveResourceAction } from "@/app/(app)/actions";
import { can } from "@/lib/domain/rbac";
import {
  getResource,
  RESOURCE_PERMISSIONS,
  type ResourceDefinition,
  type ResourceField,
} from "@/config/resources";
import type { RouteDefinition } from "@/config/route-registry";

type Row = Record<string, unknown>;

function isStatusField(field: ResourceField): boolean {
  return field.type === "select" && /status|severity|type/i.test(field.name);
}

function DetailRow({ field, value }: { field: ResourceField; value: unknown }) {
  const isStatus = isStatusField(field);
  return (
    <div className="flex flex-col gap-1 border-t border-tq-ln py-3 first:border-t-0 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="w-full shrink-0 text-sm text-tq-mut sm:w-56">{field.label}</dt>
      <dd className="min-w-0 flex-1 text-sm text-tq-ink">
        {isStatus ? (
          <Badge tone={statusTone(value)}>{String(value ?? "—").replaceAll("_", " ")}</Badge>
        ) : (
          formatValue(field.type, value)
        )}
      </dd>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: unknown }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex items-baseline gap-2 text-sm">
      <span className="text-tq-mut">{label}</span>
      <span className="text-tq-ink">{formatValue("date", value)}</span>
    </div>
  );
}

export function ResourceDetailPage({
  route,
  row,
  role,
  backPath,
}: {
  route: RouteDefinition;
  row: Row;
  role: string;
  backPath: string;
}) {
  const resource = route.resourceKey ? getResource(route.resourceKey) : undefined;
  if (!resource) return <EmptyState title="Nothing to show" />;

  const recordId = String(row.id ?? "");
  const editPath = route.editPath?.replace(":id", recordId);
  const archivePermission = RESOURCE_PERMISSIONS[resource.key]?.archive;
  const canArchive = Boolean(
    resource.softDeleteField && archivePermission && can(role, archivePermission),
  );

  const fieldNames = new Set(resource.fields.map((field) => field.name));
  const extraColumns = resource.columns.filter((column) => !fieldNames.has(column.name));

  return (
    <div className="space-y-5">
      <PageHeader
        title={route.title}
        description={route.description}
        actions={
          <>
            <ButtonLink size="sm" variant="outline" href={backPath}>
              Back
            </ButtonLink>
            {editPath ? (
              <ButtonLink size="sm" href={editPath}>
                Edit
              </ButtonLink>
            ) : null}
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>{resource.label}</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col">
            {resource.fields.map((field) => (
              <DetailRow key={field.name} field={field} value={row[field.name]} />
            ))}
            {extraColumns.map((column) => (
              <DetailRow
                key={column.name}
                field={{
                  name: column.name,
                  label: column.label,
                  type: column.type === "status" ? "text" : (column.type ?? "text"),
                }}
                value={row[column.name]}
              />
            ))}
          </dl>

          <div className="mt-4 flex flex-col gap-1 border-t border-tq-ln pt-3 text-sm">
            <MetaRow label="Created" value={row.createdAt} />
            <MetaRow label="Updated" value={row.updatedAt} />
            <MetaRow label="Archived" value={row.archivedAt} />
          </div>
        </CardContent>
      </Card>

      {canArchive ? (
        <Card>
          <CardHeader>
            <CardTitle>Archive</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-tq-mut">
              Archived records stay available in the audit trail but disappear from active lists.
            </p>
            <form action={archiveResourceAction} className="mt-3">
              <input type="hidden" name="resourceKey" value={resource.key} />
              <input type="hidden" name="recordId" value={recordId} />
              <input type="hidden" name="returnPath" value={backPath} />
              <Button type="submit" variant="danger" size="sm">
                Archive {resource.singular}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

export function ResourceEditPage({
  route,
  resource,
  row,
  backPath,
}: {
  route: RouteDefinition;
  resource: ResourceDefinition;
  row: Row;
  backPath: string;
}) {
  return (
    <div className="space-y-5">
      <PageHeader
        title={route.title}
        description={route.description}
        actions={
          <ButtonLink size="sm" variant="outline" href={backPath}>
            Back
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>{resource.label}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResourceForm
            resource={resource}
            returnPath={backPath}
            mode="edit"
            recordId={String(row.id ?? "")}
            initialValues={row}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function ResourceChildPage({
  route,
  resource,
  rows,
  total,
  parentTitle,
  backPath,
  newPath,
}: {
  route: RouteDefinition;
  resource: ResourceDefinition;
  rows: Row[];
  total: number;
  parentTitle: string;
  backPath: string;
  newPath?: string;
}) {
  return (
    <div className="space-y-5">
      <PageHeader
        title={route.title}
        description={route.description}
        actions={
          <>
            <ButtonLink size="sm" variant="outline" href={backPath}>
              Back
            </ButtonLink>
            {newPath ? (
              <ButtonLink size="sm" href={newPath}>
                New {resource.singular}
              </ButtonLink>
            ) : null}
          </>
        }
      />

      <p className="text-sm text-tq-mut">
        <Link href={backPath} className="font-medium text-tq-ink underline underline-offset-[3px]">
          {parentTitle}
        </Link>
      </p>

      <Card>
        <CardHeader>
          <CardTitle>
            {total} {total === 1 ? resource.singular : resource.label.toLowerCase()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResourceTable resource={resource} rows={rows} />
        </CardContent>
      </Card>
    </div>
  );
}
