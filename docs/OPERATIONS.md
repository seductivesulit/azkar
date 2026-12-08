# AZKAR development and operations

AZKAR is a Halal certification preparation, mock audit, evidence management and learning platform. The official application is submitted separately by the applicant.

## First local installation

1. Use Node.js 22 and npm. Run `npm ci`.
2. Copy `.env.example` to `.env`, set DATABASE_URL to a new local SQLite database and generate a fresh SESSION_SIGNING_SECRET (32 or more characters).
3. Run `npm run db:generate` and `npm run db:migrate`. Do not use destructive flags on existing databases.
4. For a disposable training database only, set AZKAR_ALLOW_DEMO_RESET=1 and run `npm run db:seed`. This seed resets existing records and creates publicly known demonstration accounts. Never run against genuine applicant records.
5. Run `npm run build` and `npm start` or `npm run dev`.

## AI and knowledge

Provide GROQ_API_KEY in .env.local or the deployment secret store; the default model is openai/gpt-oss-20b. Run `node scripts/azkar-ingest.mjs` from the original research workspace to provision the private local knowledge corpus. On another machine, install authorized source copies and the SHA-256 manifest under knowledge/azkar (or AZKAR_KNOWLEDGE_DIR). Do not commit the source corpus or applicant evidence. The application can start without a corpus; the AI endpoint reports no matching sources. Source labels describe provenance, not proof that a current standard has been independently reviewed.

## Checks

`npm run typecheck`, `npm run lint`, `npm test, npm run test:unit`, `npm run build`. HTTP acceptance tests use a copy of the synthetic database. GitHub Actions uses a fresh seeded fixture database and does not need a real Groq key.

## Release gates

Before shared or public deployment: remove demo accounts, review dependency advisories, verify tenant isolation and authentication, configure HTTPS and backups, establish authorized and effective-dated regulatory sources, validate all scheme workflows and document templates with competent reviewers.
