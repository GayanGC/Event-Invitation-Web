"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Volume2,
  VolumeX,
  Sparkles,
  Shirt,
  Hourglass,
} from "lucide-react";
import type {
  EventCategory,
  EventPlanTier,
  FontStyle,
  FrameStyle,
  IllustrationType,
  MusicMood,
  SupportedLanguage,
  ThemePreset,
} from "@/models/WeddingEvent";
import { applyCustomColors, resolveThemeConfig } from "@/lib/themes";
import { getTemplateById } from "@/lib/templates";
import { CATEGORY_DEFAULTS, TRANSLATIONS } from "@/lib/i18n";
import { AmbientAudioPlayer } from "@/lib/ambientAudio";
import VelvetCurtainReveal from "@/components/VelvetCurtainReveal";
import RoyalBurgundyCard from "@/components/templates/RoyalBurgundyCard";
import WaxSeal from "@/components/WaxSeal";

export interface DesignerCardEvent {
  eventType?: EventCategory;
  templateId?: string;
  title: string;
  hostName?: string;
  brideName: string;
  groomName: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  venueAddress?: string;
  venueMapUrl?: string;
  coverImage?: string;
  coverPhotoUrl?: string;
  illustrationType?: IllustrationType;
  musicMood?: MusicMood;
  themePreset?: ThemePreset | string;
  fontStyle?: FontStyle;
  frameStyle?: FrameStyle;
  dressCode?: string;
  customBgColor?: string;
  customAccentColor?: string;
  planTier?: EventPlanTier;
  customMessage: { en: string; si: string; ta: string };
}

interface DesignerInvitationCardProps {
  event: DesignerCardEvent;
  guestName?: string;
  isPersonalized?: boolean;
  lang: SupportedLanguage;
  isOpened: boolean;
  onOpen?: () => void;
  printMode?: boolean;
  watermarked?: boolean;
  fullScreenCurtain?: boolean;
  hideMusicToggle?: boolean;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
}

function formatHostLine(hostName?: string): string | null {
  const trimmed = hostName?.trim();
  if (!trimmed) return null;
  return /^hosted\s+by\b/i.test(trimmed) ? trimmed : `Hosted by ${trimmed}`;
}

function getInitials(event: DesignerCardEvent): string {
  if ((event.eventType ?? "WEDDING") === "WEDDING") {
    const b = (event.brideName || "").trim().charAt(0).toUpperCase();
    const g = (event.groomName || "").trim().charAt(0).toUpperCase();
    if (b && g) return `${b} & ${g}`;
    if (b || g) return b || g;
  }

  const src = (event.hostName || event.title || "EF").trim();
  const ampersandMatch = src.split(/\s*(?:&|\band\b)\s*/i).filter(Boolean);
  if (ampersandMatch.length >= 2) {
    return `${ampersandMatch[0].charAt(0).toUpperCase()} & ${ampersandMatch[1].charAt(0).toUpperCase()}`;
  }

  const stopWords = new Set(["of", "the", "at", "in", "for", "to", "on", "a", "an"]);
  const words = src
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, ""))
    .filter(Boolean);
  const significant = words.filter((w) => !stopWords.has(w.toLowerCase()));
  const pool = significant.length >= 2 ? significant : words;

  if (pool.length >= 2) {
    return `${pool[0].charAt(0).toUpperCase()}${pool[1].charAt(0).toUpperCase()}`;
  }
  const single = pool[0] || src;
  return single.slice(0, 2).toUpperCase();
}

function resolveIllustration(
  eventType: EventCategory,
  illustrationType?: IllustrationType
): Exclude<IllustrationType, "AUTO"> {
  if (illustrationType === "NONE") {
    return "NONE";
  }
  if (eventType === "PARTY") return "CHAMPAGNE_TOAST";
  if (eventType === "GET_TOGETHER") return "REUNION_CREST";
  if (illustrationType && illustrationType !== "AUTO") {
    return illustrationType === "KANDYAN_COUPLE" ||
      illustrationType === "FLORAL_RINGS"
      ? illustrationType
      : "FLORAL_RINGS";
  }
  return "FLORAL_RINGS";
}

function getCountdownLabel(dateStr: string): string | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const diffDays = Math.ceil(
    (target.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0)) / 86400000
  );
  if (diffDays < 0) return null;
  if (diffDays === 0) return "Today!";
  if (diffDays === 1) return "1 Day to Go";
  return `${diffDays} Days to Go`;
}

