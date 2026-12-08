# Qualified local runtime startup

This gate is for the protected local AZKAR UAT deployment. It does not establish full production acceptance.

1. Install the approved dependency lockfile and build the release.
2. Set AZKAR_KNOWLEDGE_DIR to the authorized, local, hash-verified knowledge corpus. Do not commit the corpus or a personal filesystem path.
3. Set AZKAR_DB_PROVIDER, DATABASE_URL and the session signing configuration through the approved protected runtime configuration. Preserve the existing database ownership and backup plan.
4. Set AZKAR_AI_PROVIDER=ollama and AZKAR_OLLAMA_MODEL to the qualified local model for local generative tutoring. Keep external AI disabled unless independently authorized and qualified.
5. Run npm run runtime:preflight before deployment. A missing or corrupt corpus, absent model or unqualified dependency prevents a successful preflight.
6. Start via npm run start:qualified -- -H 127.0.0.1 -p <candidate-port>. Keep the application origin private. Use the authorized gateway for external access.
7. Verify actual local and authenticated external user journeys, including a real model response. Preflight only checks model availability; it cannot prove successful generation.
8. Promote only after the applicable acceptance and rollback gates pass.

Run node scripts/test-runtime-preflight.mjs for the isolated fixture regression.

The checked-in default npm start remains available for controlled CI and development scenarios without a corpus. Deployment procedures must use the qualified startup path.

The unzipper 0.12.5 check is deliberately tied to the qualified security release. Requalify and update it when changing that dependency. ExcelJS ordinary workbook exports and loading are supported; optional streaming WorkbookReader remains unqualified with this override.

Knowledge integrity is not copyright clearance, professional review or authority approval. Do not enable public source access merely because hashes match.
