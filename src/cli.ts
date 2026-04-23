#!/usr/bin/env node

import { getAuthStatus, getPiAuthPath, loginCodex } from "./auth/pi-auth.js";
import { promptCodex } from "./llm/codex.js";

function printHelp(): void {
	console.log(`pi-agent-starter

Usage:
  npm run auth:login
  npm run auth:status
  npm run auth:ping
  npm run chat -- "<prompt>"

Direct CLI:
  node --import tsx src/cli.ts auth login
  node --import tsx src/cli.ts auth status
  node --import tsx src/cli.ts auth ping
  node --import tsx src/cli.ts chat "<prompt>"
`);
}

async function run(): Promise<void> {
	const [command, subcommand, ...rest] = process.argv.slice(2);

	if (!command) {
		printHelp();
		return;
	}

	if (command === "auth" && subcommand === "login") {
		await loginCodex();
		return;
	}

	if (command === "auth" && subcommand === "status") {
		console.log(JSON.stringify(getAuthStatus(), null, 2));
		return;
	}

	if (command === "auth" && subcommand === "ping") {
		const result = await promptCodex("Reply with exactly OK", {
			systemPrompt: "You are a terse assistant. Follow the user exactly.",
			maxTokens: 20,
			reasoning: "minimal",
		});
		console.log(
			JSON.stringify(
				{
					authPath: getPiAuthPath(),
					modelId: result.modelId,
					stopReason: result.message.stopReason,
					text: result.text,
				},
				null,
				2,
			),
		);
		return;
	}

	if (command === "chat") {
		const prompt = rest.join(" ").trim();
		if (!prompt) {
			throw new Error("Missing prompt. Usage: npm run chat -- \"你好\"");
		}

		const result = await promptCodex(prompt);
		console.log(result.text);
		return;
	}

	printHelp();
}

run().catch((error) => {
	const message = error instanceof Error ? error.message : String(error);
	console.error(message);
	process.exit(1);
});
