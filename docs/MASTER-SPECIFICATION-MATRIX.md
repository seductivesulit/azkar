# AZKAR master specification — engineering acceptance matrix

Baseline: user-supplied 1,141-line master specification, sections 1–15. This is a release acceptance register, not a certification decision. All feature states must be supported by implementation or tests; publisher identity is distinct from clause-level review.

## A–L operational coverage

| ID | Requirement family | Current implementation | Acceptance / remaining work |
|---|---|---|---|
| A | Onboarding, profile, personalized roadmap | Organization registration and onboarding, applicant profile, scheme, PIC, industry and nine certification milestones | Validate complete ownership, multi-premises, SKU, material, supplier and license dependency mapping; add verified eligibility rules and personalized stage owners. |
| B | Eligibility, readiness and gap analysis | Scheme/regime candidate controls, evidence references, revision history, score bounds and critical NCR cap on operational score | Verify each applicable clause and distinguish critical mandatory controls from guidance; Independent evidence-review workflow tied to saved revision and attachment fingerprints, distinct from self-assessment; verify authoritative critical classification and completeness across all schemes. |
| C | Academy and competency | 11 local playbooks, unit tracking, five role pathways and saved assessment sessions with server scoring | Expand every course to complete objectives, visuals, practical assignments, role-specific final exams and trainer-approved competency rubric; verified training provider records remain external. |
| D | Interactive mock audit | 22 scenario definitions, nine scheme variants, multi-stage sessions, evidence notes, immutable finalized exercise, feedback and structured downloadable report | Add adaptive interview dialogue, actual attachment review and human-verified observations; expand evidence-based scoring and more scheme-specific cases. |
| E | Documentation studio | 33 template families, applicant fields, guidance, source reference index, evidence and separate illustrative examples | Controlled document editor, application evidence linking, separate reviewer approval, issue, revision and archive history, and current/historical exports. Expand scheme-specific SOP content and complete worked illustrative samples. |
| F | Export centre | DOCX/XLSX/PDF, complete ZIP, SHA-256 manifest, individual exports | Render-test all output types and languages; implement company branding, report-specific page layouts, automatic contents where appropriate and export history. |
| G | Dashboard | Operational metrics, personal command centre, task portfolio, role-scoped team board | Command Centre separates self-assessment coverage from independent acceptance and includes recurring actions and in-app notifications. Add distinct role dashboard layouts, organization-level readiness aggregation, longitudinal analytics and management reports. |
| H | Internal audit and CAPA | Existing audit/NCR registers, team task evidence submission, separate reviewer, review history and dependency gate | Connect the evidence review state machine directly to existing NCR, audit and document lifecycle records; validate closure, recurrence, root cause and effectiveness. |
| I | Supplier and ingredient assurance | Existing supplier, certificate and material registers; maintenance queue for reassessment, expiry and unverified materials | Verify source/certificate relationships, risk scoring, actual approvals, document consistency and change-control lifecycle; no automatic Halal approval. |
| J | Collaboration | Organization-scoped assigned tasks, explicit reviewer, comments, prerequisite, optimistic revision, review evidence and approval history | Recurring personal actions generate exactly one next occurrence on completion; in-app notifications and calendar export use actual visible records. Add team recurrence, training assignment lifecycle, document-specific approval chains, email delivery and more granular roles. |
| K | Audit preparation command centre | Preparation centre, audit exercise, evidence and templates, readiness actions and command navigation | Integrate site-specific dependencies, verified evidence, audit schedules and final human review; distinguish simulated findings from actual findings. |
| L | Continuous compliance | 90-day and overdue certificate/document/supplier/material/audit/CAPA maintenance queue and assigned tasks | Add recurring task generation, approved process-change and ingredient-change workflows, renewal packs and regulatory alert delivery. |

## AI intelligence requirements

