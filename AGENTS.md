# Repo Rules

- Put user-facing auth and setup docs in `docs/`, not in this file.
- Never commit `auth.json`, tokens, callback URLs, or any copied credentials.
- Reuse `~/.pi/agent/auth.json` by default; make auth path configurable via `PI_AUTH_PATH`.
- Keep the provider/auth layer separate from agent orchestration logic.
- After code changes, run `npm run check`.
