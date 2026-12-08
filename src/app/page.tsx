import Link from "next/link";
import Image from "next/image";
import { BrandLockup, COPYRIGHT } from "@/components/layout/brand";
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  ShieldCheck,
  Brain,
  GraduationCap,
} from "lucide-react";
const features = [
  {
    icon: BookOpen,
    title: "Regulatory intelligence",
    body: "Versioned Malaysian Halal references, clause assurance and source review.",
  },
  {
    icon: GraduationCap,
    title: "Learning and competency",
    body: "Role-based playbooks, knowledge assessments and reviewed practical work.",
  },
  {
    icon: ClipboardCheck,
    title: "Audit preparation",
    body: "Mock audits, findings, evidence review and corrective action.",
  },
  {
    icon: FileText,
    title: "Controlled documents",
    body: "Prepare, review, revise and export applicant documents.",
  },
  {
    icon: Brain,
    title: "AZKAR intelligence",
    body: "Source-grounded bilingual guidance and predictive workload insights.",
  },
  {
    icon: ShieldCheck,
    title: "Continuous assurance",
    body: "Manage HAS, IHCS, materials, traceability and internal action plans.",
  },
];
export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="azkar-brand-header">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" aria-label="AZKAR home">
            <BrandLockup />
          </Link>
          <nav className="flex gap-3 items-center">
            <Link href="/help" className="hidden text-sm sm:block">
              Help centre
            </Link>
            <Link href="/login" className="azkar-gold-button">
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <section className="azkar-hero">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-14 lg:grid-cols-[1fr_1fr] lg:py-20">
          <div>
            <p className="azkar-eyebrow">Prepare · Learn · Verify</p>
            <h1 className="mt-5 max-w-xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
              Confidence in every Halal preparation.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/75">
              A dedicated workspace for Malaysian Halal certification preparation, practical
              training, internal assurance and mock audit readiness.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="azkar-gold-button">
                Open your workspace
              </Link>
              <Link
                href="/signup"
                className="rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Create organisation
              </Link>
            </div>
          </div>
          <div className="azkar-art">
            <Image
              src="/brand/azkar-original.webp"
              alt="AZKAR — Halal Audit & Compliance Training"
              width={1376}
              height={768}
              priority
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-12">
        <p className="azkar-section-label">One connected workspace</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight">
          From learning to audit readiness
        </h2>
        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <article key={title} className="azkar-feature">
              <Icon size={24} className="text-tq-ok" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-tq-mut">{body}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="border-t border-tq-ln px-6 py-6 text-center text-xs text-tq-mut">
        {COPYRIGHT}
        <p className="mt-2">
          Certification preparation and training platform. Official submissions and decisions remain
          with the competent authority.
        </p>
      </footer>
    </main>
  );
}
