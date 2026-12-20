import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type WeddingEventStatus = "draft" | "published" | "archived";
export type EventPlanTier = "FREE_PREVIEW" | "CARD_ONLY" | "CARD_AND_DASHBOARD";
export type SupportedLanguage = "en" | "si" | "ta";
export type EventCategory = "WEDDING" | "PARTY" | "GET_TOGETHER";
export type ThemePreset =
  | "BLUSH_FLORAL"
  | "UDARATA_ROYAL"
  | "MIDNIGHT_GOLD"
  | "NEON_VELVET"
  | "CHAMPAGNE_SOIREE"
  | "BOTANICAL_WARMTH"
  | "HERITAGE_NAVY"
  | "UDARATA"
  | "WESTERN"
  | "ROYAL_DARK";

export type IllustrationType =
  | "AUTO"
  | "KANDYAN_COUPLE"
  | "FLORAL_RINGS"
  | "CHAMPAGNE_TOAST"
  | "REUNION_CREST"
  | "NONE";

export type MusicMood =
  | "NONE"
  | "ROMANTIC_PIANO"
  | "KANDYAN_INSTRUMENTAL"
  | "LOUNGE_CELEBRATION";

export type FontStyle = "CALLIGRAPHY" | "ROYAL_SERIF" | "MODERN_CHIC";
export type FrameStyle =
  | "FLORAL_ARCH"
  | "ROYAL_FILIGREE"
  | "FESTIVE_SPARKLE"
  | "MINIMAL_GOLD";

export interface IWeddingEvent extends Document {
  host: Types.ObjectId;
  eventType: EventCategory;
  title: string;
  hostName?: string;
  brideName: string;
  groomName: string;
  eventDate: Date;
  eventTime: string;
  venueName: string;
  venueAddress: string;
  venueMapUrl?: string;
  coverImage?: string;
  coverPhotoUrl?: string;
  illustrationType: IllustrationType;
  musicMood: MusicMood;
  themePreset: ThemePreset;
  themeColor: string;
  accentColor: string;
  fontStyle: FontStyle;
  frameStyle: FrameStyle;
  dressCode?: string;
  customBgColor?: string;
  customAccentColor?: string;
  defaultLanguage: SupportedLanguage;
  customMessage: {
    en: string;
    si: string;
    ta: string;
  };
  pricing: {
    adultPlatePrice: number;
    kidsPlateDiscountPercent: number;
    currency: string;
  };
  barPlanner: {
    enabled: boolean;
    openBarHours: number;
    drinksPerGuestPerHour: number;
    whiskeyEnabled: boolean;
    wineEnabled: boolean;
    beerEnabled: boolean;
    mocktailsEnabled: boolean;
  };
  wishesWallEnabled: boolean;
  planTier: EventPlanTier;
  templateId: string;
  status: WeddingEventStatus;
  createdAt: Date;
  updatedAt: Date;
}