| Component | Implementation | Further acceptance |
|---|---|---|
| Professional responses | Groq GPT-OSS professional Markdown adapter by default, optional strict schema; validated headings, paragraphs, bullets, evidence tables, action-plan formatting, uncertainties and follow-ups; safe React rendering, cited source anchors, copy and Markdown export | Expert score regulatory answer quality, test both languages and screen-reader flows. |
| Context | Last two question/summary exchanges in the same page, bounded context, explicit provider consent | Opt-in conversation persistence with user/tenant isolation, 30-day inactivity expiration, deletion, revision protection and bounded turns. Verify scheduled retention cleanup, provider processing policy and authorized assessment context. |
| Retrieval | SHA-256 source validation, manifest-driven cache invalidation, BM25-style relevance, bilingual synonym expansion, source diversification | Semantic embeddings, vector/hybrid retrieval, gold-standard evaluation and document intelligence. |
| Regulatory review | 18 publisher register entries; internal review status, version, effective date, scope and history keyed to the exact local digest; superseded/needs-revision copies excluded from retrieval per organization | Full official source texts and amendments; expert validation; automated publisher change detection with human approval. |
| AI safety | Server-only provider key, authentication, request bounds, per-user rate limit, untrusted source instructions, reference validation | Claim-level entailment, adversarial injection tests, retention/PDPA review, usage and quality reporting. |
| Predictive ML | Maintenance deadlines and deterministic prioritization only | No predictive model claimed; acquire representative labeled data and evaluate calibration, bias, drift and impact before deployment. |

## Research reference baseline (checked 2026-12-06)

- JAKIM Halal Malaysia portal guidance and circular registers: https://www.halal.gov.my/ . Indexed circular register lists 1/2026 and 2/2026 on 16 February 2026 and 1/2025 on 28 November 2025. These are listing dates, not assumed effective dates. The complete primary circular texts still need reconciliation; portal direct fetch was unavailable in research.
- Standards Malaysia MySOL catalogue: https://mysol.jsm.gov.my/search-catalogue?keyword=halal . Confirmed catalogue identifiers: MS 1500:2019 confirmed 2024; MS 2400-1/-2/-3:2019 confirmed 2024; MS 2634:2019 confirmed 2025; MS 2738:2023; MS 2424:2019; MS 2636:2019. Obtain licensed standards for normative clause mapping. Do not treat catalogue descriptions as full standards.
- KPDN Trade Descriptions Act 2011 and Definition of Halal Order: https://www.kpdn.gov.my/images/2024/awam/akta/kpdn/Act%20730.pdf and https://www.kpdn.gov.my/images/2023/aktaPeraturan/perintah-perihal-dagangan-takrif-halal-2011.pdf . Reconcile current consolidated law and applicable certification/marking orders.
- JPDP Act 709 and guidelines: https://www.pdp.gov.my/en/akta709/ ; https://www.pdp.gov.my/en/akta/data-protection-by-design-guideline-dpbd/ ; https://www.pdp.gov.my/en/akta/automated-decision-making-and-profiling-guideline-admp/ . Assess data controller/processor roles, consent, cross-border processing, retention, breach response and DPO applicability.
- Groq strict structured outputs: https://console.groq.com/docs/structured-outputs ; model documentation https://console.groq.com/docs/model/openai/gpt-oss-20b .

## Architecture and workflow decisions

The current application runs Next.js, TypeScript, Prisma and SQLite locally. The GitHub repository is the integration baseline, with a locked dependency graph and CI synthetic database. Private knowledge files and secrets are provisioned separately. New durable tables are scoped by organization, and by individual when records are personal: AzkarSimulation, AzkarTeamTask, AzkarTeamEvent and AzkarSourceReview. API routes resolve the authenticated user's organization server-side, reject unsafe mutation origins, and validate inputs. Raw SQL uses parameter binding; separate reviewer and assignee prevent self-approval. Review events are append-only at the API level, not cryptographically immutable. The reviewer must inspect genuine evidence; a valid database reference alone is not proof.

## Required release gates

1. Pass TypeScript, lint, all domain and HTTP acceptance suites, fresh CI install and production build.
2. Test all three live Groq personas; test malformed structured answers, invalid citations, unavailable provider and source changes.
3. Review dependency advisories and plan tested major-version migration; no forced upgrade on the working release.
4. Execute independent role/tenant access tests, browser accessibility, responsive interaction, security and performance tests.
5. Secure deployment: unique secrets, HTTPS, no demo users, backup and restore exercise, operational monitoring, retention policy and authorized knowledge distribution.
6. Expert review of regulatory clauses, document templates, training outcomes and audit workflows.

No master-specification item may be declared complete solely because a screen exists or a code build succeeds.