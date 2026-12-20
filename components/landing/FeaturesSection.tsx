import {
  CalendarDays,
  Users,
  Palette,
  BarChart3,
  QrCode,
  Globe,
  Mail,
  Bell,
  Shield,
} from "lucide-react";

const features = [
  {
    icon: CalendarDays,
    title: "Weddings, Parties & Get-Togethers",
    description:
      "First-class support for Weddings, Birthday Parties, and Batch Reunions with category-tailored luxury themes, wax seals, and print-ready cards.",
    color: "violet",
    gradient: "from-violet-500 to-purple-600",
    glow: "shadow-violet-500/20",
  },
  {
    icon: Users,
    title: "Smart RSVP Tracking",
    description:
      "Real-time attendee management with acceptance, declines, and waitlists. Export your guest list in one click.",
    color: "indigo",
    gradient: "from-indigo-500 to-blue-600",
    glow: "shadow-indigo-500/20",
  },
  {
    icon: Palette,
    title: "Custom Invitations",
    description:
      "Personalise every detail — fonts, colors, animations, and branding. Make every event uniquely yours.",
    color: "fuchsia",
    gradient: "from-fuchsia-500 to-pink-600",
    glow: "shadow-fuchsia-500/20",
  },
  {
    icon: BarChart3,
    title: "Catering, Kids Plates & Bar Planner",
    description:
      "Track real-time RSVP analytics, automatic Kids plate discount savings, Vegetarian headcounts, and Alcoholic vs Soft Drink ratios.",
    color: "cyan",
    gradient: "from-cyan-500 to-teal-600",
    glow: "shadow-cyan-500/20",
  },
  {
    icon: QrCode,
    title: "QR Code Check-in",
    description:
      "Streamline entry with unique QR codes for every guest. Scan and check in with our mobile app — no paper lists needed.",
    color: "emerald",
    gradient: "from-emerald-500 to-green-600",
    glow: "shadow-emerald-500/20",
  },
  {
    icon: Globe,
    title: "Trilingual & WhatsApp Sharing",
    description:
      "Instant English, සිංහල, and தமிழ் switching with one-click WhatsApp wa.me links, public group links, and automated email passes.",
    color: "orange",
    gradient: "from-orange-500 to-amber-600",
    glow: "shadow-orange-500/20",
  },
  {
    icon: Mail,
    title: "Automated Reminders",
    description:
      "Set up automated email reminders and follow-ups. Keep guests engaged before, during, and after your event.",
    color: "sky",
    gradient: "from-sky-500 to-blue-600",
    glow: "shadow-sky-500/20",
  },
  {
    icon: Bell,
    title: "Real-Time Notifications",
    description:
      "Get instant alerts when guests RSVP, when capacity is reached, or when someone cancels — never miss a beat.",
    color: "rose",
    gradient: "from-rose-500 to-red-600",
    glow: "shadow-rose-500/20",
  },
  {
    icon: Shield,
    title: "Privacy & Access Control",
    description:
      "Password-protect events, set invite-only access, or make them fully public. You control who gets in.",
    color: "violet",
    gradient: "from-violet-600 to-indigo-700",
    glow: "shadow-violet-500/20",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative py-16 sm:py-28 px-4 overflow-hidden bg-slate-950 scroll-mt-20"
    >
      {/* Background accent */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_50%,rgba(99,60,220,0.07),transparent)]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-4">
            Everything you need
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            Powerful features,{" "}
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              beautifully simple
            </span>
          </h2>
          <p className="text-lg text-slate-400 leading-relaxed">
            Everything you need to plan, promote, and manage events — from
            intimate gatherings to large-scale conferences.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                id={`feature-card-${index}`}
                className="group relative rounded-2xl bg-white/[0.03] border border-white/[0.06] p-6 hover:bg-white/[0.06] hover:border-white/10 transition-all duration-300 cursor-default"
              >
                {/* Subtle glow on hover */}
                <div
                  className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br ${feature.gradient} blur-2xl -z-10`}
                  style={{ opacity: 0, transform: "scale(0.8)" }}
                />

                {/* Icon */}
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg ${feature.glow} mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className="w-6 h-6 text-white" strokeWidth={1.75} />
                </div>

                {/* Content */}
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-white transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed group-hover:text-slate-400 transition-colors">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
