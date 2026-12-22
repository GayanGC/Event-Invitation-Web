import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { CURATED_TEMPLATES } from "@/lib/templates";

const CATEGORY_LABEL: Record<string, string> = {
  WEDDING: "Wedding",
  PARTY: "Party",
  GET_TOGETHER: "Get-Together",
};

// Pick 2 curated templates from each category (Wedding, Party, Get-Together)
const SHOWCASE_TEMPLATES = [
  CURATED_TEMPLATES[0],
  CURATED_TEMPLATES[1],
  CURATED_TEMPLATES[3],
  CURATED_TEMPLATES[4],
  CURATED_TEMPLATES[6],
  CURATED_TEMPLATES[7],
].filter(Boolean);

export default function TemplatesSection() {
  return (
    <section
      id="templates"
      className="relative py-16 sm:py-24 px-4 overflow-hidden bg-slate-950 scroll-mt-20"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(139,92,246,0.10),transparent)] pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Curated Templates</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            Luxury designs for{" "}
            <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
              every celebration
            </span>
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Explore our Sri Lankan &amp; modern templates for Weddings, Parties,
            and Get-Togethers. Customize any design live in 60 seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {SHOWCASE_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="group rounded-2xl bg-white/[0.03] border border-white/10 hover:border-violet-500/40 p-4 flex flex-col justify-between transition-all duration-300"
            >
              <div>
                {tpl.assets ? (
                  <div
                    className="relative h-40 w-full rounded-xl overflow-hidden flex flex-col items-center justify-center text-center mb-4 p-4"
                    style={{
                      background: tpl.bgGradient,
                      border: `1.5px solid ${tpl.accentColor}`,
                      color: tpl.textColor,
                    }}
                  >
                    {tpl.assets.bgImage && (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={tpl.assets.bgImage}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-45"
                        />
                        <div
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background: tpl.isDark
                              ? "rgba(9, 13, 22, 0.45)"
                              : "rgba(255, 255, 255, 0.35)",
                          }}
                        />
                      </>
                    )}
                    {tpl.assets.frame && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={tpl.assets.frame}
                        alt=""
                        className="absolute inset-1.5 w-[calc(100%-0.75rem)] h-[calc(100%-0.75rem)] object-contain pointer-events-none opacity-45"
                      />
                    )}
                    {tpl.assets.topLeft && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={tpl.assets.topLeft}
                        alt=""
                        className="absolute top-0 left-0 w-16 h-auto object-contain pointer-events-none"
                      />
                    )}
                    {tpl.assets.bottomRight && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={tpl.assets.bottomRight}
                        alt=""
                        className="absolute bottom-0 right-0 w-16 h-auto object-contain pointer-events-none"
                      />
                    )}
                    {tpl.assets.centerpiece ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={tpl.assets.centerpiece}
                        alt={tpl.name}
                        className="relative z-10 h-28 w-auto object-contain"
                      />
                    ) : (
                      <div className="relative z-10 flex flex-col items-center justify-center px-7">
                        <span
                          className="text-[10px] uppercase tracking-[0.22em] font-semibold"
                          style={{ color: tpl.isDark ? tpl.accentColor : tpl.themeColor }}
                        >
                          {CATEGORY_LABEL[tpl.eventType]} • {tpl.badge}
                        </span>
                        <p
                          className={`text-xl font-bold mt-1.5 leading-snug ${
                            tpl.fontStyle === "CALLIGRAPHY"
                              ? "italic font-serif"
                              : tpl.fontStyle === "ROYAL_SERIF"
                              ? "font-serif"
                              : "font-sans"
                          }`}
                        >
                          {tpl.name}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                <div
                  className="relative h-40 w-full rounded-xl overflow-hidden p-4 flex flex-col items-center justify-center text-center mb-4"
                  style={{
                    background: tpl.bgGradient,
                    border: `1.5px solid ${tpl.accentColor}`,
                    color: tpl.textColor,
                  }}
                >
                  <div
                    className="w-full h-full rounded-lg flex flex-col items-center justify-center px-3"
                    style={{ border: `1px solid ${tpl.accentColor}66` }}
                  >
                    <span
                      className="text-[10px] uppercase tracking-[0.22em] font-semibold"
                      style={{ color: tpl.accentColor }}
                    >
                      {CATEGORY_LABEL[tpl.eventType]} • {tpl.badge}
                    </span>
                    <p
                      className={`text-xl font-bold mt-1.5 leading-snug ${
                        tpl.fontStyle === "CALLIGRAPHY"
                          ? "italic font-serif"
                          : tpl.fontStyle === "ROYAL_SERIF"
                          ? "font-serif"
                          : "font-sans"
                      }`}
                    >
                      {tpl.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: tpl.bgColor }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: tpl.themeColor }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: tpl.accentColor }}
                      />
                    </div>
                  </div>
                </div>
                )}

                <h3 className="text-base font-bold text-white">{tpl.name}</h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                  {tpl.tagline}
                </p>
              </div>

              <Link
                href="/create"
                className="mt-4 inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-white/5 hover:bg-violet-600 border border-white/10 hover:border-violet-500 text-xs sm:text-sm font-semibold text-white transition-all"
              >
                <span>Customize This Template</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
