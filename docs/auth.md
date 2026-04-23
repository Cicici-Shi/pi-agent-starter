# Auth Notes

## Default Behavior

This repo reads credentials from:

```text
~/.pi/agent/auth.json
```

Override with:

```bash
export PI_AUTH_PATH=/path/to/auth.json
```

The expected provider key is:

```json
{
  "openai-codex": {
    "type": "oauth",
    "access": "...",
    "refresh": "...",
    "expires": 0,
    "accountId": "..."
  }
}
```

## Login Flow

`npm run auth:login` uses the OpenAI Codex OAuth flow exposed by `@mariozechner/pi-ai/oauth`.

Practical notes:

- if `localhost:1455` works, the browser callback completes automatically
- if `localhost:1455` cannot be reached, paste the full callback URL back into the CLI
- credentials are stored locally and refreshed automatically when expired

## Limits

This is not an OpenAI Platform API key.

The saved token is an OAuth login bound to your ChatGPT/Codex account. Usage still depends on:

- your ChatGPT/Codex plan
- enterprise workspace permissions
- token expiry and refresh validity

## Security

- do not commit `auth.json`
- treat the refresh token as sensitive
- prefer a separate auth file if this repo is shared across users
