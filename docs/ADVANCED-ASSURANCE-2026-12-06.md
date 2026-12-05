# AZKAR advanced assurance release — 6 December 2026

Scope: standalone certification preparation, internal training, mock audits and internal operational controls. The official application and decision remain external to AZKAR.

## Regulatory validation
- The clause register records source edition, SHA-256, exact PDF page and excerpt digest, decision, reviewer and timestamp. Version changes invalidate previous decisions. The local MHMS 2020 text comparisons are candidate findings, not current authority approval.
- Corrected recovered catalogue provisions for HE experience alternative, auditor qualifications, audit frequency, HCP/risk plan references, employee awareness, HAS review, labs and sertu.
- Consolidated reports disclose unresolved source validation separately from evidence readiness.
- Obtain licensed MS 1500, MS 2400 applicable parts, MS 2738 and other scheme-specific standards; reconcile complete current MPPHM and amendments, circulars and state-specific provisions using JAKIM and MySOL. Do not approve a research note as a primary document.

## Retrieval
- BGE-M3 runs via local Ollama loopback; corpus and model digests invalidate the index. BM25 + bilingual synonyms + vector similarity + reciprocal rank fusion, scope and source version filtering; lexical fallback is explicit.
- Build private index: `npx tsx scripts/index-azkar-semantic.ts`. Enable `AZKAR_SEMANTIC=1` only after successful index creation. Do not commit source corpus or embeddings.
- Evaluation requires a reviewed bilingual question/citation benchmark. Similarity is not evidence of regulatory correctness.

## Workload model
- Logistic regression estimates probability of late internal first approval (not certification success). Temporal holdout, minimum matured observations, class balance, baseline Brier improvement and ROC-AUC thresholds; abstention on insufficient or failed validation.
- Demo records excluded. Genuine outcome confirmation required. Synthetic tests demonstrate software behavior only. Prospective real-world calibration and independent evaluation remain required before operational decisions.

## Internal competency
- Eleven structured courses, 66 questions, role objectives, capstone tasks, 100-point practical rubric, knowledge and practical pass gates, source and curriculum version binding and assigned independent reviewer.
- This is an internal competency record; not an HPB-issued qualification or certificate. Validate learning content against current licensed sources and accredited provider curricula.

## Security controls and verification
- Origin enforcement on authentication mutations; persistent per-identity and global rate limits; atomic single-use password reset, session revocation, HTTP-only session cookies bounded to 30 days; narrower CSP and no-store private responses; internal report and certificate lookup organization-scoped; supplier portal hashed, unexpired, non-revoked token.
- Independent scanner workflow uses OWASP ZAP baseline against a fresh synthetic localhost production build, not public services. Reports retained as artifacts; warnings remain for review even when exit code permits warnings.
- Dependency overrides pin vulnerable transitive packages; verify clean installs, application build and all format exports. npm audit is evidence at its execution time, not a guarantee.
- Remaining: independently commissioned authenticated production penetration test, deployment TLS and infrastructure configuration, threat-model review, upload malware scanning and operational credential management. Do not label this an ASVS certification or independent human security audit.

Primary discovery: https://www.halal.gov.my/ ; https://mysol.jsm.gov.my/ ; https://www.islam.gov.my/ ; https://owasp.org/www-project-application-security-verification-standard/ ; https://www.zaproxy.org/docs/docker/baseline-scan/ ; https://ollama.com/library/bge-m3 .
