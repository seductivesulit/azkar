# AZKAR Telegram service channel

Bot: https://t.me/adzkar_bot

The worker shares the platform's 24 specialist definitions, task contracts, hash-verified public regulatory corpus, curriculum catalogue, and quota-governed operational AI routing. The 18 authenticated web service routes are listed by /services; /open ROUTE opens a configured HTTPS web origin. The Telegram channel does not expose tenant data, official assessment answer keys, credentials or certification actions.

## Commands

- /start, /menu, /help: service menu and keyboard.
- /specialists: current specialist registry; each specialist is also a command.
- /ask [specialist] question: public retrieval and checklist; no hosted AI egress.
- /ai [en|ms|ar|zh] [specialist] question: explicit consent for configured public-only AI; shared NVIDIA, Groq, Cloudflare and OpenRouter policy and quotas, optional Ollama extract selection, deterministic retrieval fallback. Source excerpts remain in their original language.
- /academy and /course ID: original course overviews, not training accreditation or formal exam results.
- /services and /open ROUTE: authenticated workflow handoff.
- /privacy, /status, /language, /web: data handling and service information.

## Windows deployment

Provision the current BotFather token through scripts/start-telegram.ps1 -Provision only when required. The encrypted token is stored under LOCALAPPDATA for the current Windows account. The standard launcher uses it without re-entry. Never commit or transmit tokens. Rotate any token disclosed in chat.

Run scripts/start-telegram.ps1 to start the public service, or add -EnableLocal for opt-in local extract selection. A verified HTTPS web origin may be supplied with -WebUrl. Do not publish a temporary private staging address as a public production URL. Hosted AI requires -EnableHosted -VerifiedFreeProviders followed by the providers whose current free-account eligibility the operator has verified. Existing encrypted provider credentials are loaded from the established AZKAR secret store. Optional -ProviderEnvFile loads only the existing Groq key. Do not assert free-account eligibility merely to make a provider run.

The worker sets the official bot name, command catalogue, descriptions, and the existing AZKAR brand icon. Its profile-photo upload is non-blocking. It uses one long-polling worker and rejects an existing webhook. The update offset and brand digest are the only persistent service state besides the process lock. A stale lock may be removed only after verifying that no Telegram worker is running. No chat message text or private user identifier is logged. User message delivery is at-most-once; a failed reply may require resending the question.

## Acceptance

Typecheck, lint, Telegram-specific tests and public corpus self-test must pass. Live activation requires actual bot identity, command registration and successful long-polling. Hosted providers require separate live inference qualification. Account linking is opt-in through the authenticated /telegram page and /link. The code expires after five minutes, is stored only as a SHA-256 digest and is consumed transactionally. /myaccount returns personal counts only; /unlink or the web disconnect button revokes access. No private data is sent to hosted AI. Tenant-specific write transactions and permanent HTTPS hosting require separate qualification.

## Account connection

The pairing page requires an existing AZKAR session, current organization membership and explicit confirmation. It rejects cross-origin POST requests. Each account and chat can have only one active link. Membership changes and disabled accounts deny linked summaries. Telegram chat IDs are stored for the account association, not chat content. Never share pairing codes. For higher-risk workflows use the authenticated web platform.
