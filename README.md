# AZKAR

Halal certification readiness, training, mock audit and document preparation platform.

## Development
See [operations and setup](docs/OPERATIONS.md). Run npm ci, configure a fresh database and server-side environment, then npm run build. The Groq SDK intelligence service uses a private, locally provisioned knowledge corpus.

## Application
The preparation centre supports nine scheme selections, assessment history, evidence attachments, competency exercises, manual certification milestone tracking, and DOCX/XLSX/PDF/ZIP reports. AI guidance is separate from official certification decisions.

## Validation
GitHub Actions runs typechecking, lint, domain tests, production build and HTTP acceptance tests against a disposable synthetic database.

## Repository hygiene
Do not commit API keys, databases, private source documents or genuine applicant evidence.
