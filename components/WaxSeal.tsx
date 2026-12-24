"use client";

import type { EventCategory } from "@/models/WeddingEvent";

interface WaxSealProps {
  initials: string;
  eventType: EventCategory;
  sealBg: string;
  sealBorder: string;
  accentColor: string;
  isDark?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

const CATEGORY_RING_ACCENT: Record<EventCategory, { outerGlow: string; innerDash: string }> = {
  WEDDING: {
    outerGlow: "rgba(212, 175, 55, 0.28)",
    innerDash: "2 3",
  },
  PARTY: {
    outerGlow: "rgba(244, 114, 182, 0.3)",
    innerDash: "1 4",
  },
  GET_TOGETHER: {
    outerGlow: "rgba(234, 179, 8, 0.26)",
    innerDash: "4 2",
  },
};

/**
 * Dynamic embossed metallic wax seal with category-aware palette,
 * subtle bevel rim, and specular lighting.
 */
export default function WaxSeal({
  initials,
  eventType,
  sealBg,
  sealBorder,
  accentColor,
  isDark = false,
  onClick,
  ariaLabel,
}: WaxSealProps) {
  const categoryStyle = CATEGORY_RING_ACCENT[eventType] ?? CATEGORY_RING_ACCENT.WEDDING;
  const isCompactText = initials.length <= 3;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="group relative w-24 h-24 sm:w-26 sm:h-26 rounded-full flex items-center justify-center transition-transform duration-300 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none"
      style={{
        background: sealBg,
        boxShadow: isDark
          ? `0 16px 32px rgba(0,0,0,0.65), 0 0 22px ${categoryStyle.outerGlow}, inset 0 2px 6px rgba(255,255,255,0.38), inset 0 -4px 10px rgba(0,0,0,0.55)`
          : `0 14px 28px rgba(0,0,0,0.32), 0 0 18px ${categoryStyle.outerGlow}, inset 0 2px 6px rgba(255,255,255,0.42), inset 0 -4px 10px rgba(0,0,0,0.48)`,
      }}
    >
      {/* Outer organic wax bevel rim */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          border: `2.5px solid ${sealBorder}`,
          boxShadow: `inset 0 0 0 2px rgba(0,0,0,0.22), 0 0 0 1px rgba(0,0,0,0.18)`,
        }}
      />

      {/* Specular top-left metallic highlight */}
      <span
        aria-hidden="true"
        className="absolute inset-1 rounded-full pointer-events-none"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 42%, rgba(0,0,0,0.22) 100%)",
        }}
      />

      {/* Inner recessed stamp ring */}
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute inset-1.5 w-[calc(100%-0.75rem)] h-[calc(100%-0.75rem)] pointer-events-none"
      >
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke={sealBorder}
          strokeOpacity="0.65"
          strokeWidth="1"
          strokeDasharray={categoryStyle.innerDash}
        />
        <circle
          cx="50"
          cy="50"
          r="39"
          fill="none"
          stroke={accentColor}
          strokeOpacity="0.4"
          strokeWidth="0.75"
        />
      </svg>

      {/* Embossed metallic initials */}
      <span
        className={`relative z-10 font-bold font-[family-name:var(--font-serif-editorial)] select-none leading-none ${
          isCompactText ? "text-xl sm:text-2xl tracking-[0.14em]" : "text-base sm:text-lg tracking-[0.08em]"
        }`}
        style={{
          color: sealBorder,
          textShadow:
            "0 1px 1px rgba(255,255,255,0.35), 0 -1px 1px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.45)",
        }}
      >
        {initials}
      </span>
    </button>
  );
}
