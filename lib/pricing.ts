// Shared order + pricing logic. Pure module (no "use client"/"use server") so
// both the OrderForm client component and the /api/order route can import it —
// the server recomputes totals from this same source and never trusts the client.

export type FlavorId = "strawberry" | "green-apple" | "tropical";

export interface Flavor {
  id: FlavorId;
  name: string;
  accent: string;
  img: string;
}

export const FLAVORS: Flavor[] = [
  { id: "strawberry", name: "Strawberry", accent: "#ff3b6b", img: "/Strawberry.png" },
  { id: "green-apple", name: "Green Apple", accent: "#8cff3a", img: "/Green apple.png" },
  { id: "tropical", name: "Tropical Blue", accent: "#2ed0ff", img: "/Tropical Blue.png" },
];

/** flavor id -> quantity (bottles) */
export type Cart = Partial<Record<FlavorId, number>>;

export const BASE_PRICE = 10;
/** Per-bottle price once the bulk threshold is hit. */
export const BULK_PRICE = 8;
/** Buy this many at BULK_PRICE... */
export const BULK_MIN = 3;
/** ...and every FREE_TIER paid bottles adds FREE_PER_TIER on the house. */
export const FREE_TIER = 10;
export const FREE_PER_TIER = 2;

/** Volume discount: $10/bottle solo or duo, $8/bottle from 3 up. */
export function unitPrice(totalBottles: number): number {
  return totalBottles >= BULK_MIN ? BULK_PRICE : BASE_PRICE;
}

/** Bottles thrown in free — 2 per full 10 paid for. */
export function freeBottles(totalBottles: number): number {
  return Math.floor(totalBottles / FREE_TIER) * FREE_PER_TIER;
}

export interface OrderSummary {
  lines: { id: FlavorId; name: string; qty: number; lineTotal: number }[];
  totalBottles: number; // bottles paid for
  unit: number;
  subtotal: number; // at base price, before discount
  savings: number;
  total: number;
  free: number; // bonus bottles at no charge
  delivered: number; // totalBottles + free
}

/** Recompute a full summary from a cart. Called on both client and server. */
export function summarize(cart: Cart): OrderSummary {
  const totalBottles = FLAVORS.reduce((sum, f) => sum + (cart[f.id] ?? 0), 0);
  const unit = unitPrice(totalBottles);

  const lines = FLAVORS.filter((f) => (cart[f.id] ?? 0) > 0).map((f) => {
    const qty = cart[f.id] ?? 0;
    return { id: f.id, name: f.name, qty, lineTotal: qty * unit };
  });

  const subtotal = totalBottles * BASE_PRICE;
  const total = totalBottles * unit;
  const free = freeBottles(totalBottles);

  return {
    lines,
    totalBottles,
    unit,
    subtotal,
    savings: subtotal - total,
    total,
    free,
    delivered: totalBottles + free,
  };
}

/** The next perk within reach, for the "add N more" nudge in the order summary. */
export function nextTier(totalBottles: number): { need: number; reward: string } | null {
  if (totalBottles <= 0) return null;
  if (totalBottles < BULK_MIN) {
    return { need: BULK_MIN - totalBottles, reward: `${usd(BULK_PRICE)}/bottle` };
  }
  const nextFreeAt = (Math.floor(totalBottles / FREE_TIER) + 1) * FREE_TIER;
  return { need: nextFreeAt - totalBottles, reward: `${FREE_PER_TIER} more bottles free` };
}

export function usd(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}
