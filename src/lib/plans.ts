export const PLAN_LIMITS = {
  FREE: 1000,
  PRO: Infinity,
} as const;

export type PlanName = keyof typeof PLAN_LIMITS;

export const PLANS = [
  {
    name: "Free",
    id: "FREE" as PlanName,
    price: "$0",
    period: "forever",
    description: "Perfect for trying things out and personal use.",
    features: [
      "Shorten and host up to 1,000 links",
      "Basic click tracking",
      "Google sign-in & dashboard access",
      "Standard short link domain",
    ],
    cta: "Get started",
    highlighted: false,
  },
  {
    name: "Pro",
    id: "PRO" as PlanName,
    price: "$5",
    period: "/ month",
    description: "For creators and teams who need more links.",
    features: [
      "Unlimited shortened links",
      "Advanced click analytics",
      "Priority support",
      "Custom link aliases (coming soon)",
    ],
    cta: "Coming soon",
    highlighted: true,
  },
];

export function getLinkLimit(plan: string | null | undefined): number {
  if (plan === "PRO") return PLAN_LIMITS.PRO;
  return PLAN_LIMITS.FREE;
}
