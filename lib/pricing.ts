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

/** Volume discount: cheaper per bottle the more you buy. */
export function unitPrice(totalBottles: number): number {
  if (totalBottles >= 12) return 8;
  if (totalBottles >= 6) return 9;
  return BASE_PRICE;
}

export interface OrderSummary {
  lines: { id: FlavorId; name: string; qty: number; lineTotal: number }[];
  totalBottles: number;
  unit: number;
  subtotal: number; // at base price, before discount
  savings: number;
  total: number;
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
  return { lines, totalBottles, unit, subtotal, savings: subtotal - total, total };
}

export function usd(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}
