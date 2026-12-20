import { Fragment, type ReactNode } from "react";

export interface ProductRef {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  inStock: boolean;
  stockNote?: string;
  score: number;
  pinned: boolean;
}

export interface PolicyRef {
  id: string;
  title: string;
  score: number;
}

export interface Sources {
  model: string;
  budget?: number;
  catalogSize: number;
  policyCount: number;
  products: ProductRef[];
  policies: PolicyRef[];
  order: { id: string; lookup: string } | null;
}

/** Source IDs in the order the answer first cites them, so they can be numbered 1, 2, 3. */
export function citedIds(text: string, sources?: Sources): string[] {
  if (!sources) return [];
  const known = new Set([...sources.products.map((p) => p.id), ...sources.policies.map((p) => p.id)]);
  const ids: string[] = [];
  for (const m of text.matchAll(/\[([A-Za-z0-9-]+)\]/g)) if (known.has(m[1]) && !ids.includes(m[1])) ids.push(m[1]);
  return ids;
}

function citations(text: string, numbers: Map<string, number>, messageId: number, keyPrefix: string): ReactNode[] {
  return text.split(/(\[[A-Za-z0-9-]+\])/g).map((part, i) => {
    const key = keyPrefix + "-" + i;
    const id = part.match(/^\[([A-Za-z0-9-]+)\]$/)?.[1];
    if (!id) return <Fragment key={key}>{part}</Fragment>;
    const n = numbers.get(id);
    return n ? (
      <a key={key} href={"#src-" + messageId + "-" + id} className="ml-0.5 align-super text-[0.7em] font-semibold text-emerald-700 no-underline hover:underline" aria-label={"source " + n}>
        {n}
      </a>
    ) : null;
  });
}

// Bold text can contain a citation ("**Skyline Rain Jacket [P001]**"), so citations are parsed inside bold too.
function inline(text: string, numbers: Map<string, number>, messageId: number, keyPrefix: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    const key = keyPrefix + "-" + i;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{citations(part.slice(2, -2), numbers, messageId, key)}</strong>;
    }
    return <Fragment key={key}>{citations(part, numbers, messageId, key)}</Fragment>;
  });
}

/** Renders the small subset of markdown the assistant is told to use: bold, "- " bullets and citation IDs. */
export function Answer({ text, sources, messageId }: { text: string; sources?: Sources; messageId: number }) {
  const numbers = new Map(citedIds(text, sources).map((id, i) => [id, i + 1]));
  // Hide a half-streamed citation such as "[P0" until it is complete.
  const visible = text.replace(/\[[A-Za-z0-9-]*$/, "");
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];
  const flush = (key: string) => {
    if (bullets.length) {
      blocks.push(
        <ul key={key} className="my-2 list-disc space-y-1 pl-5">
          {bullets.map((b, i) => (
            <li key={i}>{inline(b, numbers, messageId, key + "-" + i)}</li>
          ))}
        </ul>,
      );
      bullets = [];
    }
  };
  visible.split("\n").forEach((line, i) => {
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    if (bullet) {
      bullets.push(bullet[1]);
      return;
    }
    flush("ul" + i);
    if (line.trim()) blocks.push(<p key={"p" + i} className="my-2 first:mt-0 last:mb-0">{inline(line, numbers, messageId, "p" + i)}</p>);
  });
  flush("ul-end");
  return <div className="leading-relaxed">{blocks}</div>;
}
