import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { loadInstitutionalProfile } from "@/lib/data/institutional-governance";
export default async function Page() {
  const c = await requireUser("/institutional-governance");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  const org = await prisma.organizations.findUnique({
    where: { id: c.organizationId },
    select: { name: true, country: true },
  });
  if (!org) notFound();
  const { operator, organisation, notice } = await loadInstitutionalProfile(
    c.organizationId,
    org.country,
  );
  const fields = [
    ["Institutional origin", operator.institutionalOrigin],
    ["State affiliation", operator.stateAffiliation],
    ["Institutional partner", operator.partner],
    ["Corporate domicile", operator.domicile],
    ["Operator classification", operator.classification],
    ["Regulatory coordination", operator.coordinationAuthority],
    ["FHCB classification", "Not applicable to the operator's stated role"],
  ];
  const context = [
    ["Registered country / territory", organisation.domicile],
    ["Operating country / territory", organisation.operatingCountry],
    ["Target market", organisation.targetMarket],
    [
      "Intended pathway",
      organisation.pathway === "DIRECT_JAKIM"
        ? "Direct JAKIM preparation"
        : "Authority / scheme assessment required",
    ],
    ["Declaration status", organisation.status],
  ];
  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs uppercase tracking-widest text-tq-mut">
          Governance / international jurisdiction
        </p>
        <h1 className="text-2xl font-bold">Institutional &amp; regulatory governance</h1>
        <p className="text-tq-mut">
          Separate institutional affiliation from corporate and operational jurisdiction.
        </p>
      </header>
      <section className="rounded-xl border border-tq-ln p-5">
        <h2 className="text-lg font-bold">{operator.name}</h2>
        <p className="text-sm text-tq-mut">{operator.role}</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {fields.map(([k, v]) => (
            <div key={k} className="rounded border border-tq-ln p-3">
              <dt className="text-xs text-tq-mut">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm">{operator.mandateStatus}</p>
      </section>
      <section className="rounded-xl border border-tq-ln p-5">
        <h2 className="text-lg font-bold">{org.name || "Organisation"} — applicant profile</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {context.map(([k, v]) => (
            <div key={k} className="rounded border border-tq-ln p-3">
              <dt className="text-xs text-tq-mut">{k}</dt>
              <dd className="font-semibold">{v || "Not recorded"}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm">{notice}</p>
      </section>
      <section className="rounded-xl border border-tq-ln p-5">
        <h2 className="font-bold">Direct JAKIM preparation workflow</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm">
          <li>Register legal entity and manufacturing or operating sites.</li>
          <li>
            Determine applicable scheme, jurisdiction, authority and host-country requirements.
          </li>
          <li>Prepare evidence, HAS / IHCS requirements, training and mock audit.</li>
          <li>Validate the authorised JAKIM application scope and submission pathway.</li>
          <li>
            Retain official decision and surveillance records; AZKAR does not issue certificates.
          </li>
        </ol>
      </section>
    </div>
  );
}
