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
  Progress,
  SectionTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/primitives";
import type { AlertSummary } from "@/lib/data/organization";
import type { Deadline } from "@/lib/data/dashboard";

const PRIORITY_TONE = {
  urgent: "danger",
  high: "danger",
  warning: "warning",
  info: "info",
} as const;

export function AlertsPage({ summary }: { summary: AlertSummary }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Alerts"
        description="Every compliance alert raised by the platform, highest priority first."
      />
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Total", value: summary.stats.total },
          { label: "Urgent", value: summary.stats.urgent },
          { label: "High", value: summary.stats.high },
          { label: "Warning", value: summary.stats.warning },
        ].map((tile) => (
          <Card key={tile.label}>
            <CardContent className="p-4">
              <p className="text-2xl font-semibold text-tq-ink">{tile.value}</p>
              <p className="text-xs text-tq-mut">{tile.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Alert feed</CardTitle>
        </CardHeader>
        <CardContent>
          {summary.alerts.length === 0 ? (
            <EmptyState title="No alerts" description="Your organisation has no open alerts." />
          ) : (
            <ul className="space-y-3">
              {summary.alerts.map((alert) => (
                <li key={alert.id} className="tq-panel p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-tq-ink">{alert.title}</p>
                      <p className="text-xs text-tq-mut">{alert.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={PRIORITY_TONE[alert.priority]}>{alert.priority}</Badge>
                      <Link
                        href={alert.link}
                        className="text-xs font-medium text-tq-ink hover:underline"
                      >
                        Open
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function CalendarPage({ deadlines }: { deadlines: Deadline[] }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Calendar"
        description="Upcoming deadlines, audits, training and certificate expiries."
      />
      <Card>
        <CardHeader>
          <CardTitle>Next 180 days</CardTitle>
        </CardHeader>
        <CardContent>
          {deadlines.length === 0 ? (
            <EmptyState
              title="Nothing scheduled"
              description="No deadlines in the next 180 days."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Days</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deadlines.map((deadline) => (
                  <TableRow key={deadline.id}>
                    <TableCell>{new Date(deadline.date).toISOString().slice(0, 10)}</TableCell>
                    <TableCell>
                      <Link href={deadline.link} className="hover:underline">
                        {deadline.title}
                      </Link>
                    </TableCell>
                    <TableCell>{deadline.type.replaceAll("_", " ")}</TableCell>
                    <TableCell>{deadline.daysUntil}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export interface HasOverviewData {
  regime: string;
  manual: { status: string | null; version: string | null } | null;
  policy: { status: string | null; version: string | null } | null;
  meetings: number;
  trainings: number;
  reviews: number;
  sertu: number;
  requirements: Array<{ key: string; label: string; mandatory: boolean }>;
}

export function HasOverviewPage({ data }: { data: HasOverviewData }) {
  const tiles = [
    { label: "JKHD meetings", value: data.meetings, href: "/has/committee/meetings" },
    { label: "Training programmes", value: data.trainings, href: "/has/training" },
    { label: "HAS reviews", value: data.reviews, href: "/has/review" },
    { label: "Sertu records", value: data.sertu, href: "/has/sertu" },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="HAS System"
        description={`Effective regime: ${data.regime}. Manual, policy, committee, training and reviews required by MHMS 2020.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <Link key={tile.label} href={tile.href}>
            <Card className="transition-colors hover:border-accent-primary">
              <CardContent className="p-4">
                <p className="text-2xl font-semibold text-tq-ink">{tile.value}</p>
                <p className="text-xs text-tq-mut">{tile.label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>HAS Manual</CardTitle>
          </CardHeader>
          <CardContent>
            {data.manual ? (
              <div className="space-y-2">
                <p className="text-sm text-tq-ink">Version {data.manual.version ?? "—"}</p>
                <Badge tone={data.manual.status === "PUBLISHED" ? "success" : "warning"}>
                  {data.manual.status ?? "DRAFT"}
                </Badge>
              </div>
            ) : (
              <EmptyState
                title="No manual"
                description="MHMS §5(1) requires a Halal assurance manual."
              />
            )}
            <ButtonLink size="sm" href="/has/manual/new" className="mt-4">
              New manual
            </ButtonLink>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Halal Policy</CardTitle>
          </CardHeader>
          <CardContent>
            {data.policy ? (
              <div className="space-y-2">
                <p className="text-sm text-tq-ink">Version {data.policy.version ?? "—"}</p>
                <Badge tone={data.policy.status === "PUBLISHED" ? "success" : "warning"}>
                  {data.policy.status ?? "DRAFT"}
                </Badge>
              </div>
            ) : (
              <EmptyState
                title="No policy"
                description="MHMS §5(2) requires a signed halal policy."
              />
            )}
            <ButtonLink size="sm" href="/has/policy/new" className="mt-4">
              New policy
            </ButtonLink>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Applicable requirements</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {data.requirements.map((requirement) => (
              <li key={requirement.key} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-tq-ink">{requirement.label}</span>
                <Badge tone={requirement.mandatory ? "danger" : "neutral"}>
                  {requirement.mandatory ? "Mandatory" : "Recommended"}
                </Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export interface TraceabilityData {
  batches: number;
  releasedBatches: number;
  rawMaterials: number;
  validatedRawMaterials: number;
  controlPoints: number;
  recallSimulations: number;
  lastRecallDurationMs: number | null;
}

export function TraceabilityPage({ data }: { data: TraceabilityData }) {
  const coverage =
    data.rawMaterials > 0 ? Math.round((data.validatedRawMaterials / data.rawMaterials) * 100) : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Traceability"
        description="Forward and backward traceability from farm to finished product (MHMS §5(12))."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Production batches", value: data.batches },
          { label: "Released batches", value: data.releasedBatches },
          { label: "Raw materials", value: data.rawMaterials },
          { label: "Recall simulations", value: data.recallSimulations },
        ].map((tile) => (
          <Card key={tile.label}>
            <CardContent className="p-4">
              <p className="text-2xl font-semibold text-tq-ink">{tile.value}</p>
              <p className="text-xs text-tq-mut">{tile.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Raw material validation coverage</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-tq-mut">
            {data.validatedRawMaterials} of {data.rawMaterials} raw materials validated
          </p>
          <Progress
            value={coverage}
            className="mt-2"
            tone={coverage >= 80 ? "success" : "warning"}
          />
        </CardContent>
      </Card>

      <SectionTitle
        title="Recall readiness"
        description="MHMS §5(12)(d) requires a four-hour recall window."
      />
      <Card>
        <CardContent className="p-4">
          {data.lastRecallDurationMs === null ? (
            <EmptyState
              title="No simulation yet"
              description="Run a recall simulation to measure recovery time."
            />
          ) : (
            <p className="text-sm text-tq-ink">
              Last simulation completed in {Math.round(data.lastRecallDurationMs / 1000)} seconds.
            </p>
          )}
          <ButtonLink size="sm" href="/traceability/recall/simulate" className="mt-4">
            Simulate a recall
          </ButtonLink>
        </CardContent>
      </Card>
    </div>
  );
}

export interface SettingsData {
  organization: {
    name: string | null;
    country: string | null;
    industry: string | null;
    industrySize: string | null;
    mhmsMode: string | null;
    jakimScheme: string | null;
    siteCount: number | null;
    complianceMode: string | null;
  };
  members: Array<{ id: string; name: string | null; email: string | null; role: string | null }>;
}

export function SettingsPage({ data }: { data: SettingsData }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Organisation profile, team members and preferences."
      />

      <Card>
        <CardHeader>
          <CardTitle>Organisation</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            {[
              { label: "Name", value: data.organization.name },
              { label: "Country", value: data.organization.country },
              { label: "Industry", value: data.organization.industry },
              { label: "Size", value: data.organization.industrySize },
              { label: "MHMS mode", value: data.organization.mhmsMode },
              { label: "JAKIM scheme", value: data.organization.jakimScheme },
              { label: "Sites", value: data.organization.siteCount },
              { label: "Compliance mode", value: data.organization.complianceMode },
            ].map((entry) => (
              <div key={entry.label}>
                <dt className="text-xs uppercase tracking-wide text-tq-mut">{entry.label}</dt>
                <dd className="text-sm text-tq-ink">{entry.value ?? "—"}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>{member.name ?? "—"}</TableCell>
                  <TableCell>{member.email ?? "—"}</TableCell>
                  <TableCell>{member.role ?? "COMPANY_USER"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export interface SuperAdminData {
  organizations: number;
  users: number;
  demoOrganizations: number;
}

export function SuperAdminPage({ data }: { data: SuperAdminData }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Super Admin"
        description="Platform-wide organisation and account statistics."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Organisations", value: data.organizations },
          { label: "Users", value: data.users },
          { label: "Demo organisations", value: data.demoOrganizations },
        ].map((tile) => (
          <Card key={tile.label}>
            <CardContent className="p-4">
              <p className="text-2xl font-semibold text-tq-ink">{tile.value}</p>
              <p className="text-xs text-tq-mut">{tile.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
