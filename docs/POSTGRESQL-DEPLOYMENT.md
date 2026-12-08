# PostgreSQL deployment

The canonical model is prisma/schema.prisma. AZKAR_DB_PROVIDER=postgresql generates a provider-specific schema in prisma/postgresql, with committed PostgreSQL migrations in that directory. Set DATABASE_URL to an isolated database, run npm run db:generate and npm run db:migrate before startup. Never seed a real database. Existing databases require an explicit, tested upgrade rather than applying an empty-database baseline. Back up and verify restore first. Use the same supported Node 22 runtime in CI and deployment.
