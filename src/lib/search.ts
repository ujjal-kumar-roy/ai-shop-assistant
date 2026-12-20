import { products, type Product } from "../data/products";
import { policies, type Policy } from "../data/policies";

// Keyword retrieval (BM25) over the catalog and the policy pages.
// Small catalogs don't need a vector database; a large one would swap this module for embeddings.

const STOPWORDS = new Set(
  ("a an and are as at be but by can could do does for from have how i if in is it its me my of on or " +
    "our so that the their them then there these they this to us was we what when where which who why " +
    "will with would you your need want looking any some about get got im i'm please").split(" "),
);

function stem(token: string): string {
  if (token.length > 4 && token.endsWith("ies")) return token.slice(0, -3) + "y";
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) return token.slice(0, -1);
  return token;
}

// Everyday phrases whose words would otherwise match unrelated pages ("care about" is not about gear care).
const FILLER_PHRASES = /\b(care about|best for|looking for|thank you|thanks)\b/g;

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(FILLER_PHRASES, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((t) => t && !STOPWORDS.has(t))
    .map(stem);
}

interface IndexedDoc {
  id: string;
  tf: Map<string, number>;
  length: number;
}

function index(id: string, text: string): IndexedDoc {
  const tf = new Map<string, number>();
  const tokens = tokenize(text);
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  return { id, tf, length: tokens.length };
}

// Repeating a field counts its words more: a match in the name or tags beats one in the specs.
function productText(p: Product): string {
  const specs = Object.entries(p.specs).map(([k, v]) => k + " " + v);
  return [p.name, p.name, p.name, p.category, p.category, ...p.tags, ...p.tags, p.description, ...specs].join(" ");
}

const productDocs = products.map((p) => index(p.id, productText(p)));
const policyDocs = policies.map((p) => index(p.id, [p.title, p.title, p.title, p.text].join(" ")));
const allDocs = [...productDocs, ...policyDocs];
const avgLength = allDocs.reduce((sum, d) => sum + d.length, 0) / allDocs.length;
const docFreq = new Map<string, number>();
for (const d of allDocs) for (const t of d.tf.keys()) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);

const K1 = 1.2;
const B = 0.75;

function bm25(doc: IndexedDoc, queryTokens: string[]): number {
  let score = 0;
  for (const t of queryTokens) {
    const f = doc.tf.get(t);
    if (!f) continue;
    const df = docFreq.get(t) ?? 0;
    const idf = Math.log(1 + (allDocs.length - df + 0.5) / (df + 0.5));
    score += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * doc.length) / avgLength)));
  }
  return score;
}

/** Reads a price limit such as "under $150" or "below 100" from the question. */
export function parseBudget(text: string): number | undefined {
  const m =
    text.match(/(?:under|below|less than|cheaper than|max(?:imum)?|up to|at most|no more than)\s*\$?\s*(\d+(?:\.\d+)?)/i) ??
    text.match(/\$\s*(\d+(?:\.\d+)?)\s*(?:or less|max|and under)/i);
  return m ? Number(m[1]) : undefined;
}

export interface Hit<T> {
  item: T;
  score: number;
  pinned?: boolean;
}

export interface SearchResult {
  products: Hit<Product>[];
  policies: Hit<Policy>[];
  budget?: number;
}

export interface SearchOptions {
  /** An earlier message, so follow-ups like "which one is lighter?" still find the right items. */
  previousQuestion?: string;
  /** Products the assistant named in its last answer; always kept in context. */
  pinnedIds?: string[];
  maxProducts?: number;
  maxPolicies?: number;
}

// Drop weak matches: keep hits scoring at least this share of the best hit in their group.
const RELATIVE_CUTOFF = 0.35;

function topHits<T>(scored: Hit<T>[], max: number): Hit<T>[] {
  const sorted = scored.filter((h) => h.score > 0).sort((a, b) => b.score - a.score);
  if (sorted.length === 0) return [];
  const cutoff = sorted[0].score * RELATIVE_CUTOFF;
  return sorted.filter((h) => h.score >= cutoff).slice(0, max);
}

export function search(question: string, options: SearchOptions = {}): SearchResult {
  const { previousQuestion = "", pinnedIds = [], maxProducts = 6, maxPolicies = 3 } = options;
  // The current question counts twice as much as the previous one.
  const current = tokenize(question);
  const queryTokens = [...current, ...current, ...tokenize(previousQuestion)];
  const budget = parseBudget(question) ?? parseBudget(previousQuestion);

  const productHits = topHits(
    products
      .map((item, i) => ({ item, score: bm25(productDocs[i], queryTokens) }))
      .filter((h) => budget === undefined || h.item.price <= budget),
    maxProducts,
  );
  for (const id of pinnedIds) {
    const item = products.find((p) => p.id === id);
    if (item && !productHits.some((h) => h.item.id === id)) productHits.push({ item, score: 0, pinned: true });
  }

  const policyHits = topHits(
    policies.map((item, i) => ({ item, score: bm25(policyDocs[i], queryTokens) })),
    maxPolicies,
  );

  return { products: productHits, policies: policyHits, budget };
}
