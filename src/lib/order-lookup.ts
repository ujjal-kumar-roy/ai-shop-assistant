import { orders, type Order } from "../data/orders";

export type Lookup = "verified" | "needs-email" | "email-mismatch" | "not-found";

export interface OrderContext {
  orderId: string;
  lookup: Lookup;
  order?: Order;
}

const ORDER_RE = /(?:order\s*(?:number|no\.?|num)?\s*#?\s*|#)(\d{4,6})\b/gi;
// A bare number counts as an order number only when the message is about an order.
const BARE_NUMBER_RE = /\b(\d{4,6})\b/g;
const ORDER_TOPIC_RE = /\b(order|package|parcel|shipment|delivery|deliver|track|tracking|arrive)/i;
const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;

/**
 * Finds the order the customer is asking about and checks the email they gave.
 * Details are shared only when the email matches the order, so nobody can read
 * another customer's order by guessing numbers.
 */
export function findOrderContext(userMessages: string[]): OrderContext | null {
  let orderId: string | undefined;
  let email: string | undefined;
  for (const text of userMessages) {
    // Later messages win, so "actually it's #1057" replaces an earlier number.
    let found: string | undefined;
    for (const m of text.matchAll(ORDER_RE)) found = m[1];
    if (!found && ORDER_TOPIC_RE.test(text)) for (const m of text.matchAll(BARE_NUMBER_RE)) found = m[1];
    if (found) orderId = found;
    for (const m of text.matchAll(EMAIL_RE)) email = m[0].toLowerCase();
  }
  if (!orderId) return null;

  const order = orders.find((o) => o.id === orderId);
  if (!order) return { orderId, lookup: "not-found" };
  if (!email) return { orderId, lookup: "needs-email" };
  if (email !== order.email.toLowerCase()) return { orderId, lookup: "email-mismatch" };
  return { orderId, lookup: "verified", order };
}
