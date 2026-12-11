# AZKAR private HTTPS staging infrastructure

The fixed staging hostname is https://azkar-platform.seductivesulit.workers.dev. Do not overwrite the separate Appwrite workspace at azkar-workspace.seductivesulit.workers.dev.

## Topology

Cloudflare Worker azkar-platform -> VPC Service azkar-protected-uat -> named tunnel azkar-uat-origin (QUIC) -> protected loopback gateway 127.0.0.1:3263 -> AZKAR Next.js origin 127.0.0.1:3262.

Worker source: scripts/cloudflare-azkar-platform-worker.mjs. The deployed binding is AZKAR_ORIGIN (vpc_service). Preview URLs are disabled. No DNS purchase or paid service activation is required while VPC remains free. Review Cloudflare plan and beta pricing before any future expansion; never enable paid services automatically.

The gateway validates staging HTTP Basic credentials and the application enforces its own login. Never publish the staging password, tunnel credential, Telegram token or provider keys. The tunnel credential is kept in the existing LOCALAPPDATA/AZKAR/named-tunnel/origin.token file; do not copy it into source. Telegram uses the existing encrypted credential under LOCALAPPDATA. No direct public listening port is required.

## Recovery

Use the existing built release and UAT database. Launch scripts/start-unified-uat-local.mjs and scripts/private-uat-gateway.mjs only if their respective loopback services are absent. Run the existing cloudflared executable with tunnel --protocol quic run --token-file pointing to its local token file; never paste the credential into a command or log. Launch scripts/start-telegram.ps1 -EnableLocal -WebUrl https://azkar-platform.seductivesulit.workers.dev. Only one Telegram long-polling worker may run.

## Acceptance

Anonymous and incorrect gateway authorization return 401. Valid gateway authorization to /api/health returns 200 and the AZKAR build identity and migration version. Without an application session /telegram-workspace redirects to login and /api/azkar/telegram returns 401. Telegram registers the Mini App menu only after a verified HTTPS address is available. Test actual embedded-client login separately; Basic authentication support may vary. The desktop must remain online. This is protected UAT, not a high-availability production environment.
