import type {
  EventCategory,
  FontStyle,
  FrameStyle,
  IllustrationType,
  ThemePreset,
} from "@/models/WeddingEvent";

export interface TemplateAssets {
  preview?: string;
  bgImage?: string;
  curtain?: string;
  topLeft?: string;
  bottomRight?: string;
  frame?: string;
  centerpiece?: string;
  seal?: string;
}

export interface CuratedTemplate {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  eventType: EventCategory;
  themePreset: ThemePreset;
  frameStyle: FrameStyle;
  fontStyle: FontStyle;
  illustrationType: IllustrationType;
  bgColor: string;
  bgGradient: string;
  themeColor: string;
  accentColor: string;
  textColor: string;
  isDark: boolean;
  assets?: TemplateAssets;
}

export const CURATED_TEMPLATES: CuratedTemplate[] = [
  // ── 4 Wedding Templates ─────────────────────────────────────────────
  {
    id: "royal-burgundy-kandyan",
    name: "Royal Burgundy Kandyan",
    tagline: "Velvet curtain reveal, antique gold filigree & Sri Lankan Kandyan luxury",
    badge: "Boutique Royal",
    eventType: "WEDDING",
    themePreset: "UDARATA_ROYAL",
    frameStyle: "ROYAL_FILIGREE",
    fontStyle: "CALLIGRAPHY",
    illustrationType: "KANDYAN_COUPLE",
    bgColor: "#FBF7EF",
    bgGradient: "radial-gradient(circle at 50% 25%, #FFFDF8 0%, #FBF7EF 55%, #F2E7D3 100%)",
    themeColor: "#5E0F24",
    accentColor: "#B88E4A",
    textColor: "#2B0610",
    isDark: false,
    assets: {
      preview: "/assets/templates/royal-burgundy/preview.webp",
      curtain: "/assets/templates/royal-burgundy/velvet-curtain.webp",
      topLeft: "/assets/templates/royal-burgundy/floral-top-left.webp",
      bottomRight: "/assets/templates/royal-burgundy/floral-bottom-right.webp",
      centerpiece: "/assets/templates/royal-burgundy/kandyan-couple.webp",
    },
  },
  {
    id: "wedding-udarata-poruwa",
    name: "Udarata Royal Poruwa",
    tagline: "Warm ivory silk, Kandyan gold filigree & crimson wax seal",
    badge: "Traditional SL",
    eventType: "WEDDING",
    themePreset: "UDARATA_ROYAL",
    frameStyle: "ROYAL_FILIGREE",
    fontStyle: "CALLIGRAPHY",
    illustrationType: "KANDYAN_COUPLE",
    bgColor: "#fef3c7",
    bgGradient: "radial-gradient(circle at 50% 20%, #fffbeb 0%, #fef3c7 55%, #fdf8e7 100%)",
    themeColor: "#9f1239",
    accentColor: "#d97706",
    textColor: "#451a03",
    isDark: false,
    assets: {
      preview: "/assets/templates/udarata-poruwa/preview.webp",
      centerpiece: "/assets/templates/udarata-poruwa/pahana-lamp.webp",
      bottomRight: "/assets/templates/udarata-poruwa/floral-bottom-right.webp",
    },
  },
  {
    id: "wedding-blush-garden",
    name: "Blush Rose Garden",
    tagline: "Pastel rose watercolor, floral arch & gold calligraphy",
    badge: "Romantic",
    eventType: "WEDDING",
    themePreset: "BLUSH_FLORAL",
    frameStyle: "FLORAL_ARCH",
    fontStyle: "CALLIGRAPHY",
    illustrationType: "FLORAL_RINGS",
    bgColor: "#fff1f2",
    bgGradient: "radial-gradient(circle at 15% 15%, #ffe4e6 0%, #fff1f2 50%, #fdf2f8 100%)",
    themeColor: "#be123c",
    accentColor: "#d4af37",
    textColor: "#4c0519",
    isDark: false,
    assets: {
      preview: "/assets/templates/blush-garden/preview.webp",
      topLeft: "/assets/templates/blush-garden/floral-top-left.webp",
      bottomRight: "/assets/templates/blush-garden/floral-bottom-right.webp",
      frame: "/assets/templates/blush-garden/botanical-oval-frame.webp",
    },
  },
  {
    id: "wedding-emerald-noir",
    name: "Midnight Emerald Foil",
    tagline: "Deep obsidian emerald with metallic gold foil borders",
    badge: "Luxury Dark",
    eventType: "WEDDING",
    themePreset: "MIDNIGHT_GOLD",
    frameStyle: "MINIMAL_GOLD",
    fontStyle: "ROYAL_SERIF",
    illustrationType: "FLORAL_RINGS",
    bgColor: "#022c22",
    bgGradient: "radial-gradient(circle at 50% 10%, #064e3b 0%, #022c22 45%, #090d16 100%)",
    themeColor: "#047857",
    accentColor: "#d4af37",
    textColor: "#fefce8",
    isDark: true,
    assets: {
      preview: "/assets/templates/emerald-noir/preview.webp",
      topLeft: "/assets/templates/emerald-noir/floral-top-left.webp",
      bottomRight: "/assets/templates/emerald-noir/floral-bottom-right.webp",
    },
  },

  // ── 3 Party Templates ───────────────────────────────────────────────
  {
    id: "party-neon-velvet",
    name: "Neon Velvet Afterparty",
    tagline: "Deep violet luxury glow with rose-gold sparkles",
    badge: "Nightlife",
    eventType: "PARTY",
    themePreset: "NEON_VELVET",
    frameStyle: "FESTIVE_SPARKLE",
    fontStyle: "MODERN_CHIC",
    illustrationType: "CHAMPAGNE_TOAST",
    bgColor: "#1e1b4b",
    bgGradient: "radial-gradient(circle at 50% 0%, #4c1d95 0%, #1e1b4b 50%, #090d16 100%)",
    themeColor: "#7c3aed",
    accentColor: "#f472b6",
    textColor: "#ffffff",
    isDark: true,
    assets: {
      preview: "/assets/templates/neon-velvet/preview.webp",
      bgImage: "/assets/templates/neon-velvet/velvet-curtain.webp",
      bottomRight:
        "/assets/templates/neon-velvet/botanical-corner-bottom-right.webp",
    },
  },
  {
    id: "party-champagne-soiree",
    name: "Champagne Gold Soirée",
    tagline: "Warm cream & champagne bokeh shimmer for milestones",
    badge: "Milestone",
    eventType: "PARTY",
    themePreset: "CHAMPAGNE_SOIREE",
    frameStyle: "FESTIVE_SPARKLE",
    fontStyle: "ROYAL_SERIF",
    illustrationType: "CHAMPAGNE_TOAST",
    bgColor: "#fffbeb",
    bgGradient: "radial-gradient(circle at 80% 10%, #fef9c3 0%, #fffbeb 50%, #fafaf9 100%)",
    themeColor: "#ca8a04",
    accentColor: "#eab308",
    textColor: "#1c1917",
    isDark: false,
    assets: {
      preview: "/assets/templates/champagne-soiree/preview.webp",
      centerpiece: "/assets/templates/champagne-soiree/champagne-coupes.webp",
      topLeft: "/assets/templates/champagne-soiree/corner-top-left.webp",
      bottomRight: "/assets/templates/champagne-soiree/corner-bottom-right.webp",
    },
  },
  {
    id: "party-obsidian-toast",
    name: "Black Tie Gala",
    tagline: "Sleek midnight gold foil for VIP birthdays & galas",
    badge: "Black Tie",
    eventType: "PARTY",
    themePreset: "MIDNIGHT_GOLD",
    frameStyle: "MINIMAL_GOLD",
    fontStyle: "MODERN_CHIC",
    illustrationType: "CHAMPAGNE_TOAST",
    bgColor: "#090d16",
    bgGradient: "radial-gradient(circle at 50% 10%, #1f2937 0%, #0f172a 50%, #090d16 100%)",
    themeColor: "#111827",
    accentColor: "#d4af37",
    textColor: "#fefce8",
    isDark: true,
    assets: {
      preview: "/assets/templates/obsidian-toast/preview.webp",
      frame: "/assets/templates/obsidian-toast/art-deco-frame.webp",
      bgImage: "/assets/templates/obsidian-toast/charcoal-paper-bg.webp",
    },
  },

  // ── 3 Get-Together Templates ────────────────────────────────────────
  {
    id: "reunion-botanical-garden",
    name: "Botanical Courtyard",
    tagline: "Sunlit sage & warm cream for family & garden brunches",
    badge: "Warm & Natural",
    eventType: "GET_TOGETHER",
    themePreset: "BOTANICAL_WARMTH",
    frameStyle: "FLORAL_ARCH",
    fontStyle: "CALLIGRAPHY",
    illustrationType: "REUNION_CREST",
    bgColor: "#f0fdf4",
    bgGradient: "radial-gradient(circle at 20% 20%, #dcfce7 0%, #f0fdf4 50%, #fafaf9 100%)",
    themeColor: "#15803d",
    accentColor: "#b45309",
    textColor: "#14532d",
    isDark: false,
    assets: {
      preview: "/assets/templates/reunion-botanical-garden/preview.webp",
      topLeft: "/assets/templates/reunion-botanical-garden/floral-top-left.webp",
      bottomRight:
        "/assets/templates/reunion-botanical-garden/floral-bottom-right.webp",
      frame: "/assets/templates/reunion-botanical-garden/crest-frame.webp",
    },
  },
  {
    id: "reunion-heritage-navy",
    name: "Heritage Batch Crest",
    tagline: "Classic royal navy & gold crest for school & batch reunions",
    badge: "Alumni Crest",
    eventType: "GET_TOGETHER",
    themePreset: "HERITAGE_NAVY",
    frameStyle: "ROYAL_FILIGREE",
    fontStyle: "ROYAL_SERIF",
    illustrationType: "REUNION_CREST",
    bgColor: "#172554",
    bgGradient: "radial-gradient(circle at 50% 15%, #1e3a8a 0%, #172554 50%, #0f172a 100%)",
    themeColor: "#1d4ed8",
    accentColor: "#d4af37",
    textColor: "#f8fafc",
    isDark: true,
    assets: {
      preview: "/assets/templates/reunion-heritage-navy/preview.webp",
      bgImage: "/assets/templates/reunion-heritage-navy/navy-paper-bg.webp",
      frame: "/assets/templates/reunion-heritage-navy/gold-crest-border.webp",
    },
  },
  {
    id: "reunion-champagne-brunch",
    name: "Golden Hour Reunion",
    tagline: "Crisp ivory & amber gold for casual evening catch-ups",
    badge: "Modern Chic",
    eventType: "GET_TOGETHER",
    themePreset: "CHAMPAGNE_SOIREE",
    frameStyle: "MINIMAL_GOLD",
    fontStyle: "MODERN_CHIC",
    illustrationType: "REUNION_CREST",
    bgColor: "#fafaf9",
    bgGradient: "radial-gradient(circle at 80% 10%, #fef3c7 0%, #fafaf9 55%, #f5f5f4 100%)",
    themeColor: "#b45309",
    accentColor: "#d4af37",
    textColor: "#1c1917",
    isDark: false,
    assets: {
      preview: "/assets/templates/reunion-champagne-brunch/preview.webp",
      frame: "/assets/templates/reunion-champagne-brunch/brunch-corners.webp",
    },
  },
];

export function getTemplatesForCategory(
  category: EventCategory
): CuratedTemplate[] {
  return CURATED_TEMPLATES.filter((t) => t.eventType === category);
}

export function getTemplateById(id?: string): CuratedTemplate | undefined {
  if (!id) return undefined;
  return CURATED_TEMPLATES.find((t) => t.id === id);
}
