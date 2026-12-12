# AZKAR schema and release consolidation

## Database installation

The canonical schema is `prisma/schema.prisma`. SQLite and PostgreSQL have separate version-controlled baseline migrations. The PostgreSQL schema is generated from the canonical schema and is not an independent maintained model.

Fresh installation:

1. Set the correct `AZKAR_DB_PROVIDER` and `DATABASE_URL`.
2. Run `npm run db:generate` and `npm run db:migrate`.
3. Seed only a disposable demo database.

Existing SQLite installation:

1. Stop writes to the source database, make and verify a local backup, and choose a new empty database path.
2. Run `npm run db:migrate` against the new destination.
3. Run `python scripts/upgrade-sqlite.py <source.db> <destination.db>`.
4. Check the reported row counts and foreign-key check, then run acceptance tests against the destination. Switch the application's DATABASE_URL only after the checks pass.
5. Rollback: stop writes, restore the previous application release and its unchanged source database. Do not overwrite the original database or apply the empty baseline to it. Record and reconcile any writes made after cutover.

The upgrade copies matching columns in all mapped tables in a transaction, rejects missing mappings and nonempty destinations, renames synthetic demo email suffixes, revokes old refresh sessions, and checks row counts and integrity. It does not change applicant addresses or credentials. The former table identifiers exist only as explicit migration aliases. PostgreSQL existing-data migration must be separately qualified.

## Housekeeping acceptance evidence — 2026-12-09

- Canonical Prisma models: 110 (78 existing plus 32 formerly separate tables).
- Eight explicit database relationships added. The remaining original scalar field types and relationships require domain-specific validation, not automatic inference.
- SQLite baseline migration and client generation: passed.
- Existing local UAT copy: 110 tables, 159 records, 11 demo email fields changed, 32 refresh sessions revoked, zero foreign-key violations, source unchanged.
- New synthetic database recovery drill: 111 tables including Prisma migration history, 64 records, authenticated-encryption tamper rejection and zero foreign-key violations.
- TypeScript, production Webpack build, formatting: passed on the installed Node 26.2.0 workstation. Node 22 GitHub build/acceptance run 48127085614 and PostgreSQL run 48127086123 passed on the first housekeeping revision.
- Unit/component tests: seven passed, including after upgrading Vitest to 4.1.12. Local npm audit reported zero vulnerabilities after the dependency upgrade. Existing 24-script regression suite: passed, including operational provider routing.
- Regulatory catalogue: 167 records normalized; original source-language titles retained. English dictionary: 7,730 entries; duplicate translation conflicts require language review.
- The 90-item requirements register remains the acceptance record. Independent review and unqualified features remain open; no completion or review is fabricated.
- Existing MIT grant and copyright remain valid; the corporate brand/asset rights are addressed in COPYRIGHT.md.

This is an engineering remediation, not evidence of regulatory approval or production cutover.
