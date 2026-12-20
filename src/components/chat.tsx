"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Answer, citedIds, type Sources } from "./answer";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources?: Sources;
  error?: string;
  streaming?: boolean;
}

const SUGGESTIONS = [
  "I need a waterproof jacket under $150 for hiking",
  "Which tent is best for two people who care about weight?",
  "Can I return gear I've already used?",
  "Where is order 1042? My email is sam.rivera@example.com",
  "Do Scree trail runners run small?",
];

const LOOKUP_LABEL: Record<string, string> = {
  verified: "email matched, details shared",
  "needs-email": "found, asked for the email first",
  "email-mismatch": "email didn't match, nothing shared",
  "not-found": "no such order",
};

const MAX_CHARS = 600;
let nextId = 1;

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  function update(id: number, change: (m: Message) => Message) {
    setMessages((all) => all.map((m) => (m.id === id ? change(m) : m)));
  }

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const history = messages
      .filter((m) => !m.error && m.content)
      .map(({ role, content }) => ({ role, content }));
    const userMsg: Message = { id: nextId++, role: "user", content: question };
    const reply: Message = { id: nextId++, role: "assistant", content: "", streaming: true };
    setMessages((all) => [...all, userMsg, reply]);
    setInput("");
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...history, { role: "user", content: question }] }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "The request failed. Please try again.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let newline: number;
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newline);
          buffer = buffer.slice(newline + 1);
          if (!line.trim()) continue;
          const event = JSON.parse(line) as { type: string; text?: string; message?: string } & Partial<Sources>;
          if (event.type === "sources") update(reply.id, (m) => ({ ...m, sources: event as unknown as Sources }));
          else if (event.type === "text") update(reply.id, (m) => ({ ...m, content: m.content + (event.text ?? "") }));
          else if (event.type === "reset") update(reply.id, (m) => ({ ...m, content: "" }));
          else if (event.type === "error") update(reply.id, (m) => ({ ...m, error: event.message }));
        }
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        update(reply.id, (m) => ({ ...m, error: err instanceof Error ? err.message : "Something went wrong." }));
      }
    } finally {
      update(reply.id, (m) => ({ ...m, streaming: false }));
      setBusy(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  function newChat() {
    abortRef.current?.abort();
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <div className="flex min-h-dvh flex-col bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-800 text-sm font-bold text-white" aria-hidden="true">K</div>
            <div>
              <p className="font-semibold leading-tight">Kestrel Outdoor Co.</p>
              <p className="text-xs text-stone-500">AI shopping assistant · demo store</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button type="button" onClick={newChat} className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-emerald-700">
              New chat
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        {messages.length === 0 ? (
          <section className="mx-auto max-w-xl pt-6 text-center sm:pt-12">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ask about gear, orders or returns</h1>
            <p className="mt-3 text-stone-600">
              The assistant answers only from this store&apos;s catalog and policy pages, and shows its sources. Kestrel is a fictional store; the products and orders are sample data.
            </p>
            <ul className="mt-8 grid gap-2 text-left">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => void send(s)} className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 shadow-sm transition hover:border-emerald-600 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-emerald-700">
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <ol className="space-y-6" aria-live="polite">
            {messages.map((m) => (
              <li key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
                {m.role === "user" ? (
                  <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-800 px-4 py-2.5 text-white">{m.content}</p>
                ) : (
                  <AssistantMessage message={m} />
                )}
              </li>
            ))}
          </ol>
        )}
        <div ref={endRef} />
      </main>

      <form onSubmit={onSubmit} className="sticky bottom-0 border-t border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3">
          <label htmlFor="question" className="sr-only">Your question</label>
          <input
            id="question"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={MAX_CHARS}
            placeholder="Ask about gear, orders or returns"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-[15px] outline-none placeholder:text-stone-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          />
          {busy ? (
            <button type="button" onClick={() => abortRef.current?.abort()} className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100">
              Stop
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()} className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
              Send
            </button>
          )}
        </div>
        <p className="mx-auto max-w-3xl px-4 pb-2 text-center text-[11px] text-stone-400">
          Demo built by{" "}
          <a href="https://ujjalkumarroy.web.app" className="underline hover:text-stone-600" target="_blank" rel="noreferrer">Ujjal Kumar Roy</a>
          {" "}· Next.js + Claude API · answers can be wrong
        </p>
      </form>
    </div>
  );
}

