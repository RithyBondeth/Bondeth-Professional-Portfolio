import "server-only";
import {
  complete,
  primaryModel,
  hasProvider,
  ModelExtractionError,
} from "@/shared/server/ai/gateway";

import { NextResponse } from "next/server";
import { buildChatbotSystemPrompt } from "@/features/chatbot/server/knowledge";
import {
  buildChatCatalog,
  CHAT_TOOLS,
  describeCatalogForPrompt,
  executeChatTool,
} from "@/features/chatbot/server/tools";
import type { ChatStreamEvent } from "@/features/chatbot/domain/types";
import { getClientId, rateLimit } from "@/shared/server/rate-limit";

type ChatRole = "assistant" | "user";

type ChatMessage = {
  role: ChatRole;
  content: string;
};

type CompletionContentChunk = {
  text?: unknown;
  content?: unknown;
};

type CompletionToolCallDelta = {
  id?: unknown;
  index?: unknown;
  function?: { name?: unknown; arguments?: unknown };
};

type CompletionStreamChunk = {
  choices?: Array<{
    finish_reason?: string;
    delta?: {
      refusal?: unknown;
      content?: unknown;
      tool_calls?: CompletionToolCallDelta[];
    };
  }>;
};

type ToolCall = { id: string; name: string; arguments: string };

type UpstreamMessage =
  | { role: "system" | "user"; content: string }
  | {
      role: "assistant";
      content: string;
      tool_calls?: Array<{
        id: string;
        type: "function";
        function: { name: string; arguments: string };
      }>;
    }
  | { role: "tool"; tool_call_id: string; name: string; content: string };

const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 1_000;
const MAX_TOTAL_LENGTH = 6_000;
const RATE_LIMIT = 12;
const RATE_WINDOW_MS = 60_000;
const REQUEST_TIMEOUT_MS = 25_000;
/** Allow a repair only for malformed or unrecognized tool calls. */
const MAX_ROUNDS = 2;
function parseMessages(value: unknown): ChatMessage[] | null {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.length > MAX_MESSAGES
  ) {
    return null;
  }

  const messages: ChatMessage[] = [];
  let totalLength = 0;

  for (const valueMessage of value) {
    if (typeof valueMessage !== "object" || valueMessage === null) return null;

    const role = "role" in valueMessage ? valueMessage.role : undefined;
    const rawContent =
      "content" in valueMessage ? valueMessage.content : undefined;
    if (
      (role !== "assistant" && role !== "user") ||
      typeof rawContent !== "string"
    ) {
      return null;
    }

    const content = rawContent.trim();
    if (!content || content.length > MAX_MESSAGE_LENGTH) return null;

    totalLength += content.length;
    if (totalLength > MAX_TOTAL_LENGTH) return null;
    messages.push({ role, content });
  }

  return messages.at(-1)?.role === "user" ? messages : null;
}

function contentToText(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";

  return content
    .map((chunk) => {
      if (typeof chunk === "string") return chunk;
      if (typeof chunk !== "object" || chunk === null) return "";

      const typedChunk = chunk as CompletionContentChunk;
      if (typeof typedChunk.text === "string") return typedChunk.text;
      return typeof typedChunk.content === "string" ? typedChunk.content : "";
    })
    .join("");
}

