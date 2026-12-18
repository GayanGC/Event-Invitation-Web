import type { EventCategory, ThemePreset } from "@/models/WeddingEvent";

export interface LuxuryThemeConfig {
  id: ThemePreset;
  eventType: EventCategory;
  name: string;
  description: string;
  isDark: boolean;
  cardBg: string;
  innerBorder: string;
  textPrimary: string;
  textSecondary: string;
  themeColor: string;
  accentColor: string;
  sealBg: string;
  sealBorder: string;
  ribbonBg: string;
  ribbonText: string;
  patternType: "floral" | "kandyan" | "foil" | "sparkle" | "botanical" | "crest";
}

export const LUXURY_THEMES: Record<string, LuxuryThemeConfig> = {
  BLUSH_FLORAL: {
    id: "BLUSH_FLORAL",
    eventType: "WEDDING",
    name: "Blush Floral",
    description: "Pastel watercolor rose wash, ornate floral wreaths & gold calligraphy",
    isDark: false,
    cardBg:
      "radial-gradient(circle at 15% 15%, #ffe4e6 0%, #fff1f2 45%, #fdf2f8 100%)",
    innerBorder: "#d4af37",
    textPrimary: "#4c0519",
    textSecondary: "#881337",
    themeColor: "#be123c",
    accentColor: "#d4af37",
    sealBg: "radial-gradient(circle at 30% 30%, #be123c, #881337 70%, #4c0519)",
    sealBorder: "#f3e5ab",
    ribbonBg: "rgba(190, 18, 60, 0.08)",
    ribbonText: "#881337",
    patternType: "floral",
  },
  UDARATA_ROYAL: {
    id: "UDARATA_ROYAL",
    eventType: "WEDDING",
    name: "Udarata Royal",
    description: "Warm ivory silk texture, Kandyan gold filigree & crimson wax seal",
    isDark: false,
    cardBg:
      "radial-gradient(circle at 50% 20%, #fffbeb 0%, #fef3c7 45%, #fdf8e7 100%)",
    innerBorder: "#b45309",
    textPrimary: "#451a03",
    textSecondary: "#78350f",
    themeColor: "#9f1239",
    accentColor: "#d97706",
    sealBg: "radial-gradient(circle at 30% 30%, #b91c1c, #7f1d1d 70%, #450a0a)",
    sealBorder: "#fcd34d",
    ribbonBg: "rgba(180, 83, 9, 0.1)",
    ribbonText: "#78350f",
    patternType: "kandyan",
  },
  MIDNIGHT_GOLD: {
    id: "MIDNIGHT_GOLD",
    eventType: "WEDDING",
    name: "Midnight Gold",
    description: "Deep matte obsidian & emerald with metallic gold foil borders",
    isDark: true,
    cardBg:
      "radial-gradient(circle at 50% 10%, #064e3b 0%, #022c22 40%, #090d16 100%)",
    innerBorder: "#d4af37",
    textPrimary: "#fefce8",
    textSecondary: "#d1fae5",
    themeColor: "#047857",
    accentColor: "#d4af37",
    sealBg: "radial-gradient(circle at 30% 30%, #d4af37, #92400e 75%, #451a03)",
    sealBorder: "#fef08a",
    ribbonBg: "rgba(212, 175, 55, 0.14)",
    ribbonText: "#fde68a",
    patternType: "foil",
  },
  NEON_VELVET: {
    id: "NEON_VELVET",
    eventType: "PARTY",
    name: "Neon Velvet",
    description: "Dark violet luxury glow, gold sparkles & bold celebration typography",
    isDark: true,
    cardBg:
      "radial-gradient(circle at 50% 0%, #4c1d95 0%, #1e1b4b 45%, #090d16 100%)",
    innerBorder: "#f472b6",
    textPrimary: "#ffffff",
    textSecondary: "#e9d5ff",
    themeColor: "#7c3aed",
    accentColor: "#f472b6",
    sealBg: "radial-gradient(circle at 30% 30%, #ec4899, #831843 75%, #500724)",
    sealBorder: "#fbcfe8",
    ribbonBg: "rgba(244, 114, 182, 0.15)",
    ribbonText: "#fbcfe8",
    patternType: "sparkle",
  },
  CHAMPAGNE_SOIREE: {
    id: "CHAMPAGNE_SOIREE",
    eventType: "PARTY",
    name: "Champagne Soirée",
    description: "Warm cream & gold bokeh shimmer for milestone parties",
    isDark: false,
    cardBg:
      "radial-gradient(circle at 80% 10%, #fef9c3 0%, #fffbeb 45%, #fafaf9 100%)",
    innerBorder: "#ca8a04",
    textPrimary: "#1c1917",
    textSecondary: "#57534e",
    themeColor: "#ca8a04",
    accentColor: "#eab308",
    sealBg: "radial-gradient(circle at 30% 30%, #eab308, #a16207 75%, #422006)",
    sealBorder: "#fef9c3",
    ribbonBg: "rgba(202, 138, 4, 0.12)",
    ribbonText: "#854d0e",
    patternType: "sparkle",
  },
  BOTANICAL_WARMTH: {
    id: "BOTANICAL_WARMTH",
    eventType: "GET_TOGETHER",
    name: "Botanical Warmth",
    description: "Earthy sage botanical leaves with warm amber accents",
    isDark: false,
    cardBg:
      "radial-gradient(circle at 20% 10%, #ecfdf5 0%, #f0fdf4 45%, #fefce8 100%)",
    innerBorder: "#15803d",
    textPrimary: "#14532d",
    textSecondary: "#3f6212",
    themeColor: "#15803d",
    accentColor: "#d97706",
    sealBg: "radial-gradient(circle at 30% 30%, #15803d, #14532d 75%, #052e16)",
    sealBorder: "#fde68a",
    ribbonBg: "rgba(21, 128, 61, 0.1)",
    ribbonText: "#14532d",
    patternType: "botanical",
  },
  HERITAGE_NAVY: {
    id: "HERITAGE_NAVY",
    eventType: "GET_TOGETHER",
    name: "Heritage Navy",
    description: "Crisp royal navy & gold monogram crest for reunions",
    isDark: true,
    cardBg:
      "radial-gradient(circle at 50% 0%, #1e3a8a 0%, #172554 45%, #090d16 100%)",
    innerBorder: "#eab308",
    textPrimary: "#f8fafc",
    textSecondary: "#bfdbfe",
    themeColor: "#1d4ed8",
    accentColor: "#eab308",
    sealBg: "radial-gradient(circle at 30% 30%, #eab308, #92400e 75%, #451a03)",
    sealBorder: "#fef08a",
    ribbonBg: "rgba(234, 179, 8, 0.14)",
    ribbonText: "#fef08a",
    patternType: "crest",
  },
};