function AssistantMessage({ message: m }: { message: Message }) {
  const cited = citedIds(m.content, m.sources);
  const products = m.sources?.products ?? [];
  const policies = m.sources?.policies ?? [];

  return (
    <article className="max-w-full">
      <div className="rounded-2xl rounded-bl-sm border border-stone-200 bg-white px-4 py-3 shadow-sm">
        {m.content ? (
          <Answer text={m.content} sources={m.sources} messageId={m.id} />
        ) : m.streaming && !m.error ? (
          <p className="flex items-center gap-2 text-stone-500">
            <span className="inline-flex gap-1" aria-hidden="true">
              <span className="size-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:-0.3s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:-0.15s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-stone-400" />
            </span>
            Searching the catalog
          </p>
        ) : null}
        {m.error && <p className="text-sm text-red-700" role="alert">{m.error}</p>}
      </div>

      {cited.length > 0 && !m.streaming && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {cited.map((id, i) => {
            const p = products.find((x) => x.id === id);
            const policy = policies.find((x) => x.id === id);
            return (
              <div key={id} id={"src-" + m.id + "-" + id} className="flex gap-3 rounded-xl border border-stone-200 bg-white p-3 text-sm">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-semibold text-emerald-800">{i + 1}</span>
                {p ? (
                  <div className="min-w-0">
                    <p className="font-medium leading-snug">{p.name}</p>
                    <p className="mt-1 text-stone-500">
                      {p.category} · <span className="font-medium text-stone-800">${p.price}</span> · ★ {p.rating}
                    </p>
                    <p className={"mt-1 text-xs " + (p.inStock ? "text-emerald-700" : "text-amber-700")}>
                      {p.inStock ? "In stock" : "Out of stock" + (p.stockNote ? ": " + p.stockNote : "")}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium leading-snug">{policy?.title}</p>
                    <p className="mt-1 text-stone-500">Store policy page</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {m.sources && !m.streaming && (
        <details className="mt-2 text-xs text-stone-500">
          <summary className="cursor-pointer select-none hover:text-stone-700">How this answer was built</summary>
          <div className="mt-2 space-y-2 rounded-lg border border-stone-200 bg-stone-100/60 p-3">
            <p>
              <span className="font-medium text-stone-700">1. Retrieval:</span> keyword search (BM25) over {m.sources.catalogSize} products and {m.sources.policyCount} policy pages
              {m.sources.budget !== undefined ? ", keeping only products at or under $" + m.sources.budget : ""}.
            </p>
            <ul className="space-y-0.5 pl-4">
              {products.map((p) => (
                <li key={p.id} className="font-mono">
                  {p.id} {p.name} — {p.pinned ? "kept from the last answer" : "score " + p.score}
                </li>
              ))}
              {policies.map((p) => (
                <li key={p.id} className="font-mono">
                  {p.id} — score {p.score}
                </li>
              ))}
              {products.length + policies.length === 0 && <li>Nothing matched.</li>}
            </ul>
            {m.sources.order && (
              <p>
                <span className="font-medium text-stone-700">2. Order lookup:</span> #{m.sources.order.id}, {LOOKUP_LABEL[m.sources.order.lookup] ?? m.sources.order.lookup}.
              </p>
            )}
            <p>
              <span className="font-medium text-stone-700">{m.sources.order ? "3" : "2"}. Answer:</span> {m.sources.model} writes the reply from these results only, and cites them.
            </p>
          </div>
        </details>
      )}
    </article>
  );
}
