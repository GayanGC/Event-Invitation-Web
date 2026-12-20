import { Check, Zap, Star } from "lucide-react";
import Button from "@/components/ui/Button";

interface PricingTier {
  id: string;
  name: string;
  price: { monthly: string; annual: string };
  description: string;
  features: string[];
  cta: string;
  href: string;
  highlight: boolean;
  badge?: string;
  icon: React.ElementType;
}

const tiers: PricingTier[] = [
  {
    id: "free",
    name: "Free",
    price: { monthly: "$0", annual: "$0" },
    description:
      "Perfect for individuals hosting personal events and small gatherings.",
    features: [
      "Up to 3 active events",
      "50 RSVP guests per event",
      "5 invitation templates",
      "Basic analytics dashboard",
      "Email notifications",
      "EventFlow branding on pages",
      "Community support",
    ],
    cta: "Get started free",
    href: "/register",
    highlight: false,
    icon: Zap,
  },
  {
    id: "pro",
    name: "Pro",
    price: { monthly: "$19", annual: "$15" },
    description:
      "Ideal for professionals and businesses that need more power and customisation.",
    features: [
      "Unlimited active events",
      "Unlimited RSVP guests",
      "50+ premium templates",
      "Advanced analytics & exports",
      "Custom domain & branding",
      "QR code check-in",
      "Automated email reminders",
      "Priority support (24/7)",
      "Team collaboration (5 seats)",
      "API access",
    ],
    cta: "Start Pro trial",
    href: "/register?plan=pro",
    highlight: true,
    badge: "Most Popular",
    icon: Star,
  },
];

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="relative py-16 sm:py-28 px-4 overflow-hidden bg-slate-950"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(99,60,220,0.12),transparent)]" />

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-4">
            Simple pricing
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            Start free,{" "}
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              scale as you grow
            </span>
          </h2>
          <p className="text-lg text-slate-400 leading-relaxed">
            No hidden fees. Cancel anytime. Annual plans save you 20%.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {tiers.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.id}
                id={`pricing-card-${tier.id}`}
                className={`relative rounded-2xl p-6 sm:p-8 transition-all duration-300 ${
                  tier.highlight
                    ? "bg-gradient-to-b from-violet-600/20 to-indigo-600/10 border border-violet-500/40 shadow-2xl shadow-violet-900/30"
                    : "bg-white/[0.03] border border-white/[0.08] hover:border-white/15"
                }`}
              >
                {/* Popular badge */}
                {tier.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/30">
                      {tier.badge}
                    </span>
                  </div>
                )}

                {/* Plan icon + name */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-xl ${
                      tier.highlight
                        ? "bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30"
                        : "bg-white/10"
                    }`}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                </div>

                {/* Price */}
                <div className="mb-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-extrabold text-white">
                      {tier.price.monthly}
                    </span>
                    {tier.price.monthly !== "$0" && (
                      <span className="text-slate-400 text-sm">/month</span>
                    )}
                  </div>
                  {tier.price.monthly !== "$0" && (
                    <p className="text-sm text-slate-500 mt-1">
                      or{" "}
                      <span className="text-violet-400 font-medium">
                        {tier.price.annual}/mo
                      </span>{" "}
                      billed annually
                    </p>
                  )}
                </div>

                {/* Description */}
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                  {tier.description}
                </p>

                {/* CTA */}
                <Button
                  id={`pricing-cta-${tier.id}`}
                  variant={tier.highlight ? "primary" : "outline"}
                  size="md"
                  href={tier.href}
                  className="w-full mb-8 justify-center"
                >
                  {tier.cta}
                </Button>

                {/* Divider */}
                <div className="border-t border-white/5 mb-6" />

                {/* Features list */}
                <ul className="space-y-3">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                          tier.highlight
                            ? "bg-violet-500/20"
                            : "bg-white/5"
                        }`}
                      >
                        <Check
                          className={`w-3 h-3 ${
                            tier.highlight ? "text-violet-300" : "text-slate-400"
                          }`}
                          strokeWidth={2.5}
                        />
                      </div>
                      <span className="text-sm text-slate-400 leading-snug">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Enterprise callout */}
        <div
          id="pricing-enterprise"
          className="mt-10 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div>
            <h4 className="text-white font-semibold mb-1">
              Need an Enterprise plan?
            </h4>
            <p className="text-sm text-slate-500">
              Custom seats, SSO, dedicated support, and SLA — tailored to your
              organisation.
            </p>
          </div>
          <Button
            id="pricing-cta-enterprise"
            variant="secondary"
            size="md"
            href="mailto:sales@eventflow.app"
            className="flex-shrink-0"
          >
            Contact sales
          </Button>
        </div>
      </div>
    </section>
  );
}
