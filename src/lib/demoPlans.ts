export const demoPlans = [
  { id: "starter", name: "Starter", price: 499, description: "For occasional legal questions." },
  { id: "professional", name: "Professional", price: 999, description: "For ongoing legal support." },
] as const;

export type DemoPlanId = (typeof demoPlans)[number]["id"];

export interface DemoPurchase {
  id: string;
  userId: string;
  buyerName: string;
  buyerEmail?: string;
  planId: DemoPlanId;
  price: number;
  purchasedAt: string;
}

const storageKey = "demoPlanPurchases";

export function getDemoPurchases(): DemoPurchase[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(value) ? value.filter(isDemoPurchase) : [];
  } catch {
    return [];
  }
}

function isDemoPurchase(value: unknown): value is DemoPurchase {
  if (!value || typeof value !== "object") return false;
  const purchase = value as Partial<DemoPurchase>;
  return typeof purchase.id === "string" &&
    typeof purchase.userId === "string" &&
    typeof purchase.buyerName === "string" &&
    (purchase.buyerEmail === undefined || typeof purchase.buyerEmail === "string") &&
    demoPlans.some((plan) => plan.id === purchase.planId) &&
    typeof purchase.price === "number" &&
    typeof purchase.purchasedAt === "string";
}

export function saveDemoPurchase(purchase: DemoPurchase): DemoPurchase[] {
  const purchases = getDemoPurchases();
  const next = [...purchases, purchase];
  localStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}
