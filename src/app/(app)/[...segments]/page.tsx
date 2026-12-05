import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { resolveRoute } from "@/config/route-resolver";
import { loadResourceRow, loadResourceRows } from "@/lib/data/registry";
import { loadAuditChecklistDetail, loadAuditReport } from "@/lib/data/audit-workspace";
import {
  loadAlertsPage,
  loadCalendarPage,
  loadHasOverview,
  loadSettings,
  loadSuperAdmin,
  loadTraceability,
} from "@/lib/data/custom-pages";
import { getResource, RESOURCE_PERMISSIONS } from "@/config/resources";
import { Card, CardContent, CardHeader, CardTitle, PageHeader } from "@/components/ui/primitives";
import { RegistryPage } from "@/components/registry/registry-page";
import { ResourceForm } from "@/components/registry/resource-form";
import {
  ResourceChildPage,
  ResourceDetailPage,
  ResourceEditPage,
} from "@/components/registry/resource-detail";
import {
  AuditChecklistDetailPage,
  AuditReportPage,
} from "@/components/registry/audit-workspace";
import {
  AlertsPage,
  CalendarPage,
  HasOverviewPage,
  SettingsPage,
  SuperAdminPage,
  TraceabilityPage,
} from "@/components/custom/custom-pages";

export const dynamic = "force-dynamic";

function resolvePath(template: string, params: Record<string, string>): string {
  return template
    .split("/")
    .map((segment) => (segment.startsWith(":") ? (params[segment.slice(1)] ?? segment) : segment))
    .join("/");
}

/** Path of the collection a detail route belongs to, used for the back link. */
function collectionPath(
  template: string,
  params: Record<string, string>,
  idParam: string
): string {
  const segments = template.split("/");
  const index = segments.findIndex((segment) => segment === `:${idParam}`);
  const kept = index >= 0 ? segments.slice(0, index) : segments.slice(0, -1);
  return resolvePath(kept.join("/"), params);
}

/** Path of the parent record for child and form routes. */
function parentPath(template: string, params: Record<string, string>): string {
  return resolvePath(template.split("/").slice(0, -1).join("/"), params);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segments: string[] }>;
}): Promise<Metadata> {
  const { segments } = await params;
  const match = resolveRoute(`/${segments.join("/")}`);
  return { title: match ? match.route.title : "AZKAR" };
}

export default async function CatchAllPage({
  params,
}: {
  params: Promise<{ segments: string[] }>;
}) {
  const { segments } = await params;
  const pathname = `/${segments.join("/")}`;
  const match = resolveRoute(pathname);
  if (!match) notFound();

  const { route, params: routeParams } = match;
  const { user, organizationId, role } = await requireUser(pathname);

  if (route.kind === "custom") {
    switch (route.customKey) {
      case "alerts":
        return <AlertsPage summary={await loadAlertsPage(organizationId)} />;
      case "calendar":
        return <CalendarPage deadlines={await loadCalendarPage(organizationId)} />;
      case "has-overview":
        return <HasOverviewPage data={await loadHasOverview(organizationId)} />;
      case "traceability":
        return <TraceabilityPage data={await loadTraceability(organizationId)} />;
      case "settings":
        return <SettingsPage data={await loadSettings(organizationId)} />;
      case "super-admin": {
        if (role !== "SUPER_ADMIN") notFound();
        return <SuperAdminPage data={await loadSuperAdmin()} />;
      }
      case "audit-checklist": {
        const auditId = routeParams.id ?? "";
        const checklistId = routeParams.checklistId ?? "";
        const checklist = await loadAuditChecklistDetail(checklistId, auditId, organizationId);
        if (!checklist) notFound();
        return (
          <AuditChecklistDetailPage
            data={checklist}
            backPath={`/audits/${auditId}/checklists`}
          />
        );
      }
      case "audit-report": {
        const auditId = routeParams.id ?? "";
        const report = await loadAuditReport(auditId, organizationId);
        if (!report) notFound();
        return <AuditReportPage data={report} backPath={`/audits/${auditId}`} />;
      }
      default:
        notFound();
    }
  }

  if (route.kind === "detail" || route.kind === "edit") {
    if (!route.resourceKey) notFound();
    const idParam = route.idParam ?? route.params?.[0] ?? "id";
    const recordId = routeParams[idParam];
    if (!recordId) notFound();

    const row = await loadResourceRow(route.resourceKey, recordId, organizationId, user.id);
    if (!row) notFound();

    if (route.kind === "edit") {
      const resource = getResource(route.resourceKey);
      if (!resource) notFound();
      return (
        <ResourceEditPage
          route={route}
          resource={resource}
          row={row}
          backPath={parentPath(route.path, routeParams)}
        />
      );
    }

    return (
      <ResourceDetailPage
        route={route}
        row={row}
        role={role}
        backPath={collectionPath(route.path, routeParams, idParam)}
      />
    );
  }

  if (route.kind === "child") {
    if (!route.childResourceKey || !route.parentResourceKey || !route.parentParam) notFound();
    const childResource = getResource(route.childResourceKey);
    if (!childResource) notFound();

    const parentId = routeParams[route.parentParam];
    if (!parentId) notFound();

    const parent = await loadResourceRow(
      route.parentResourceKey,
      parentId,
      organizationId,
      user.id
    );
    if (!parent) notFound();

    const { rows, total } = await loadResourceRows(
      route.childResourceKey,
      organizationId,
      user.id,
      { [route.childFilterKey ?? "auditId"]: parentId }
    );

    const parentTitle = String(
      parent.title ?? parent.name ?? parent.auditNumber ?? parent.ncrNumber ?? "Parent record"
    );

    const createPermission = RESOURCE_PERMISSIONS[route.childResourceKey]?.create;
    const newPath =
      createPermission && can(role, createPermission)
        ? `${resolvePath(route.path, routeParams)}/new`
        : undefined;

    return (
      <ResourceChildPage
        route={route}
        resource={childResource}
        rows={rows}
        total={total}
        parentTitle={parentTitle}
        backPath={parentPath(route.path, routeParams)}
        newPath={newPath}
      />
    );
  }

  if (route.kind === "form") {
    if (!route.resourceKey) notFound();
    const resource = getResource(route.resourceKey);
    if (!resource) notFound();

    const parentParam = route.parentParam ?? route.params?.[0];
    const parentId = parentParam ? routeParams[parentParam] : undefined;
    const returnPath = parentParam ? parentPath(route.path, routeParams) : route.path;

    return (
      <div className="space-y-5">
        <PageHeader title={route.title} description={route.description} />
        <Card>
          <CardHeader>
            <CardTitle>{resource.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResourceForm
              resource={resource}
              returnPath={returnPath}
              hiddenFields={{
                parentResourceKey: route.parentResourceKey ?? "",
                parentId: parentId ?? "",
                childFilterKey: route.childFilterKey ?? "",
              }}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!route.resourceKey) notFound();
  const { rows, total } = await loadResourceRows(
    route.resourceKey,
    organizationId,
    user.id,
    route.filter
  );

  return <RegistryPage route={route} rows={rows} total={total} />;
}
