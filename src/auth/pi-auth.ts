import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import type { OAuthCredentials } from "@mariozechner/pi-ai";
import { getOAuthApiKey, loginOpenAICodex } from "@mariozechner/pi-ai/oauth";

const DEFAULT_PI_AUTH_PATH = join(homedir(), ".pi", "agent", "auth.json");
const OPENAI_CODEX_PROVIDER = "openai-codex";

type ApiKeyCredential = {
	type: "api_key";
	key: string;
};

type OAuthCredential = {
	type: "oauth";
} & OAuthCredentials;

type AuthCredential = ApiKeyCredential | OAuthCredential;
type AuthFile = Record<string, AuthCredential>;

export interface AuthStatus {
	authPath: string;
	hasCredential: boolean;
	type?: AuthCredential["type"];
	expiresAt?: number;
	isExpired?: boolean;
}

export function getPiAuthPath(): string {
	return process.env.PI_AUTH_PATH || DEFAULT_PI_AUTH_PATH;
}

function ensureParentDir(authPath: string): void {
	const parent = dirname(authPath);
	if (!existsSync(parent)) {
		mkdirSync(parent, { recursive: true, mode: 0o700 });
	}
}

function readAuthFile(authPath: string = getPiAuthPath()): AuthFile {
	if (!existsSync(authPath)) {
		return {};
	}

	const raw = readFileSync(authPath, "utf8").trim();
	if (!raw) {
		return {};
	}

	return JSON.parse(raw) as AuthFile;
}

function writeAuthFile(data: AuthFile, authPath: string = getPiAuthPath()): void {
	ensureParentDir(authPath);
	writeFileSync(authPath, JSON.stringify(data, null, 2), "utf8");
	chmodSync(authPath, 0o600);
}

function collectOAuthCredentials(data: AuthFile): Record<string, OAuthCredentials> {
	const credentials: Record<string, OAuthCredentials> = {};

	for (const [provider, credential] of Object.entries(data)) {
		if (credential.type === "oauth") {
			credentials[provider] = credential;
		}
	}

	return credentials;
}

function getCodexCredential(data: AuthFile): AuthCredential | undefined {
	return data[OPENAI_CODEX_PROVIDER];
}

export function getAuthStatus(authPath: string = getPiAuthPath()): AuthStatus {
	const data = readAuthFile(authPath);
	const credential = getCodexCredential(data);

	if (!credential) {
		return { authPath, hasCredential: false };
	}

	if (credential.type === "oauth") {
		return {
			authPath,
			hasCredential: true,
			type: credential.type,
			expiresAt: credential.expires,
			isExpired: Date.now() >= credential.expires,
		};
	}

	return {
		authPath,
		hasCredential: true,
		type: credential.type,
	};
}

export async function resolveCodexApiKey(authPath: string = getPiAuthPath()): Promise<string> {
	const data = readAuthFile(authPath);
	const credential = getCodexCredential(data);

	if (!credential) {
		throw new Error(`No ${OPENAI_CODEX_PROVIDER} credential found in ${authPath}. Run 'npm run auth:login' first.`);
	}

	if (credential.type === "api_key") {
		return credential.key;
	}

	const refreshed = await getOAuthApiKey(OPENAI_CODEX_PROVIDER, collectOAuthCredentials(data));
	if (!refreshed) {
		throw new Error(`Failed to resolve OAuth credential for ${OPENAI_CODEX_PROVIDER}.`);
	}

	data[OPENAI_CODEX_PROVIDER] = {
		type: "oauth",
		...refreshed.newCredentials,
	};
	writeAuthFile(data, authPath);
	return refreshed.apiKey;
}

export async function loginCodex(authPath: string = getPiAuthPath()): Promise<void> {
	const rl = readline.createInterface({ input: stdin, output: stdout });

	try {
		const credentials = await loginOpenAICodex({
			onAuth: ({ url, instructions }) => {
				console.log("Open this URL in your browser to continue:");
				console.log(url);
				if (instructions) {
					console.log(instructions);
				}
			},
			onPrompt: async (prompt) => rl.question(`${prompt.message} `),
		});

		const data = readAuthFile(authPath);
		data[OPENAI_CODEX_PROVIDER] = {
			type: "oauth",
			...credentials,
		};
		writeAuthFile(data, authPath);

		console.log(`Saved ${OPENAI_CODEX_PROVIDER} credentials to ${authPath}`);
	} finally {
		rl.close();
	}
}
