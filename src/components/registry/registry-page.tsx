import Link from "next/link";
import {
  Badge,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/primitives";
import { ResourceForm } from "@/components/registry/resource-form";
import { formatValue, statusTone } from "@/components/registry/format";
import type { ResourceDefinition, ResourceColumn } from "@/config/resources";
import type { RouteDefinition } from "@/config/route-registry";
import { getResource } from "@/config/resources";

type Row = Record<string, unknown>;

function formatCell(column: ResourceColumn, value: unknown): string {
  return formatValue(column.type, value);
}

export function ResourceTable({ resource, rows }: { resource: ResourceDefinition; rows: Row[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title={`No ${resource.label.toLowerCase()} yet`}
        description={`Records you add will appear here and feed the JAKIM compliance score.`}
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {resource.columns.map((column) => (
            <TableHead key={column.name}>{column.label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={String(row.id ?? index)}>
            {resource.columns.map((column) => {
              const value = row[column.name];
              return (
                <TableCell key={column.name}>
                  {column.type === "status" ? (
                    <Badge tone={statusTone(value)}>
                      {String(value ?? "—").replaceAll("_", " ")}
                    </Badge>
                  ) : (
                    formatCell(column, value)
                  )}
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function RegistryPage({
  route,
  rows,
  total,
}: {
  route: RouteDefinition;
  rows: Row[];
  total: number;
}) {
  const resource = route.resourceKey ? getResource(route.resourceKey) : undefined;

  if (route.kind === "form" && resource) {
    return (
      <div className="space-y-5">
        <PageHeader title={route.title} description={route.description} />
        <Card>
          <CardHeader>
            <CardTitle>{resource.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResourceForm resource={resource} returnPath={route.path} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={route.title}
        description={route.description}
        actions={
          resource && resource.fields.length > 0 ? (
            <ButtonLink size="sm" href={`${route.path}/new`}>
              New {resource.singular}
            </ButtonLink>
          ) : undefined
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>
            {total} {total === 1 ? "record" : "records"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {resource ? (
            <ResourceTable resource={resource} rows={rows} />
          ) : (
            <EmptyState title="Nothing to show" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function RegistryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-sm font-medium text-tq-ink hover:underline">
      {children}
    </Link>
  );
}