const LEGACY_MAP: Record<string, string> = {
  UDARATA: "UDARATA_ROYAL",
  WESTERN: "BLUSH_FLORAL",
  ROYAL_DARK: "MIDNIGHT_GOLD",
};

export function resolveThemeConfig(preset?: string): LuxuryThemeConfig {
  if (!preset) return LUXURY_THEMES.UDARATA_ROYAL;
  const mapped = LEGACY_MAP[preset] ?? preset;
  return LUXURY_THEMES[mapped] ?? LUXURY_THEMES.UDARATA_ROYAL;
}

export function getPresetsForCategory(
  eventType: EventCategory
): LuxuryThemeConfig[] {
  return Object.values(LUXURY_THEMES).filter(
    (t) => t.eventType === eventType
  );
}

export function getDefaultPresetForCategory(
  eventType: EventCategory
): ThemePreset {
  if (eventType === "PARTY") return "NEON_VELVET";
  if (eventType === "GET_TOGETHER") return "BOTANICAL_WARMTH";
  return "UDARATA_ROYAL";
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function applyCustomColors(
  base: LuxuryThemeConfig,
  customBgColor?: string,
  customAccentColor?: string
): LuxuryThemeConfig {
  const bg = customBgColor?.trim();
  const accent = customAccentColor?.trim();
  if (!bg && !accent) return base;

  const dark = bg ? isDarkHex(bg) : base.isDark;
  const resolvedAccent = accent || base.innerBorder;

  return {
    ...base,
    isDark: dark,
    cardBg: bg
      ? `radial-gradient(circle at 50% 12%, ${bg}ee 0%, ${bg} 55%, ${
          dark ? "#05070e" : "#f8fafc"
        } 100%)`
      : base.cardBg,
    innerBorder: resolvedAccent,
    accentColor: resolvedAccent,
    sealBorder: resolvedAccent,
    textPrimary: bg ? (dark ? "#fefce8" : "#1e1b4b") : base.textPrimary,
    textSecondary: bg ? (dark ? "#e2e8f0" : "#475569") : base.textSecondary,
    ribbonBg: accent ? `${resolvedAccent}22` : base.ribbonBg,
    ribbonText: bg
      ? dark
        ? resolvedAccent
        : base.themeColor
      : base.ribbonText,
  };
}
