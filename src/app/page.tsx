import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AZKAR",
  description:
    "Halal certification management for Malaysian food businesses — certificates, audits, NCRs, HAS system, supply chain and traceability under MHMS 2020.",
};

export default function PublicHomePage() {
  return (
    <main className="min-h-screen bg-tq-bg">
      <header className="border-b border-tq-ln">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-tq-ink">
            <span className="flex size-8 items-center justify-center rounded-md bg-accent-primary text-xs font-bold text-tq-ink">
              TQ
            </span>
            AZKAR
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/help" className="px-3 py-2 text-sm text-tq-mut hover:text-tq-ink">
              Help Center
            </Link>
            <Link
              href="/login"
              className="rounded-md bg-tq-ink px-3 py-2 text-sm font-medium text-tq-bg hover:opacity-90"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-20">
        <p className="text-xs font-medium uppercase tracking-wider text-tq-mut">MHMS 2020</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-tq-ink">
          Halal certification management, from certificate to recall.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-tq-mut">
          AZKAR keeps your Halal certificates, audits, non-conformances, internal halal assurance
          system, suppliers, raw materials and traceability in one controlled workspace, and scores
          your readiness against the Malaysian Halal Management System 2020.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/login"
            className="rounded-md bg-tq-ink px-5 py-2.5 text-sm font-medium text-tq-bg hover:opacity-90"
          >
            Sign in to your workspace
          </Link>
          <Link
            href="/signup"
            className="rounded-md border border-tq-ln px-5 py-2.5 text-sm font-medium text-tq-ink hover:bg-tq-fill"
          >
            Create an organisation
          </Link>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Certificates and documents",
              body: "Register JAKIM certificates, controlled documents and laboratory analyses with expiry tracking.",
            },
            {
              title: "Audits and NCRs",
              body: "Schedule internal halal audits, run the checklist, and close non-conformances with evidence.",
            },
            {
              title: "HAS system",
              body: "Manual, policy, JKHD committee, training, HCP monitoring, reviews and Sertu records.",
            },
            {
              title: "Supply chain",
              body: "Approved suppliers, raw material halal status, receipt inspections and supplier requests.",
            },
            {
              title: "Traceability",
              body: "Production batches with forward and backward traceability and recall simulations.",
            },
            {
              title: "Readiness score",
              body: "A weighted JAKIM readiness score with ranked next actions and pillar breakdown.",
            },
          ].map((item) => (
            <article key={item.title} className="tq-card p-5">
              <h2 className="text-base font-semibold text-tq-ink">{item.title}</h2>
              <p className="mt-2 text-sm text-tq-mut">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-tq-ln">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-8 text-xs text-tq-mut">
          <p>AZKAR — reconstruction edition 3.0.</p>
          <p>
            Compliance content is informative; the official status is determined by JAKIM during the
            audit.
          </p>
        </div>
      </footer>
    </main>
  );
}
