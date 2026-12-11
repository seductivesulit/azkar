# AZKAR Telegram public service

Bot: https://t.me/adzkar_bot. The independent long-polling worker serves only short, eligible public official excerpts from the same hash-verified corpus as the web application. It does not authenticate a tenant, accept attachments, persist chat text, perform certification actions or expose private training or applicant records. Commands: /start, /help, /ask, /specialists, /privacy, /web. Use /ask has What is a Halal Assurance System?

## Windows deployment

Run scripts/start-telegram.ps1 -Provision on the authorized workstation; enter a current BotFather token at the secure prompt. The token is encrypted under the current Windows account in LOCALAPPDATA, outside Git. Rotate any token disclosed in chat. The launcher deliberately selects public retrieval only; hosted generation requires separately validated provider credentials and explicit operator authorization. No public web server or webhook is required. Keep only one polling worker; an existing webhook or competing poller must be resolved with the authorized operator, not silently removed. The worker stores only the update offset in its local state directory. A stale lock must be removed only after verifying that no worker is running. A failed send may require the user to retry; no messages are queued for replay. To stop, terminate the designated worker gracefully.

## Verification

Run npm run typecheck, npm run lint, npm run test:unit and node node_modules/tsx/dist/cli.mjs scripts/telegram-bot.ts --self-test with the installed corpus. Live acceptance additionally requires getMe identity, registered commands, successful polling, and actual /start and /ask replies from a Telegram account. Account linking, tenant-specific data access and hosted synthesis are separate acceptance gates. Never publish a bot token or private chat identifier.