/** Yields each `data:` payload of a server-sent-event body as parsed JSON. */
async function* readServerSentEvents(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) throw new Error("Incomplete stream");
      buffer += decoder.decode(value, { stream: true });

      let newline = buffer.indexOf("\n");
      while (newline !== -1) {
        const line = buffer.slice(0, newline).trim();
        buffer = buffer.slice(newline + 1);
        newline = buffer.indexOf("\n");

        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") return;

        try {
          yield JSON.parse(data) as CompletionStreamChunk;
        } catch {
          // A malformed keep-alive or partial frame; the next one carries on.
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Relays one streamed completion: text deltas go straight to the visitor,
 * tool-call fragments are stitched back together by index for the caller.
 */
async function relayCompletion(
  response: Response,
  send: (event: ChatStreamEvent) => void,
) {
  let text = "";
  const calls = new Map<number, ToolCall>();

  if (!response.body) return { text, toolCalls: [] };

  for await (const chunk of readServerSentEvents(response.body)) {
    const delta = chunk.choices?.[0]?.delta;
    if (
      delta?.refusal ||
      chunk.choices?.[0]?.finish_reason === "content_filter"
    )
      throw new ModelExtractionError("upstream");
    if (!delta) continue;

    const piece = contentToText(delta.content);
    if (piece) {
      text += piece;
      send({ type: "text", delta: piece });
    }

    delta.tool_calls?.forEach((fragment, position) => {
      const index =
        typeof fragment.index === "number" ? fragment.index : position;
      const call = calls.get(index) ?? { id: "", name: "", arguments: "" };
      if (typeof fragment.id === "string" && fragment.id) call.id = fragment.id;
      if (
        typeof fragment.function?.name === "string" &&
        fragment.function.name
      ) {
        call.name = fragment.function.name;
      }
      const args = fragment.function?.arguments;
      if (typeof args === "string") call.arguments += args;
      else if (args && typeof args === "object")
        call.arguments = JSON.stringify(args);
      calls.set(index, call);
    });
  }

  return {
    text,
    toolCalls: [...calls.values()].filter((call) => call.id && call.name),
  };
}

function noStoreJson(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const { allowed, retryAfter } = rateLimit(
    `portfolio-chat:${getClientId(request)}`,
    RATE_LIMIT,
    RATE_WINDOW_MS,
  );

  if (!allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(retryAfter),
        },
      },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return noStoreJson({ error: "Invalid request body." }, 400);
  }

  if (typeof payload !== "object" || payload === null) {
    return noStoreJson({ error: "Invalid request body." }, 400);
  }

  const messages = parseMessages(
    "messages" in payload ? payload.messages : undefined,
  );
  if (!messages) {
    return noStoreJson(
      { error: "Please send a valid conversation ending with a question." },
      400,
    );
  }

  const lang = "lang" in payload && payload.lang === "km" ? "km" : "en";
  if (!hasProvider()) {
    return noStoreJson(
      { error: "The AI assistant is not configured yet." },
      503,
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const catalog = await buildChatCatalog(lang);
  const conversation: UpstreamMessage[] = [
    {
      role: "system",
      content: `${buildChatbotSystemPrompt(lang)}\n\n${describeCatalogForPrompt(catalog)}`,
    },
    ...messages,
  ];

  const signal = AbortSignal.any([controller.signal, request.signal]);
  let ready!: (status: number) => void;
  const opened = new Promise<number>((resolve) => {
    ready = resolve;
  });
  let cancelled = false;
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(stream) {
      let closed = false;
      const send = (event: ChatStreamEvent) => {
        if (!closed && !cancelled) {
          ready(200);
          stream.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        }
      };

      try {
        for (let round = 1; round <= MAX_ROUNDS; round += 1) {
          let emitted = false;
          const { text, toolCalls } = await complete(
            primaryModel(),
            conversation,
            signal,
            {
              tools: CHAT_TOOLS,
              tool_choice: round < MAX_ROUNDS ? "auto" : "none",
              temperature: 0.25,
              maxTokens: 360,
              stream: true,
            },
            async (response) => {
              const result = await relayCompletion(response, (event) => {
                emitted = true;
                send(event);
              });
              if (
                !result.text.trim() &&
                (!result.toolCalls.length || round === MAX_ROUNDS)
              )
                throw new Error("empty");
              return result;
            },
            () => !emitted,
          );
          if (toolCalls.length === 0 || round === MAX_ROUNDS) break;

          conversation.push({
            role: "assistant",
            content: text,
            tool_calls: toolCalls.map((call) => ({
              id: call.id,
              type: "function",
              function: { name: call.name, arguments: call.arguments },
            })),
          });

          let answered = false;
          for (const call of toolCalls) {
            const outcome = executeChatTool(
              call.name,
              call.arguments,
              catalog,
              lang,
            );
            if (outcome.event) send(outcome.event);
            if (outcome.answer) {
              send({ type: "guide", ...outcome.answer.cue });
              if (!text.trim())
                send({ type: "text", delta: outcome.answer.reply });
            }
            // Valid cards and jumps are useful on their own. A second model
            // call to describe the same content doubles the context cost.
            if (outcome.answer || outcome.event) {
              answered = true;
              break;
            }
            conversation.push({
              role: "tool",
              tool_call_id: call.id,
              name: call.name,
              content: outcome.result,
            });
          }
          if (answered || text.trim()) break;
        }
      } catch (error) {
        ready(
          error instanceof ModelExtractionError && error.kind === "budget"
            ? 503
            : 502,
        );
        send({
          type: "error",
          message:
            lang === "km"
              ? "សូមសាកល្បងម្តងទៀត។"
              : "Byte could not answer. Please try again.",
        });
      } finally {
        clearTimeout(timeout);
        send({ type: "done" });
        closed = true;
        if (!cancelled) stream.close();
      }
    },
    cancel() {
      cancelled = true;
      controller.abort();
    },
  });
  const status = await opened;
  if (status === 503)
    return noStoreJson(
      {
        error:
          lang === "km"
            ? "ការជជែក AI មិនអាចប្រើបានឥឡូវនេះទេ។ អ្នកនៅតែអាចប្រើការណែនាំ និងរៀបគម្រោងបាន។"
            : "Live chat has reached its usage limit. You can still take a tour or plan a project.",
      },
      503,
    );
  if (status !== 200)
    return noStoreJson(
      {
        error:
          lang === "km"
            ? "សូមសាកល្បងម្តងទៀត។"
            : "Byte could not answer. Please try again.",
      },
      status,
    );
  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
