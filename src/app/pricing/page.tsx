import { PLANS } from "@/lib/plans";

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-20 text-center">
      <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
        Simple, transparent pricing
      </h1>
      <p className="mt-4 text-lg text-slate-600">
        Start for free. Upgrade only if you need more.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`flex flex-col rounded-2xl border p-8 text-left shadow-sm ${
              plan.highlighted
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-slate-200 bg-white"
            }`}
          >
            <h2 className="text-xl font-bold">{plan.name}</h2>
            <p
              className={`mt-1 text-sm ${
                plan.highlighted ? "text-brand-100" : "text-slate-500"
              }`}
            >
              {plan.description}
            </p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold">{plan.price}</span>
              <span
                className={
                  plan.highlighted ? "text-brand-100" : "text-slate-500"
                }
              >
                {plan.period}
              </span>
            </div>

            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <span
                    className={
                      plan.highlighted ? "text-white" : "text-brand-600"
                    }
                  >
                    ✓
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              disabled={plan.id === "PRO"}
              className={`mt-8 rounded-xl px-6 py-3 font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-70 ${
                plan.highlighted
                  ? "bg-white text-brand-700 hover:bg-brand-50"
                  : "bg-brand-600 text-white hover:bg-brand-700"
              }`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
