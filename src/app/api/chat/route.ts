import Anthropic from "@anthropic-ai/sdk";
import { findOrderContext } from "@/lib/order-lookup";
import { buildContext, sanitizeUserText, SYSTEM_PROMPT } from "@/lib/prompt";
import { createRateLimiter } from "@/lib/rate-limit";
import { search } from "@/lib/search";
import { products as catalog } from "@/data/products";
import { policies as policyPages } from "@/data/policies";

export const maxDuration = 60;

const MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-5-5";
const MAX_MESSAGES = 12;
const MAX_USER_CHARS = 600;
const MAX_ASSISTANT_CHARS = 4000;

// Limits protect the public demo's API bill.
const perVisitor = createRateLimiter({ limit: Number(process.env.RATE_LIMIT_PER_10_MIN ?? 15), windowMs: 10 * 60_000 });
const perDay = createRateLimiter({ limit: Number(process.env.DAILY_LIMIT ?? 400), windowMs: 24 * 60 * 60_000 });

let client: Anthropic | undefined;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function parseMessages(body: unknown): ChatMessage[] | string {
  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || raw.length === 0) return "Send { messages: [{ role, content }] }.";
  const messages: ChatMessage[] = [];
  for (const m of raw.slice(-MAX_MESSAGES)) {
    const { role, content } = (m ?? {}) as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return "Each message needs a role and text.";
    messages.push(
      role === "user"
        ? { role, content: sanitizeUserText(content).slice(0, MAX_USER_CHARS) }
        : { role, content: content.slice(0, MAX_ASSISTANT_CHARS) },
    );
  }
  const last = raw[raw.length - 1] as { role?: unknown; content?: unknown };
  if (last.role !== "user") return "The last message must be from the user.";
  if (typeof last.content === "string" && last.content.length > MAX_USER_CHARS) return "Please keep messages under " + MAX_USER_CHARS + " characters.";
  if (!messages[messages.length - 1].content.trim()) return "The message is empty.";
  while (messages[0]?.role === "assistant") messages.shift();
  return messages;
}

function friendlyError(err: unknown): string {
  if (err instanceof Anthropic.RateLimitError) return "The assistant is busy right now. Please try again in a minute.";
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) return "The demo's Claude API credentials aren't set up yet.";
  if (err instanceof Anthropic.APIConnectionError) return "Couldn't reach the AI service. Please try again.";
  if (err instanceof Anthropic.APIError) return "The AI service returned an error. Please try again.";
  if (err instanceof Error && /api key|credential|auth/i.test(err.message)) return "The demo's Claude API credentials aren't set up yet.";
  return "Something went wrong. Please try again.";
}

function json(status: number, body: object, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers });
}

export async function POST(req: Request) {
  const visitor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const limit = perVisitor(visitor);
  if (!limit.ok) return json(429, { error: "You've sent a lot of messages. Please wait a few minutes." }, { "Retry-After": String(limit.retryAfterSec) });
  if (!perDay("all").ok) return json(429, { error: "The demo has reached today's message limit. Please come back tomorrow." });

  const body = await req.json().catch(() => null);
  const messages = parseMessages(body);
  if (typeof messages === "string") return json(400, { error: messages });

  const userTexts = messages.filter((m) => m.role === "user").map((m) => m.content);
  const question = userTexts[userTexts.length - 1];
  const lastAnswer = [...messages].reverse().find((m) => m.role === "assistant")?.content ?? "";
  const pinnedIds = [...new Set([...lastAnswer.matchAll(/\[(P\d{3})\]/g)].map((m) => m[1]))];

  const result = search(question, { previousQuestion: userTexts[userTexts.length - 2], pinnedIds });
  const order = findOrderContext(userTexts);

  // Only the newest message carries retrieved context; earlier turns stay plain text to save tokens.
  const apiMessages: Anthropic.Beta.BetaMessageParam[] = messages.map((m, i) =>
    i === messages.length - 1
      ? { role: "user", content: buildContext(result, order) + "\n\nCustomer message: " + m.content }
      : { role: m.role, content: m.content },
  );

  const sources = {
    type: "sources",
    model: MODEL,
    budget: result.budget,
    catalogSize: catalog.length,
    policyCount: policyPages.length,
    products: result.products.map(({ item, score, pinned }) => ({
      id: item.id, name: item.name, category: item.category, price: item.price, rating: item.rating,
      inStock: item.inStock, stockNote: item.stockNote, score: Math.round(score * 100) / 100, pinned: pinned ?? false,
    })),
    policies: result.policies.map(({ item, score }) => ({ id: item.id, title: item.title, score: Math.round(score * 100) / 100 })),
    order: order ? { id: order.orderId, lookup: order.lookup } : null,
  };

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: object) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      send(sources);
      try {
        const claude = getClient().beta.messages.stream(
          {
            model: MODEL,
            max_tokens: 4096,
            system: SYSTEM_PROMPT,
            messages: apiMessages,
            output_config: { effort: "low" },
            // If the model declines, the API retries on its default fallback model inside the same call.
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
          },
          { signal: req.signal },
        );
        for await (const event of claude) {
          if (event.type === "content_block_start" && event.content_block.type === "fallback") {
            send({ type: "reset" }); // text before a fallback came from the model that declined
          } else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send({ type: "text", text: event.delta.text });
          }
        }
        const final = await claude.finalMessage();
        if (final.stop_reason === "refusal") {
          send({ type: "reset" });
          send({ type: "text", text: "Sorry, I can't help with that. I can answer questions about Kestrel's gear, orders, shipping and returns." });
        }
        console.log("[chat] model=" + final.model + " in=" + final.usage.input_tokens + " out=" + final.usage.output_tokens + " stop=" + final.stop_reason);
        send({ type: "done", stopReason: final.stop_reason });
      } catch (err) {
        if (!req.signal.aborted) {
          console.error("[chat] error", err);
          send({ type: "error", message: friendlyError(err) });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