function CornerArtwork({
  frameStyle,
  accentColor,
  position,
}: {
  frameStyle: FrameStyle;
  accentColor: string;
  position: "tl" | "tr" | "bl" | "br";
}) {
  const rotate =
    position === "tl"
      ? "rotate(0)"
      : position === "tr"
      ? "scale(-1, 1)"
      : position === "bl"
      ? "scale(1, -1)"
      : "scale(-1, -1)";

  const posClass =
    position === "tl"
      ? "top-2 left-2"
      : position === "tr"
      ? "top-2 right-2"
      : position === "bl"
      ? "bottom-2 left-2"
      : "bottom-2 right-2";

  if (frameStyle === "MINIMAL_GOLD") {
    return (
      <span
        className={`absolute ${posClass} w-6 h-6 pointer-events-none`}
        style={{
          borderTop: position.startsWith("t") ? `2px solid ${accentColor}` : undefined,
          borderBottom: position.startsWith("b") ? `2px solid ${accentColor}` : undefined,
          borderLeft: position.endsWith("l") ? `2px solid ${accentColor}` : undefined,
          borderRight: position.endsWith("r") ? `2px solid ${accentColor}` : undefined,
        }}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className={`absolute ${posClass} w-12 h-12 pointer-events-none opacity-85`}
      style={{ transform: rotate }}
      fill="none"
      aria-hidden="true"
    >
      {frameStyle === "FLORAL_ARCH" && (
        <>
          <path
            d="M6 52 C6 24, 24 6, 52 6"
            stroke={accentColor}
            strokeWidth="1.5"
          />
          <circle cx="18" cy="18" r="6" fill={`${accentColor}33`} stroke={accentColor} strokeWidth="1.2" />
          <circle cx="30" cy="12" r="4" fill="#f43f5e44" stroke={accentColor} strokeWidth="1" />
          <circle cx="12" cy="30" r="4" fill="#f43f5e44" stroke={accentColor} strokeWidth="1" />
          <path d="M18 18 L24 24" stroke={accentColor} strokeWidth="1.2" />
        </>
      )}
      {frameStyle === "ROYAL_FILIGREE" && (
        <>
          <path
            d="M4 44 V10 C4 6 6 4 10 4 H44"
            stroke={accentColor}
            strokeWidth="2"
          />
          <path
            d="M10 34 V14 C10 11 11 10 14 10 H34"
            stroke={accentColor}
            strokeWidth="1"
            strokeDasharray="3 2"
          />
          <path
            d="M14 14 C22 14 26 20 18 24 C20 18 16 20 14 14 Z"
            fill={accentColor}
          />
        </>
      )}
      {frameStyle === "FESTIVE_SPARKLE" && (
        <>
          <path
            d="M4 46 C4 20, 20 4, 46 4"
            stroke={accentColor}
            strokeWidth="1.4"
            strokeOpacity="0.85"
          />
          <path
            d="M10 38 C10 21, 21 10, 38 10"
            stroke={accentColor}
            strokeWidth="0.9"
            strokeDasharray="3 3"
            strokeOpacity="0.65"
          />
          <path
            d="M18 10 L19.6 15.6 L25.2 17.2 L19.6 18.8 L18 24.4 L16.4 18.8 L10.8 17.2 L16.4 15.6 Z"
            fill={accentColor}
            fillOpacity="0.9"
          />
          <path
            d="M35 12 L36 14.5 L38.5 15.5 L36 16.5 L35 19 L34 16.5 L31.5 15.5 L34 14.5 Z"
            fill={accentColor}
            fillOpacity="0.75"
          />
          <circle cx="15" cy="35" r="1.8" fill={accentColor} fillOpacity="0.75" />
        </>
      )}
    </svg>
  );
}

function LuxuryVectorIllustration({
  type,
  accentColor,
  secondaryColor,
  initials,
}: {
  type: Exclude<IllustrationType, "AUTO" | "NONE">;
  accentColor: string;
  secondaryColor: string;
  initials?: string;
}) {
  if (type === "KANDYAN_COUPLE") {
    return (
      <svg
        viewBox="0 0 180 180"
        className="w-28 sm:w-36 h-auto max-w-full mx-auto"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="90"
          cy="90"
          r="76"
          stroke={accentColor}
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle cx="90" cy="90" r="66" stroke={`${accentColor}55`} strokeWidth="1" />
        {/* Traditional Lotus Halo */}
        <path
          d="M90 24 C106 42, 122 58, 90 80 C58 58, 74 42, 90 24 Z"
          stroke={accentColor}
          strokeWidth="2"
          fill={`${accentColor}26`}
        />
        <path
          d="M62 46 C76 54, 84 68, 76 80 C62 72, 56 58, 62 46 Z"
          fill={`${secondaryColor}33`}
          stroke={accentColor}
          strokeWidth="1.2"
        />
        <path
          d="M118 46 C104 54, 96 68, 104 80 C118 72, 124 58, 118 46 Z"
          fill={`${secondaryColor}33`}
          stroke={accentColor}
          strokeWidth="1.2"
        />
        {/* Couple */}
        <circle cx="70" cy="94" r="11" stroke={accentColor} strokeWidth="2" fill={`${accentColor}15`} />
        <circle cx="110" cy="94" r="11" stroke={accentColor} strokeWidth="2" fill={`${accentColor}15`} />
        <path
          d="M50 142 C52 116, 86 116, 88 142 M92 142 C94 116, 128 116, 130 142"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (type === "CHAMPAGNE_TOAST") {
    const monogram = (initials || "VIP").slice(0, 5);
    return (
      <svg
        viewBox="0 0 180 180"
        className="w-28 sm:w-36 h-auto max-w-full mx-auto"
        fill="none"
        aria-hidden="true"
      >
        {/* Outer Editorial Foil Medallion */}
        <circle cx="90" cy="90" r="74" stroke={`${accentColor}55`} strokeWidth="1" />
        <circle
          cx="90"
          cy="90"
          r="66"
          stroke={accentColor}
          strokeWidth="1.2"
          strokeDasharray="3 4"
          strokeOpacity="0.8"
        />
        {/* Diamond Crest Frame */}
        <path
          d="M90 28 L138 90 L90 152 L42 90 Z"
          stroke={accentColor}
          strokeWidth="1.3"
          strokeOpacity="0.75"
          fill={`${secondaryColor}18`}
        />
        <circle
          cx="90"
          cy="90"
          r="34"
          stroke={accentColor}
          strokeWidth="1.5"
          fill={`${accentColor}14`}
        />
        {/* Top & Bottom Foil Starbursts */}
        <path
          d="M90 18 L92 24 L98 26 L92 28 L90 34 L88 28 L82 26 L88 24 Z"
          fill={accentColor}
        />
        <path
          d="M90 146 L91.8 151.2 L97 153 L91.8 154.8 L90 160 L88.2 154.8 L83 153 L88.2 151.2 Z"
          fill={accentColor}
        />
        <circle cx="34" cy="90" r="2" fill={accentColor} fillOpacity="0.75" />
        <circle cx="146" cy="90" r="2" fill={accentColor} fillOpacity="0.75" />
        {/* Editorial Monogram */}
        <text
          x="90"
          y="96"
          textAnchor="middle"
          fill={accentColor}
          fontSize={monogram.length > 3 ? "18" : "22"}
          fontWeight="600"
          letterSpacing="3"
          fontFamily="Georgia, serif"
        >
          {monogram}
        </text>
      </svg>
    );
  }
  if (type === "REUNION_CREST") {
    const monogram = (initials || "RE").slice(0, 5);
    return (
      <svg
        viewBox="0 0 180 180"
        className="w-28 sm:w-36 h-auto max-w-full mx-auto"
        fill="none"
        aria-hidden="true"
      >
        {/* Archival Double-Hairline Matting */}
        <circle cx="90" cy="90" r="76" stroke={`${accentColor}44`} strokeWidth="0.9" />
        <circle
          cx="90"
          cy="90"
          r="70"
          stroke={accentColor}
          strokeWidth="1"
          strokeDasharray="2 4"
          strokeOpacity="0.65"
        />
        {/* Botanical Laurel Wreath (Left & Right) */}
        <path
          d="M52 132 C34 110, 34 70, 56 46"
          stroke={accentColor}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M128 132 C146 110, 146 70, 124 46"
          stroke={accentColor}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* Laurel Leaves Left */}
        <path d="M44 112 C35 108, 35 100, 44 98 C47 104, 47 108, 44 112 Z" fill={`${accentColor}33`} stroke={accentColor} strokeWidth="1" />
        <path d="M40 90 C31 85, 32 76, 41 75 C44 81, 44 86, 40 90 Z" fill={`${accentColor}33`} stroke={accentColor} strokeWidth="1" />
        <path d="M46 68 C39 62, 42 54, 50 54 C52 60, 50 65, 46 68 Z" fill={`${accentColor}33`} stroke={accentColor} strokeWidth="1" />
        {/* Laurel Leaves Right */}
        <path d="M136 112 C145 108, 145 100, 136 98 C133 104, 133 108, 136 112 Z" fill={`${accentColor}33`} stroke={accentColor} strokeWidth="1" />
        <path d="M140 90 C149 85, 148 76, 139 75 C136 81, 136 86, 140 90 Z" fill={`${accentColor}33`} stroke={accentColor} strokeWidth="1" />
        <path d="M134 68 C141 62, 138 54, 130 54 C128 60, 130 65, 134 68 Z" fill={`${accentColor}33`} stroke={accentColor} strokeWidth="1" />
        {/* Heritage Shield Crest */}
        <path
          d="M58 54 H122 V96 C122 122 90 138 90 138 C90 138 58 122 58 96 Z"
          stroke={accentColor}
          strokeWidth="1.6"
          fill={`${accentColor}12`}
        />
        <path
          d="M64 60 H116 V94 C116 116 90 130 90 130 C90 130 64 116 64 94 Z"
          stroke={`${accentColor}66`}
          strokeWidth="0.9"
        />
        {/* Fleuron Crown Accent */}
        <path
          d="M90 36 L92 42 L98 44 L92 46 L90 52 L88 46 L82 44 L88 42 Z"
          fill={accentColor}
        />
        <line x1="74" y1="74" x2="106" y2="74" stroke={`${accentColor}77`} strokeWidth="0.9" />
        {/* Heritage Monogram */}
        <text
          x="90"
          y="99"
          textAnchor="middle"
          fill={accentColor}
          fontSize={monogram.length > 3 ? "17" : "21"}
          fontWeight="600"
          letterSpacing="2.5"
          fontFamily="Georgia, serif"
        >
          {monogram}
        </text>
        <line x1="78" y1="109" x2="102" y2="109" stroke={`${accentColor}77`} strokeWidth="0.9" />
      </svg>
    );
  }
  // Default: FLORAL_RINGS (Wedding)
  return (
    <svg
      viewBox="0 0 180 180"
      className="w-28 sm:w-36 h-auto max-w-full mx-auto"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="90" cy="90" r="76" stroke={`${accentColor}44`} strokeWidth="0.9" />
      <circle cx="90" cy="90" r="70" stroke={accentColor} strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.65" />
      {/* Interlocking Wedding Bands */}
      <circle cx="74" cy="98" r="25" stroke={accentColor} strokeWidth="2.2" />
      <circle cx="74" cy="98" r="21" stroke={`${accentColor}55`} strokeWidth="0.8" />
      <circle cx="106" cy="98" r="25" stroke={accentColor} strokeWidth="2.2" />
      <circle cx="106" cy="98" r="21" stroke={`${accentColor}55`} strokeWidth="0.8" />
      {/* Botanical Wreath & Diamond Accent */}
      <path d="M90 36 L93 43 L100 45 L93 47 L90 54 L87 47 L80 45 L87 43 Z" fill={accentColor} />
      <path
        d="M52 66 C64 52, 76 50, 84 58 M128 66 C116 52, 104 50, 96 58"
        stroke={accentColor}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="M62 56 C58 48, 66 44, 72 52 C68 56, 65 57, 62 56 Z" fill={`${secondaryColor}28`} stroke={accentColor} strokeWidth="1" />
      <path d="M118 56 C122 48, 114 44, 108 52 C112 56, 115 57, 118 56 Z" fill={`${secondaryColor}28`} stroke={accentColor} strokeWidth="1" />
    </svg>
  );
}

export default function DesignerInvitationCard({
  event,
  guestName = "Valued Guest",
  isPersonalized = false,
  lang,
  isOpened,
  onOpen,
  printMode = false,
  watermarked = false,
  fullScreenCurtain = false,
  hideMusicToggle = false,
  musicPlaying: controlledMusicPlaying,
  onToggleMusic,
}: DesignerInvitationCardProps) {
  const isWatermarked =
    watermarked || event.planTier === "FREE_PREVIEW";
  const eventType: EventCategory = event.eventType ?? "WEDDING";
  const baseTheme = resolveThemeConfig(event.themePreset);
  const theme = applyCustomColors(
    baseTheme,
    event.customBgColor,
    event.customAccentColor
  );
  const fontStyle: FontStyle = event.fontStyle ?? "CALLIGRAPHY";
  const frameStyle: FrameStyle = event.frameStyle ?? "ROYAL_FILIGREE";

  const t = TRANSLATIONS[lang];
  const categoryHeader = CATEGORY_DEFAULTS[eventType].header[lang];
  const hasExplicitMsg =
    event.customMessage && event.customMessage[lang] !== undefined;
  const message = hasExplicitMsg
    ? event.customMessage[lang].trim()
    : CATEGORY_DEFAULTS[eventType].message[lang];
  const initials = getInitials(event);
  const illustration = resolveIllustration(eventType, event.illustrationType);
  const [countdown, setCountdown] = useState<string | null>(null);

  const playerRef = useRef<AmbientAudioPlayer | null>(null);
  const [internalMusicPlaying, setInternalMusicPlaying] = useState(false);
  const [musicStatusHint, setMusicStatusHint] = useState<string | null>(null);
  const musicPlaying =
    controlledMusicPlaying !== undefined
      ? controlledMusicPlaying
      : internalMusicPlaying;

  useEffect(() => {
    setCountdown(getCountdownLabel(event.eventDate));
  }, [event.eventDate]);

  useEffect(() => {
    return () => {
      playerRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!musicStatusHint) return;
    const timer = window.setTimeout(() => setMusicStatusHint(null), 4000);
    return () => window.clearTimeout(timer);
  }, [musicStatusHint]);

  async function toggleMusic() {
    if (onToggleMusic) {
      onToggleMusic();
      return;
    }
    const mood = event.musicMood ?? "NONE";
    if (mood === "NONE") return;
    if (!playerRef.current) {
      playerRef.current = new AmbientAudioPlayer();
    }
    if (internalMusicPlaying) {
      playerRef.current.stop();
      setInternalMusicPlaying(false);
      setMusicStatusHint(null);
    } else {
      const started = await playerRef.current.start(mood);
      setInternalMusicPlaying(started);
      setMusicStatusHint(started ? null : "Audio unavailable");
    }
  }

  async function handleOpenEnvelope() {
    if (!musicPlaying && event.musicMood && event.musicMood !== "NONE") {
      if (onToggleMusic) {
        onToggleMusic();
      } else {
        if (!playerRef.current) {
          playerRef.current = new AmbientAudioPlayer();
        }
        const started = await playerRef.current.start(event.musicMood);
        setInternalMusicPlaying(started);
        if (!started) {
          setMusicStatusHint("Tap for sound");
        }
      }
    }
    onOpen?.();
  }

  const displayTitleFontClass =
    fontStyle === "CALLIGRAPHY"
      ? "font-[family-name:var(--font-script)] text-3xl sm:text-5xl"
      : fontStyle === "ROYAL_SERIF"
      ? "font-[family-name:var(--font-serif-editorial)] text-2xl sm:text-4xl font-bold tracking-wide"
      : "font-sans text-2xl sm:text-3xl font-extrabold tracking-tight";

  const langFontClass =
    lang === "si"
      ? "font-[family-name:var(--font-sinhala)]"
      : lang === "ta"
      ? "font-[family-name:var(--font-tamil)]"
      : fontStyle === "MODERN_CHIC"
      ? "font-sans"
      : "font-[family-name:var(--font-serif-editorial)]";

  const formattedDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
      })
    : "Date TBD";

  const isRoyalBurgundy = event.templateId === "royal-burgundy-kandyan";
  const isRoyalBurgundyCurtain = !isOpened && !printMode && isRoyalBurgundy;
  const templateAssets = getTemplateById(event.templateId)?.assets;
  const isDarkOrnateGetTogether =
    theme.isDark &&
    eventType === "GET_TOGETHER" &&
    (Boolean(templateAssets?.frame) || frameStyle === "ROYAL_FILIGREE");
  const photoUrl = event.coverPhotoUrl?.trim() || event.coverImage?.trim() || "";

  if (isRoyalBurgundy) {
    if (isRoyalBurgundyCurtain && fullScreenCurtain) {
      return (
        <VelvetCurtainReveal
          brideName={event.brideName}
          groomName={event.groomName}
          eventDate={event.eventDate}
          lang={lang}
          isOpen={isOpened}
          onOpen={handleOpenEnvelope}
          isWatermarked={isWatermarked}
          className="!fixed inset-0 z-50 !min-h-[100dvh] h-[100dvh] w-full"
        />
      );
    }

    if (isRoyalBurgundyCurtain) {
      return (
        <div
          className={`relative w-full mx-auto rounded-3xl shadow-2xl overflow-hidden max-w-[380px] sm:max-w-2xl ${
            isWatermarked ? "select-none" : ""
          }`}
          style={{
            background: "#1B0309",
            border: "1.5px solid #B88E4A",
          }}
        >
          <VelvetCurtainReveal
            brideName={event.brideName}
            groomName={event.groomName}
            eventDate={event.eventDate}
            lang={lang}
            isOpen={isOpened}
            onOpen={handleOpenEnvelope}
            isWatermarked={isWatermarked}
          />
        </div>
      );
    }

    return (
      <RoyalBurgundyCard
        event={event}
        guestName={guestName}
        isPersonalized={isPersonalized}
        lang={lang}
        watermarked={isWatermarked}
        printMode={printMode}
      />
    );
  }

  return (
    <div
      className={`relative w-full mx-auto rounded-2xl overflow-hidden transition-all duration-500 ${
        printMode ? "max-w-[540px] rounded-none shadow-none" : "max-w-[380px] sm:max-w-2xl"
      } ${isWatermarked ? "select-none" : ""}`}
      style={{
        background: theme.cardBg,
        color: theme.textPrimary,
        border: `1px solid ${theme.innerBorder}88`,
        boxShadow: printMode
          ? "none"
          : theme.isDark
          ? "0 24px 60px rgba(0,0,0,0.55), inset 0 0 64px rgba(0,0,0,0.42)"
          : "0 24px 60px rgba(15,23,42,0.22), inset 0 0 48px rgba(58,43,38,0.07)",
      }}
    >
      {/* Print Lock for Free Preview */}
      {isWatermarked && (
        <div className="hidden print:flex flex-col items-center justify-center p-12 text-center bg-white text-slate-900">
          <p className="text-base font-bold uppercase tracking-wider">
            EventFlow Free Preview
          </p>
          <p className="text-sm text-slate-600 mt-2">
            Hard-copy printing is disabled until this invitation is unlocked.
          </p>
        </div>
      )}

      {/* Template Background Image + Contrast Scrim */}
      {templateAssets?.bgImage && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={templateAssets.bgImage}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: theme.isDark
                ? "radial-gradient(ellipse at center, rgba(9, 13, 22, 0.30) 0%, rgba(9, 13, 22, 0.68) 100%)"
                : "rgba(255, 255, 255, 0.45)",
            }}
          />
        </>
      )}

      {/* Subtle 3% Cotton-Paper Grain & Soft Depth */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage: theme.isDark
            ? "radial-gradient(rgba(255,255,255,0.6) 0.6px, transparent 0.6px)"
            : "radial-gradient(rgba(43,32,26,0.65) 0.6px, transparent 0.6px)",
          backgroundSize: "14px 14px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.24) 0%, transparent 72%)",
        }}
      />

      {/* Debossed Double Hairline Inner Frame */}
      <div
        className={`${
          isWatermarked ? "mx-2.5 mt-2.5 mb-2 sm:mx-4 sm:mt-4 sm:mb-2.5" : "m-2.5 sm:m-4"
        } rounded-xl relative z-10 overflow-hidden ${
          templateAssets?.frame ||
          templateAssets?.topLeft ||
          templateAssets?.bottomRight
            ? "px-6 pt-10 pb-8 sm:px-14 sm:py-12"
            : "px-5 pt-9 pb-8 sm:p-8 md:p-10"
        } ${isWatermarked ? "print:hidden" : ""}`}
        style={{
          border: `1px solid ${theme.innerBorder}66`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,${
            theme.isDark ? "0.06" : "0.45"
          }), inset 0 0 0 5px transparent, inset 0 0 0 6px ${theme.innerBorder}26`,
        }}
      >
        {templateAssets?.frame && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={templateAssets.frame}
            alt=""
            aria-hidden="true"
            className={`absolute inset-2 w-[calc(100%-1rem)] h-[calc(100%-1rem)] object-contain pointer-events-none select-none z-0 ${
              theme.isDark ? "opacity-35" : "opacity-40"
            }`}
          />
        )}
        {templateAssets?.topLeft ? (
          <>
            <div className="absolute top-0 left-0 w-[72px] sm:w-28 pointer-events-none select-none z-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={templateAssets.topLeft}
                alt=""
                aria-hidden="true"
                className={`w-full h-auto object-contain ${
                  theme.isDark
                    ? "opacity-80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
                    : "opacity-85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
                }`}
                style={{
                  maskImage:
                    "radial-gradient(ellipse at center, black 55%, transparent 98%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse at center, black 55%, transparent 98%)",
                }}
              />
            </div>
            <div className="absolute top-0 right-0 w-[72px] sm:w-28 pointer-events-none select-none z-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={templateAssets.topLeft}
                alt=""
                aria-hidden="true"
                className={`w-full h-auto object-contain scale-x-[-1] ${
                  theme.isDark
                    ? "opacity-80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
                    : "opacity-85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
                }`}
                style={{
                  maskImage:
                    "radial-gradient(ellipse at center, black 55%, transparent 98%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse at center, black 55%, transparent 98%)",
                }}
              />
            </div>
          </>
        ) : (
          <CornerArtwork frameStyle={frameStyle} accentColor={theme.innerBorder} position="tl" />
        )}
        {!templateAssets?.topLeft && !templateAssets?.bottomRight && (
          <>
            <CornerArtwork frameStyle={frameStyle} accentColor={theme.innerBorder} position="tr" />
            <CornerArtwork frameStyle={frameStyle} accentColor={theme.innerBorder} position="bl" />
          </>
        )}
        {templateAssets?.bottomRight ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={templateAssets.bottomRight}
            alt=""
            aria-hidden="true"
            className={`absolute bottom-0 right-0 w-[72px] sm:w-28 h-auto object-contain pointer-events-none select-none z-0 ${
              theme.isDark
                ? "opacity-80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
                : "opacity-85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
            }`}
            style={{
              maskImage:
                "radial-gradient(ellipse at center, black 55%, transparent 98%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at center, black 55%, transparent 98%)",
            }}
          />
        ) : (
          <CornerArtwork frameStyle={frameStyle} accentColor={theme.innerBorder} position="br" />
        )}

        {/* Honest Ambient Sound Toggle */}
        {!printMode && !hideMusicToggle && event.musicMood && event.musicMood !== "NONE" && (
          <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5 print:hidden">
            {musicStatusHint && (
              <span
                className="px-2 py-1 rounded-full text-[10px] font-medium backdrop-blur-md shadow-sm"
                style={{
                  backgroundColor: theme.isDark
                    ? "rgba(9, 13, 22, 0.78)"
                    : "rgba(255, 255, 255, 0.88)",
                  color: theme.textSecondary,
                  border: `1px solid ${theme.innerBorder}44`,
                }}
              >
                {musicStatusHint}
              </span>
            )}
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicPlaying ? t.musicMute : t.musicUnmute}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium backdrop-blur-md transition-all cursor-pointer shadow-sm"
              style={{
                backgroundColor: theme.isDark
                  ? "rgba(9, 13, 22, 0.68)"
                  : "rgba(255, 255, 255, 0.78)",
                color: theme.textSecondary,
                border: `1px solid ${theme.innerBorder}55`,
              }}
            >
              {musicPlaying ? (
                <Volume2 className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>{musicPlaying ? t.musicMute : t.musicUnmute}</span>
            </button>
          </div>
        )}

        {!isOpened ? (
          /* ─── SEALED ENVELOPE COVER ─── */
          <div
            className={`relative z-10 text-center space-y-6 ${
              templateAssets?.frame || templateAssets?.topLeft
                ? "pt-10 pb-8 sm:pt-14 sm:pb-12 px-2 sm:px-6"
                : "py-8 sm:py-12"
            }`}
          >
            <div className="space-y-1.5">
              <p
                className="font-[family-name:var(--font-serif-editorial)] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em]"
                style={{ color: theme.textSecondary }}
              >
                {t.anInvitationFor}
              </p>
              {guestName && (
                <p
                  className="font-[family-name:var(--font-serif-editorial)] text-sm sm:text-base font-semibold tracking-wide"
                  style={{ color: theme.textPrimary }}
                >
                  {guestName}
                </p>
              )}
              <div className="flex items-center justify-center gap-2 pt-1">
                <span
                  className="h-px w-8"
                  style={{ backgroundColor: `${theme.innerBorder}55` }}
                />
                <span
                  className="font-[family-name:var(--font-serif-editorial)] text-[10px] uppercase tracking-[0.26em] font-medium"
                  style={{ color: theme.textSecondary }}
                >
                  {categoryHeader}
                </span>
                <span
                  className="h-px w-8"
                  style={{ backgroundColor: `${theme.innerBorder}55` }}
                />
              </div>
            </div>

            {eventType === "WEDDING" ? (
              <h1
                className={`leading-tight ${displayTitleFontClass}`}
                style={{ color: theme.textPrimary }}
              >
                {event.brideName || "Bride"}{" "}
                <span style={{ color: theme.accentColor }}>&amp;</span>{" "}
                {event.groomName || "Groom"}
              </h1>
            ) : (
              <div className={isDarkOrnateGetTogether ? "space-y-2 px-5" : "space-y-2"}>
                <h1
                  className={`leading-tight ${displayTitleFontClass}`}
                  style={{ color: theme.textPrimary }}
                >
                  {event.title}
                </h1>
                {formatHostLine(event.hostName) && (
                  <p
                    className="text-sm italic"
                    style={{ color: theme.textSecondary }}
                  >
                    {formatHostLine(event.hostName)}
                  </p>
                )}
              </div>
            )}

            <p
              className="text-sm font-medium tracking-wide"
              style={{ color: theme.textSecondary }}
            >
              {formattedDate}
            </p>

            {/* Dynamic Embossed Metallic Wax Seal */}
            <div className="pt-4 pb-2 flex flex-col items-center gap-4">
              <WaxSeal
                initials={initials}
                eventType={eventType}
                sealBg={theme.sealBg}
                sealBorder={theme.sealBorder}
                accentColor={theme.accentColor}
                isDark={theme.isDark}
                onClick={handleOpenEnvelope}
                ariaLabel={t.tapToOpen}
              />

              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-md transition-all hover:opacity-90 cursor-pointer animate-pulse"
                style={{
                  backgroundColor: theme.themeColor,
                  color: "#ffffff",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t.tapToOpen}
              </button>
            </div>
          </div>
        ) : (
          /* ─── OPENED LUXURY CARD ─── */
          <div className="relative z-10 pt-4 pb-8 sm:pt-5 sm:pb-10 text-center space-y-6">
            <div className="relative space-y-6">
              {isDarkOrnateGetTogether && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-6 -top-3 -bottom-3 rounded-2xl"
                  style={{
                    background:
                      "radial-gradient(ellipse at 50% 50%, rgba(9, 13, 22, 0.72) 0%, rgba(9, 13, 22, 0.45) 55%, rgba(9, 13, 22, 0) 100%), linear-gradient(180deg, rgba(9, 13, 22, 0.55) 0%, rgba(9, 13, 22, 0.25) 70%, rgba(9, 13, 22, 0) 100%)",
                  }}
                />
              )}
              <div className="relative z-10 flex items-center justify-center gap-2.5">
                <span
                  className="h-px w-8"
                  style={{ backgroundColor: `${theme.innerBorder}55` }}
                />
                <p
                  className="font-[family-name:var(--font-serif-editorial)] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em]"
                  style={{ color: theme.textSecondary }}
                >
                  {categoryHeader}
                </p>
                <span
                  className="h-px w-8"
                  style={{ backgroundColor: `${theme.innerBorder}55` }}
                />
              </div>

              {guestName && (
                <p
                  className="relative z-10 font-[family-name:var(--font-serif-editorial)] text-sm italic"
                  style={{ color: theme.textSecondary }}
                >
                  {t.dearGuest}{" "}
                  <strong
                    className="not-italic font-semibold"
                    style={{ color: theme.textPrimary }}
                  >
                    {guestName}
                  </strong>
                  ,
                </p>
              )}
            </div>

            {/* Centerpiece: Uploaded Photo, Template Centerpiece, or Vector Artwork */}
            {photoUrl ? (
              <div
                className="w-44 h-52 sm:w-48 sm:h-56 mx-auto rounded-t-full rounded-b-lg p-2 sm:p-2.5"
                style={{
                  border: `1px solid ${theme.innerBorder}aa`,
                  backgroundColor: theme.isDark
                    ? "rgba(255, 250, 240, 0.06)"
                    : "#FAF5EB",
                  boxShadow: theme.isDark
                    ? "0 14px 32px rgba(0,0,0,0.48), inset 0 1px 4px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.06)"
                    : "0 10px 24px rgba(0,0,0,0.11), inset 0 1px 4px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.8)",
                }}
              >
                <div
                  className="w-full h-full rounded-t-full rounded-b-[4px] overflow-hidden flex items-center justify-center relative"
                  style={{
                    border: `1px solid ${theme.innerBorder}77`,
                    boxShadow: "inset 0 2px 6px rgba(0,0,0,0.12)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoUrl}
                    alt={event.title}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>
            ) : templateAssets?.centerpiece ? (
              <div
                className="w-44 h-52 sm:w-48 sm:h-56 mx-auto rounded-t-full rounded-b-lg p-2 sm:p-2.5"
                style={{
                  border: `1px solid ${theme.innerBorder}aa`,
                  backgroundColor: theme.isDark
                    ? "rgba(255, 250, 240, 0.06)"
                    : "#FAF5EB",
                  boxShadow: theme.isDark
                    ? "0 14px 32px rgba(0,0,0,0.48), inset 0 1px 4px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.06)"
                    : "0 10px 24px rgba(0,0,0,0.11), inset 0 1px 4px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.8)",
                }}
              >
                <div
                  className="w-full h-full rounded-t-full rounded-b-[4px] overflow-hidden flex items-center justify-center relative"
                  style={{
                    border: `1px solid ${theme.innerBorder}77`,
                    boxShadow: "inset 0 2px 6px rgba(0,0,0,0.12)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={templateAssets.centerpiece}
                    alt={event.title || "Event centerpiece"}
                    className={`w-full h-full object-contain p-3 ${
                      theme.isDark ? "" : "mix-blend-multiply"
                    }`}
                  />
                </div>
              </div>
            ) : illustration !== "NONE" ? (
              <div
                className="w-44 h-52 sm:w-48 sm:h-56 mx-auto rounded-t-full rounded-b-lg p-2 sm:p-2.5"
                style={{
                  border: `1px solid ${theme.innerBorder}aa`,
                  backgroundColor: theme.isDark
                    ? "rgba(255, 250, 240, 0.06)"
                    : "#FAF5EB",
                  boxShadow: theme.isDark
                    ? "0 14px 32px rgba(0,0,0,0.48), inset 0 1px 4px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.06)"
                    : "0 10px 24px rgba(0,0,0,0.11), inset 0 1px 4px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.8)",
                }}
              >
                <div
                  className="w-full h-full rounded-t-full rounded-b-[4px] overflow-hidden flex items-center justify-center relative"
                  style={{
                    border: `1px solid ${theme.innerBorder}77`,
                    boxShadow: "inset 0 2px 6px rgba(0,0,0,0.12)",
                  }}
                >
                  <LuxuryVectorIllustration
                    type={
                      illustration as Exclude<
                        IllustrationType,
                        "AUTO" | "NONE"
                      >
                    }
                    accentColor={theme.innerBorder}
                    secondaryColor={theme.themeColor}
                    initials={initials}
                  />
                </div>
              </div>
            ) : null}

            {/* Names / Title */}
            {eventType === "WEDDING" ? (
              <h1
                className={`leading-tight ${displayTitleFontClass}`}
                style={{ color: theme.textPrimary }}
              >
                {event.brideName || "Bride"}{" "}
                <span style={{ color: theme.accentColor }}>&amp;</span>{" "}
                {event.groomName || "Groom"}
              </h1>
            ) : (
              <div className={isDarkOrnateGetTogether ? "space-y-1 px-5" : "space-y-1"}>
                <h1
                  className={`leading-tight ${displayTitleFontClass}`}
                  style={{ color: theme.textPrimary }}
                >
                  {event.title}
                </h1>
                {formatHostLine(event.hostName) && (
                  <p
                    className="text-sm italic"
                    style={{ color: theme.textSecondary }}
                  >
                    {formatHostLine(event.hostName)}
                  </p>
                )}
              </div>
            )}

            {/* Ornamental Divider & Optional Trilingual Invitation Message */}
            {message && (
              <>
                <div className="flex items-center justify-center gap-3 py-1">
                  <span
                    className="h-px w-12"
                    style={{ backgroundColor: `${theme.innerBorder}66` }}
                  />
                  <span
                    className="w-1.5 h-1.5 rotate-45"
                    style={{ backgroundColor: theme.innerBorder }}
                  />
                  <span
                    className="h-px w-12"
                    style={{ backgroundColor: `${theme.innerBorder}66` }}
                  />
                </div>

                <p
                  className={`max-w-lg mx-auto text-base sm:text-lg leading-relaxed ${langFontClass}`}
                  style={{ color: theme.textSecondary }}
                >
                  {message}
                </p>
              </>
            )}

            {/* Quiet Editorial Countdown & Dress Code */}
            {(countdown || event.dressCode) && (
              <div className="pt-1 flex justify-center">
                <div
                  className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-3.5 py-1.5 rounded-full backdrop-blur-[2px]"
                  style={{
                    backgroundColor: theme.isDark
                      ? "rgba(9, 13, 22, 0.42)"
                      : "rgba(255, 255, 255, 0.74)",
                    border: `1px solid ${theme.innerBorder}33`,
                  }}
                >
                  {event.dressCode && (
                    <span
                      className="inline-flex items-center gap-1.5 font-[family-name:var(--font-serif-editorial)] text-[11px] uppercase tracking-[0.18em]"
                      style={{ color: theme.textSecondary }}
                    >
                      <Shirt className="w-3 h-3" style={{ color: theme.accentColor }} />
                      Dress Code: {event.dressCode}
                    </span>
                  )}
                  {countdown && !printMode && (
                    <span
                      className="inline-flex items-center gap-1.5 font-[family-name:var(--font-serif-editorial)] text-xs italic print:hidden"
                      style={{ color: theme.textSecondary }}
                    >
                      <Hourglass className="w-3 h-3" style={{ color: theme.accentColor }} />
                      {countdown}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Date, Time & Venue Details */}
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 mt-4 mb-2 text-[11px] sm:text-xs"
              style={{ borderTop: `1px solid ${theme.innerBorder}55` }}
            >
              <div className="flex flex-col items-center gap-1 min-w-0">
                <Calendar
                  className="w-4 h-4"
                  style={{ color: theme.accentColor }}
                />
                <span
                  className="text-[11px] uppercase tracking-wider"
                  style={{ color: theme.textSecondary }}
                >
                  {t.dateLabel}
                </span>
                <span className="font-semibold whitespace-nowrap">{formattedDate}</span>
              </div>

              <div className="flex flex-col items-center gap-1 min-w-0">
                <Clock
                  className="w-4 h-4"
                  style={{ color: theme.accentColor }}
                />
                <span
                  className="text-[11px] uppercase tracking-wider"
                  style={{ color: theme.textSecondary }}
                >
                  {t.timeLabel}
                </span>
                <span className="font-semibold whitespace-nowrap">{event.eventTime}</span>
              </div>

              <div className="flex flex-col items-center gap-1 min-w-0">
                <MapPin
                  className="w-4 h-4"
                  style={{ color: theme.accentColor }}
                />
                <span
                  className="text-[11px] uppercase tracking-wider"
                  style={{ color: theme.textSecondary }}
                >
                  {t.venueLabel}
                </span>
                <span className="font-semibold whitespace-nowrap">{event.venueName}</span>
                {event.venueMapUrl && !printMode && (
                  <a
                    href={event.venueMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs underline print:hidden"
                    style={{ color: theme.themeColor }}
                  >
                    {t.viewMap}
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Editorial Proof Mark (outside inner gold frame) */}
      {isWatermarked && (
        <div
          aria-hidden="true"
          className="relative z-10 pb-2.5 sm:pb-3 px-4 pointer-events-none flex items-center justify-center text-center print:hidden"
        >
          <span
            className="font-[family-name:var(--font-serif-editorial)] text-[9px] font-semibold tracking-[0.26em] uppercase opacity-55 leading-none"
            style={{
              color: theme.isDark ? "#e2e8f0" : "#334155",
            }}
          >
            Editorial Proof • EventFlow Studio
          </span>
        </div>
      )}
    </div>
  );
}