const WeddingEventSchema = new Schema<IWeddingEvent>(
  {
    host: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Event host is required"],
    },
    eventType: {
      type: String,
      enum: ["WEDDING", "PARTY", "GET_TOGETHER"],
      default: "WEDDING",
    },
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    hostName: {
      type: String,
      default: "",
      trim: true,
    },
    brideName: {
      type: String,
      default: "",
      trim: true,
    },
    groomName: {
      type: String,
      default: "",
      trim: true,
    },
    eventDate: {
      type: Date,
      required: [true, "Event date is required"],
    },
    eventTime: {
      type: String,
      default: "10:30 AM",
      trim: true,
    },
    venueName: {
      type: String,
      required: [true, "Venue name is required"],
      trim: true,
    },
    venueAddress: {
      type: String,
      default: "",
      trim: true,
    },
    venueMapUrl: {
      type: String,
      default: "",
      trim: true,
    },
    coverImage: {
      type: String,
      default: "",
    },
    coverPhotoUrl: {
      type: String,
      default: "",
    },
    illustrationType: {
      type: String,
      enum: [
        "AUTO",
        "KANDYAN_COUPLE",
        "FLORAL_RINGS",
        "CHAMPAGNE_TOAST",
        "REUNION_CREST",
        "NONE",
      ],
      default: "AUTO",
    },
    musicMood: {
      type: String,
      enum: [
        "NONE",
        "ROMANTIC_PIANO",
        "KANDYAN_INSTRUMENTAL",
        "LOUNGE_CELEBRATION",
      ],
      default: "NONE",
    },
    themePreset: {
      type: String,
      enum: [
        "BLUSH_FLORAL",
        "UDARATA_ROYAL",
        "MIDNIGHT_GOLD",
        "NEON_VELVET",
        "CHAMPAGNE_SOIREE",
        "BOTANICAL_WARMTH",
        "HERITAGE_NAVY",
        "UDARATA",
        "WESTERN",
        "ROYAL_DARK",
      ],
      default: "UDARATA_ROYAL",
    },
    themeColor: {
      type: String,
      default: "#9f1239",
    },
    accentColor: {
      type: String,
      default: "#d4af37",
    },
    fontStyle: {
      type: String,
      enum: ["CALLIGRAPHY", "ROYAL_SERIF", "MODERN_CHIC"],
      default: "CALLIGRAPHY",
    },
    frameStyle: {
      type: String,
      enum: [
        "FLORAL_ARCH",
        "ROYAL_FILIGREE",
        "FESTIVE_SPARKLE",
        "MINIMAL_GOLD",
      ],
      default: "ROYAL_FILIGREE",
    },
    dressCode: {
      type: String,
      default: "",
      trim: true,
    },
    customBgColor: {
      type: String,
      default: "",
    },
    customAccentColor: {
      type: String,
      default: "",
    },
    defaultLanguage: {
      type: String,
      enum: ["en", "si", "ta"],
      default: "en",
    },
    customMessage: {
      en: {
        type: String,
        default:
          "Together with their families — request the pleasure of your company at their marriage.",
      },
      si: {
        type: String,
        default:
          "අපගේ දෙමාපියන්ගේ ආශිර්වාදය මැද පැවැත්වෙන අපගේ විවාහ මංගල උත්සවයට ඔබ සැමට ගෞරවයෙන් ආරාධනා කරමු.",
      },
      ta: {
        type: String,
        default:
          "எங்கள் குடும்பத்தினரின் ஆசீர்வாதத்துடன் நடைபெறும் எங்கள் திருமண விழாவில் கலந்து கொள்ள அன்புடன் அழைக்கிறோம்.",
      },
    },
    pricing: {
      adultPlatePrice: { type: Number, default: 8500, min: 0 },
      kidsPlateDiscountPercent: { type: Number, default: 50, min: 0, max: 100 },
      currency: { type: String, default: "LKR" },
    },
    barPlanner: {
      enabled: { type: Boolean, default: true },
      openBarHours: { type: Number, default: 4, min: 1, max: 12 },
      drinksPerGuestPerHour: { type: Number, default: 1.5, min: 0.5, max: 5 },
      whiskeyEnabled: { type: Boolean, default: true },
      wineEnabled: { type: Boolean, default: true },
      beerEnabled: { type: Boolean, default: true },
      mocktailsEnabled: { type: Boolean, default: true },
    },
    wishesWallEnabled: {
      type: Boolean,
      default: true,
    },
    planTier: {
      type: String,
      enum: ["FREE_PREVIEW", "CARD_ONLY", "CARD_AND_DASHBOARD"],
      default: "FREE_PREVIEW",
    },
    templateId: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "published",
    },
  },
  {
    timestamps: true,
  }
);

WeddingEventSchema.index({ host: 1, createdAt: -1 });

const WeddingEvent: Model<IWeddingEvent> =
  mongoose.models.WeddingEvent ??
  mongoose.model<IWeddingEvent>("WeddingEvent", WeddingEventSchema);

export default WeddingEvent;
