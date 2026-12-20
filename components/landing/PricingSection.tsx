import { Check, Sparkles, Star, Zap } from "lucide-react";
import Button from "@/components/ui/Button";

interface PricingTier {
  id: string;
  name: string;
  priceLkr: string;
  billingNote: string;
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
    id: "free-preview",
    name: "Free Preview",
    priceLkr: "LKR 0",
    billingNote: "Free to design & preview",
    description:
      "Design and customize your luxury invitation live before choosing a package.",
    features: [
      "Design & live preview all luxury templates",
      "Trilingual wording (EN / සිංහල / தமிழ்)",
      "Interactive wax-seal envelope preview",
      "Watermarked preview card",
      "Upgrade anytime when ready to share",
    ],
    cta: "Start Designing Free",
    href: "/create",
    highlight: false,
    icon: Zap,
  },
  {
    id: "card-only",
    name: "Card Only",
    priceLkr: "LKR 1,500",
    billingNote: "One-time per event",
    description:
      "Clean, watermark-free luxury digital card ready to print or share on WhatsApp.",
    features: [
      "Watermark-free luxury invitation card",
      "Interactive wax seal & ambient music",
      "Trilingual (EN / SI / TA) support",
      "Print-ready A5 hard-copy export",
      "WhatsApp shareable public link (RSVP hidden)",
    ],
    cta: "Create Card Only",
    href: "/create",
    highlight: false,
    icon: Sparkles,
  },
  {
    id: "card-and-rsvp",
    name: "Card + Smart RSVP",
    priceLkr: "LKR 2,500",
    billingNote: "One-time per event",
    description:
      "Full luxury card plus smart guest management, catering math, and QR check-in.",
    features: [
      "Everything in Card Only",
      "Unique guest links & strict seat caps",
      "Kids 50% plate discount & catering math",
      "Bar planner & Veg / Non-Veg analytics",
      "Live Wishes Wall & QR check-in passes",
      "Real-time host analytics & CSV export",
    ],
    cta: "Create Smart Invite",
    href: "/create",
    highlight: true,
    badge: "Most Popular",
    icon: Star,
  },
];

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="relative py-16 sm:py-28 px-4 overflow-hidden bg-slate-950 scroll-mt-20"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(99,60,220,0.12),transparent)]" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-4">
            Simple one-time pricing
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            Pay once per event,{" "}
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              no subscriptions
            </span>
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Design your invitation for free. Unlock watermark-free sharing or
            full Smart RSVP management with a single one-time payment.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {tiers.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.id}
                id={`pricing-card-${tier.id}`}
                className={`relative rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                  tier.highlight
                    ? "bg-gradient-to-b from-violet-600/20 to-indigo-600/10 border border-violet-500/40 shadow-2xl shadow-violet-900/30"
                    : "bg-white/[0.03] border border-white/[0.08] hover:border-white/15"
                }`}
              >
                {/* Popular badge */}
                {tier.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/30 whitespace-nowrap">
                      {tier.badge}
                    </span>
                  </div>
                )}

                <div>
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
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold text-white">
                        {tier.priceLkr}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-violet-300 font-medium mt-1">
                      {tier.billingNote}
                    </p>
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
                    className="w-full mb-6 justify-center"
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
                            tier.highlight ? "bg-violet-500/20" : "bg-white/5"
                          }`}
                        >
                          <Check
                            className={`w-3 h-3 ${
                              tier.highlight
                                ? "text-violet-300"
                                : "text-slate-400"
                            }`}
                            strokeWidth={2.5}
                          />
                        </div>
                        <span className="text-sm text-slate-300 leading-snug">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
