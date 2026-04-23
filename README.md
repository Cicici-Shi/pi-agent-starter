# pi-agent-starter

Standalone starter repo for building a custom agent tool on top of `@mariozechner/pi-ai` and the `openai-codex` OAuth flow.

This repo does three things out of the box:

- reads `openai-codex` credentials from `~/.pi/agent/auth.json`
- refreshes the OAuth token when needed
- sends prompts to the ChatGPT/Codex backend through `pi-ai`

## What This Is For

Use this when you want your own agent CLI or app, but you do not want to build the Codex auth and request plumbing from scratch.

This starter is intentionally small:

- `src/auth/pi-auth.ts`: credential loading, refresh, login, and status
- `src/llm/codex.ts`: minimal Codex request wrapper
- `src/cli.ts`: example CLI commands

## Install

```bash
npm install
```

## Auth

If you already logged in with `pi`, this starter can reuse that login automatically.

```bash
npm run auth:status
npm run auth:ping
```

If you want this repo to manage its own login flow:

```bash
npm run auth:login
```

Full auth notes are in [docs/auth.md](./docs/auth.md).

## Usage

Send a prompt:

```bash
npm run chat -- "你好"
```

Example output:

```text
你好！有什么我可以帮你的吗？
```

## Configuration

- `PI_AUTH_PATH`: override the auth file path. Default: `~/.pi/agent/auth.json`
- `CODEX_MODEL`: override the default model. Default: `gpt-5.4`
- `CODEX_SYSTEM_PROMPT`: override the default system prompt

## Suggested Next Steps

1. Add your own task runner or agent loop under `src/agent/`
2. Add tool abstractions under `src/tools/`
3. Replace the demo CLI parser with your preferred framework if needed
4. Add tests with mocked provider responses before expanding the surface area
