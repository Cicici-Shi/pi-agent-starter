import { completeSimple, getModels, type AssistantMessage, type Context, type ThinkingLevel } from "@mariozechner/pi-ai";
import { resolveCodexApiKey } from "../auth/pi-auth.js";

const DEFAULT_MODEL_ID = process.env.CODEX_MODEL || "gpt-5.4";
const DEFAULT_SYSTEM_PROMPT = process.env.CODEX_SYSTEM_PROMPT || "You are a concise assistant.";

export interface PromptCodexOptions {
	modelId?: string;
	systemPrompt?: string;
	maxTokens?: number;
	reasoning?: ThinkingLevel;
}

export interface PromptCodexResult {
	modelId: string;
	text: string;
	message: AssistantMessage;
}

function resolveModel(modelId: string = DEFAULT_MODEL_ID) {
	const model = getModels("openai-codex").find((candidate) => candidate.id === modelId);
	if (!model) {
		const available = getModels("openai-codex")
			.map((candidate) => candidate.id)
			.join(", ");
		throw new Error(`Unknown openai-codex model '${modelId}'. Available: ${available}`);
	}
	return model;
}

function extractText(message: AssistantMessage): string {
	return message.content
		.filter((content): content is Extract<AssistantMessage["content"][number], { type: "text" }> => content.type === "text")
		.map((content) => content.text)
		.join("");
}

export async function promptCodex(userPrompt: string, options: PromptCodexOptions = {}): Promise<PromptCodexResult> {
	const apiKey = await resolveCodexApiKey();
	const model = resolveModel(options.modelId);
	const context: Context = {
		systemPrompt: options.systemPrompt || DEFAULT_SYSTEM_PROMPT,
		messages: [
			{
				role: "user",
				content: userPrompt,
				timestamp: Date.now(),
			},
		],
	};

	const message = await completeSimple(model, context, {
		apiKey,
		maxTokens: options.maxTokens ?? 400,
		reasoning: options.reasoning ?? "minimal",
	});

	return {
		modelId: model.id,
		text: extractText(message),
		message,
	};
}
