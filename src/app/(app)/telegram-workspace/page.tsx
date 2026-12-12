import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/domain/rbac";
import { desks } from "@/lib/domain/telegram-workspace";
import { specialistIds } from "@/lib/domain/azkar-specialist-prompts";
import { curricula } from "@/lib/domain/azkar-curriculum";
import { linkStatus } from "@/lib/data/telegram-link";
import { prisma } from "@/lib/db";
export const dynamic = "force-dynamic";

const numbers = ["01", "02", "03", "04", "05", "06", "07", "08"];
export default async function TelegramWorkspace() {
  const c = await requireUser("/telegram-workspace");
  if (!c.organizationId || !can(c.role, "dashboard:view")) notFound();
  const scope = { organizationId: c.organizationId, userId: c.user.id };
  const [linked, units, tasks, assigned] = await Promise.all([
    linkStatus(c.user.id, c.organizationId),
    prisma.azkarLearningProgress.count({ where: scope }),
    prisma.azkarTask.count({ where: scope }),
    prisma.azkarTeamTask.count({ where: { org: c.organizationId, ownerId: c.user.id } }),
  ]);
  return (
    <section className="mx-auto max-w-6xl space-y-6" aria-label="AZKAR Telegram workspace">
      <header className="relative overflow-hidden rounded-3xl bg-[#102c31] px-6 py-8 text-white sm:px-10 sm:py-10">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-28 h-80 w-80 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-16 h-56 w-56 rounded-full border border-white/10"
        />
        <div className="relative flex items-center gap-3">
          <Image
            src="/brand/azkar-icon.png"
            alt="AZKAR"
            width={48}
            height={48}
            className="rounded-xl bg-white object-contain"
            priority
          />
          <div>
            <p className="text-lg font-bold tracking-[0.14em] text-[#e2cf9b]">AZKAR</p>
            <p className="text-[10px] uppercase tracking-wider text-teal-100">
              Halal Intelligence &amp; Assurance
            </p>
          </div>
        </div>
        <p className="relative mt-8 text-xs font-medium tracking-widest text-[#e2cf9b]">
          PROFESSIONAL WORKSPACE
        </p>
        <h1 className="relative mt-2 max-w-xl text-3xl font-semibold leading-tight sm:text-4xl">
          Assurance, intelligence and competency. In one workspace.
        </h1>
        <p className="relative mt-3 max-w-xl text-sm leading-6 text-teal-50/80">
          Access specialist consultation, controlled evidence, learning and certification
          preparation through your authenticated AZKAR account.
        </p>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <Link
            href="/intelligence"
            className="rounded-xl bg-[#e2cf9b] px-5 py-3 text-sm font-semibold text-[#102c31]"
          >
            Start consultation
          </Link>
          <Link
            href="/telegram"
            className="rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold"
          >
            {linked ? "Manage Telegram connection" : "Connect Telegram"}
          </Link>
        </div>
      </header>
      <div className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Personal activity">
        {[
          [units, "Completed units", "/academy"],
          [tasks, "Personal tasks", "/dashboard"],
          [assigned, "Assigned team tasks", "/team-compliance"],
        ].map(([v, label, route]) => (
          <Link
            key={String(label)}
            href={String(route)}
            className="rounded-2xl border border-tq-ln bg-tq-bg p-3 sm:p-5"
          >
            <p className="text-2xl font-semibold tabular-nums sm:text-3xl">{v}</p>
            <p className="mt-1 text-xs text-tq-mut">{label}</p>
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-tq-mut">
            Integrated service desks
          </p>
          <h2 className="mt-1 text-xl font-semibold">Choose your next workflow</h2>
        </div>
        <p className="text-xs text-tq-mut">
          {specialistIds.length} specialist personas · {curricula.length} core curricula
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {desks.map((desk, i) => (
          <Link
            key={desk.id}
            href={"/" + desk.id}
            className="group flex min-h-40 flex-col rounded-2xl border border-tq-ln bg-tq-bg p-5 transition hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            <span className="mb-4 w-fit rounded-lg bg-[#e6faf3] px-2.5 py-1 font-mono text-xs font-semibold text-[#0a5c44]">
              {numbers[i]}
            </span>
            <h3 className="font-semibold">{desk.title}</h3>
            <p className="mt-1 flex-1 text-sm leading-5 text-tq-mut">{desk.description}</p>
            <p className="mt-4 text-xs font-semibold text-[#0a5c44] dark:text-teal-300">
              Open service <span aria-hidden="true">→</span>
            </p>
          </Link>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/clauses" className="rounded-2xl border border-tq-ln p-4 font-semibold">
          Clause intelligence <span aria-hidden="true">→</span>
        </Link>
        <Link href="/evidence-review" className="rounded-2xl border border-tq-ln p-4 font-semibold">
          Evidence review <span aria-hidden="true">→</span>
        </Link>
        <Link href="/command-centre" className="rounded-2xl border border-tq-ln p-4 font-semibold">
          Command centre <span aria-hidden="true">→</span>
        </Link>
        <Link href="/notifications" className="rounded-2xl border border-tq-ln p-4 font-semibold">
          Notifications <span aria-hidden="true">→</span>
        </Link>
      </div>
      <aside className="rounded-2xl border border-tq-ln p-4 text-xs leading-5 text-tq-mut">
        <strong>Trust and governance.</strong> Access follows current account permissions. AZKAR
        supports professional preparation and learning; official certification and religious
        determinations remain with the competent authorities. Do not send confidential evidence to
        Telegram.
      </aside>
    </section>
  );
}
