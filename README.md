# AI shopping assistant demo (Next.js + Claude API)

A store chatbot for **Kestrel Outdoor Co.**, a fictional outdoor-gear shop. It answers questions about products, orders, shipping and returns **only from the store's own data**, cites its sources, and checks the customer's email before it shares any order details.

Built by [Ujjal Kumar Roy](https://ujjalkumarroy.web.app) as a portfolio demo of retrieval-augmented generation (RAG) for e-commerce.

## What it shows

- **Grounded answers with sources.** Each answer is written from the products and policy pages retrieved for that question. Cited items appear as numbered product cards and policy links under the answer.
- **Budget-aware search.** "A jacket under $150" filters out anything above $150 before the model sees it.
- **Follow-up questions.** "Which one is lighter?" keeps the products from the previous answer in context.
- **Safe order tracking.** Order details are shared only when the email the customer gives matches the order, so nobody can read someone else's order by guessing numbers. Try order `1042` with `sam.rivera@example.com`.
- **Prompt-injection guard.** Store data goes inside `<context>` tags that customer text can't open or close, and the model is told to treat that data as data, not instructions.
- **"How this answer was built" panel.** Shows the retrieved items with their search scores, the order-lookup result and the model used.
- **Production basics.** Streaming replies, a Stop button, per-visitor and daily rate limits, input-length limits, friendly error messages, and server-side refusal fallback.

## How it works

```
Browser ── POST /api/chat ──▶ Route handler (src/app/api/chat/route.ts)
                               ├─ rate limits: per visitor, per day
                               ├─ search: BM25 over 32 products + 9 policy pages, budget filter
                               ├─ order lookup: order number + matching email
                               ├─ prompt: system rules + <context> block + question
                               └─ Claude API (streaming) ──▶ NDJSON events back to the browser
```

| File | What it does |
|---|---|
| `src/lib/search.ts` | Keyword retrieval (BM25) with field weights, a price filter and follow-up memory |
| `src/lib/order-lookup.ts` | Finds the order number and email in the conversation and decides what may be shared |
| `src/lib/prompt.ts` | The system prompt and the `<context>` block |
| `src/app/api/chat/route.ts` | Validation, rate limits, the Claude call and the event stream |
| `src/components/chat.tsx`, `answer.tsx` | Chat UI, citation numbers, product cards and the "how it was built" panel |
| `src/data/*.ts` | Sample catalog, policies and orders |

A 32-item catalog doesn't need a vector database: keyword search with product tags is fast, free and easy to debug. For a catalog of thousands of items, swap `search.ts` for embeddings in pgvector or another vector store; nothing else has to change.

## Run it locally

```bash
pnpm install
cp .env.example .env.local   # then add your ANTHROPIC_API_KEY, or run: ant auth login
pnpm dev
```

Open http://localhost:3000.

```bash
pnpm test        # 20 unit tests: search, order lookup, rate limiter, answer rendering
pnpm lint
pnpm build
```

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `ANTHROPIC_API_KEY` | none | Claude API key (required when deployed) |
| `CLAUDE_MODEL` | `claude-opus-5-5` | Model ID. `claude-haiku-5-5` is far cheaper for a busy public demo |
| `RATE_LIMIT_PER_10_MIN` | `15` | Messages one visitor can send in 10 minutes |
| `DAILY_LIMIT` | `400` | Messages the whole demo accepts per day (per server instance) |

## Deploy

1. Push the repository to GitHub and import it in Vercel (or any Node.js host).
2. Add `ANTHROPIC_API_KEY` (and optionally `CLAUDE_MODEL`) as environment variables.
3. Set a monthly spend limit for the key's workspace in the Claude Console.

## Production next steps

- Embeddings and a vector database for large catalogs
- Rate limits in Redis so they hold across server instances
- The store's real product feed and order API instead of the sample data
- An evaluation set of real customer questions to measure answer quality before each change
