"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Volume2,
  VolumeX,
  Sparkles,
} from "lucide-react";
import type {
  EventCategory,
  IllustrationType,
  MusicMood,
  SupportedLanguage,
  ThemePreset,
} from "@/models/WeddingEvent";
import { resolveThemeConfig } from "@/lib/themes";
import { CATEGORY_DEFAULTS, TRANSLATIONS } from "@/lib/i18n";
import { AmbientAudioPlayer } from "@/lib/ambientAudio";

export interface DesignerCardEvent {
  eventType?: EventCategory;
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
  illustrationType?: IllustrationType;
  musicMood?: MusicMood;
  themePreset?: ThemePreset | string;
  customMessage: { en: string; si: string; ta: string };
}

interface DesignerInvitationCardProps {
  event: DesignerCardEvent;
  guestName?: string;
  lang: SupportedLanguage;
  isOpened: boolean;
  onOpen?: () => void;
  printMode?: boolean;
}

function getInitials(event: DesignerCardEvent): string {
  if ((event.eventType ?? "WEDDING") === "WEDDING") {
    const b = (event.brideName || "B").trim().charAt(0).toUpperCase();
    const g = (event.groomName || "G").trim().charAt(0).toUpperCase();
    return `${b} & ${g}`;
  }
  const src = (event.hostName || event.title || "EF").trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0).toUpperCase()} & ${parts[1].charAt(0).toUpperCase()}`;
  }
  return src.slice(0, 2).toUpperCase();
}

function resolveIllustration(
  eventType: EventCategory,
  illustrationType?: IllustrationType
): Exclude<IllustrationType, "AUTO"> {
  if (illustrationType && illustrationType !== "AUTO") {
    return illustrationType;
  }
  if (eventType === "PARTY") return "CHAMPAGNE_TOAST";
  if (eventType === "GET_TOGETHER") return "REUNION_CREST";
  return "FLORAL_RINGS";
}

function LuxuryVectorIllustration({
  type,
  accentColor,
}: {
  type: Exclude<IllustrationType, "AUTO" | "NONE">;
  accentColor: string;
}) {
  if (type === "KANDYAN_COUPLE") {
    return (
      <svg
        viewBox="0 0 160 160"
        className="w-28 h-28 mx-auto"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="80"
          cy="80"
          r="64"
          stroke={accentColor}
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <path
          d="M80 28 C92 44, 108 56, 80 76 C52 56, 68 44, 80 28 Z"
          stroke={accentColor}
          strokeWidth="2"
          fill={`${accentColor}22`}
        />
        <circle cx="62" cy="86" r="10" stroke={accentColor} strokeWidth="2" />
        <circle cx="98" cy="86" r="10" stroke={accentColor} strokeWidth="2" />
        <path
          d="M44 128 C46 108, 76 108, 78 128 M82 128 C84 108, 114 108, 116 128"
          stroke={accentColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (type === "CHAMPAGNE_TOAST") {
    return (
      <svg
        viewBox="0 0 160 160"
        className="w-28 h-28 mx-auto"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M52 44 L68 44 L64 82 C63 90 57 90 56 82 Z"
          stroke={accentColor}
          strokeWidth="2"
          fill={`${accentColor}20`}
          transform="rotate(-12 60 70)"
        />
        <path
          d="M92 44 L108 44 L104 82 C103 90 97 90 96 82 Z"
          stroke={accentColor}
          strokeWidth="2"
          fill={`${accentColor}20`}
          transform="rotate(12 100 70)"
        />
        <path
          d="M56 88 L52 122 M42 122 L62 122 M104 88 L108 122 M98 122 L118 122"
          stroke={accentColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="80" cy="30" r="3" fill={accentColor} />
        <circle cx="68" cy="24" r="2" fill={accentColor} />
        <circle cx="92" cy="24" r="2" fill={accentColor} />
      </svg>
    );
  }
  if (type === "REUNION_CREST") {
    return (
      <svg
        viewBox="0 0 160 160"
        className="w-28 h-28 mx-auto"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M44 46 H116 V92 C116 116 80 132 80 132 C80 132 44 116 44 92 Z"
          stroke={accentColor}
          strokeWidth="2"
          fill={`${accentColor}18`}
        />
        <circle
          cx="80"
          cy="82"
          r="20"
          stroke={accentColor}
          strokeWidth="1.5"
        />
        <path
          d="M80 68 L84 78 H95 L86 84 L89 94 L80 88 L71 94 L74 84 L65 78 H76 Z"
          fill={accentColor}
        />
      </svg>
    );
  }
  // Default: FLORAL_RINGS
  return (
    <svg
      viewBox="0 0 160 160"
      className="w-28 h-28 mx-auto"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="66"
        cy="84"
        r="26"
        stroke={accentColor}
        strokeWidth="2.5"
      />
      <circle
        cx="94"
        cy="84"
        r="26"
        stroke={accentColor}
        strokeWidth="2.5"
      />
      <path
        d="M80 34 C86 42, 92 42, 98 36 C94 46, 86 50, 80 54 C74 50, 66 46, 62 36 C68 42, 74 42, 80 34 Z"
        fill={accentColor}
      />
    </svg>
  );
}

export default function DesignerInvitationCard({
  event,
  guestName = "Valued Guest",
  lang,
  isOpened,
  onOpen,
  printMode = false,
}: DesignerInvitationCardProps) {
  const eventType: EventCategory = event.eventType ?? "WEDDING";
  const theme = resolveThemeConfig(event.themePreset);
  const t = TRANSLATIONS[lang];
  const categoryHeader = CATEGORY_DEFAULTS[eventType].header[lang];
  const fallbackMsg = CATEGORY_DEFAULTS[eventType].message[lang];
  const message = event.customMessage?.[lang]?.trim() || fallbackMsg;
  const initials = getInitials(event);
  const illustration = resolveIllustration(eventType, event.illustrationType);

  const playerRef = useRef<AmbientAudioPlayer | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);

  useEffect(() => {
    return () => {
      playerRef.current?.stop();
    };
  }, []);

  function toggleMusic() {
    const mood = event.musicMood ?? "NONE";
    if (mood === "NONE") return;
    if (!playerRef.current) {
      playerRef.current = new AmbientAudioPlayer();
    }
    if (musicPlaying) {
      playerRef.current.stop();
      setMusicPlaying(false);
    } else {
      playerRef.current.start(mood);
      setMusicPlaying(true);
    }
  }

  function handleOpenEnvelope() {
    if (
      !musicPlaying &&
      event.musicMood &&
      event.musicMood !== "NONE"
    ) {
      if (!playerRef.current) {
        playerRef.current = new AmbientAudioPlayer();
      }
      playerRef.current.start(event.musicMood);
      setMusicPlaying(true);
    }
    onOpen?.();
  }

  const langFontClass =
    lang === "si"
      ? "font-[family-name:var(--font-sinhala)]"
      : lang === "ta"
      ? "font-[family-name:var(--font-tamil)]"
      : "font-[family-name:var(--font-serif-editorial)]";

  const formattedDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Date TBD";

  return (
    <div
      className={`relative w-full mx-auto rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ${
        printMode ? "max-w-[540px] rounded-none shadow-none" : "max-w-2xl"
      }`}
      style={{
        background: theme.cardBg,
        color: theme.textPrimary,
        border: `2px solid ${theme.innerBorder}`,
      }}
    >
      {/* Ornate Inner Filigree Frame */}
      <div
        className="m-3 sm:m-4 rounded-2xl p-6 sm:p-10 relative"
        style={{
          border: `1.5px solid ${theme.innerBorder}88`,
          boxShadow: `inset 0 0 0 1px ${theme.innerBorder}33`,
        }}
      >
        {/* Corner Decorative Flourishes */}
        <span
          className="absolute top-2.5 left-2.5 w-5 h-5 border-t-2 border-l-2 rounded-tl-md"
          style={{ borderColor: theme.innerBorder }}
        />
        <span
          className="absolute top-2.5 right-2.5 w-5 h-5 border-t-2 border-r-2 rounded-tr-md"
          style={{ borderColor: theme.innerBorder }}
        />
        <span
          className="absolute bottom-2.5 left-2.5 w-5 h-5 border-b-2 border-l-2 rounded-bl-md"
          style={{ borderColor: theme.innerBorder }}
        />
        <span
          className="absolute bottom-2.5 right-2.5 w-5 h-5 border-b-2 border-r-2 rounded-br-md"
          style={{ borderColor: theme.innerBorder }}
        />

        {/* Floating Ambient Music Toggle */}
        {!printMode && event.musicMood && event.musicMood !== "NONE" && (
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={musicPlaying ? t.musicMute : t.musicUnmute}
            className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md transition-all cursor-pointer print:hidden"
            style={{
              backgroundColor: theme.ribbonBg,
              color: theme.ribbonText,
              border: `1px solid ${theme.innerBorder}66`,
            }}
          >
            {musicPlaying ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {musicPlaying ? t.musicMute : t.musicUnmute}
            </span>
          </button>
        )}

        {!isOpened ? (
          /* ─── SEALED ENVELOPE COVER ─── */
          <div className="py-8 sm:py-12 text-center space-y-6">
            <div
              className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.2em]"
              style={{
                backgroundColor: theme.ribbonBg,
                color: theme.ribbonText,
                border: `1px solid ${theme.innerBorder}55`,
              }}
            >
              {t.anInvitationFor} • {guestName}
            </div>

            <p
              className="text-xs uppercase tracking-[0.25em] font-semibold"
              style={{ color: theme.textSecondary }}
            >
              {categoryHeader}
            </p>

            {eventType === "WEDDING" ? (
              <h1
                className="text-5xl sm:text-6xl leading-tight font-[family-name:var(--font-script)]"
                style={{ color: theme.textPrimary }}
              >
                {event.brideName || "Bride"}{" "}
                <span style={{ color: theme.accentColor }}>&amp;</span>{" "}
                {event.groomName || "Groom"}
              </h1>
            ) : (
              <div className="space-y-2">
                <h1
                  className="text-4xl sm:text-5xl font-bold font-[family-name:var(--font-serif-editorial)]"
                  style={{ color: theme.textPrimary }}
                >
                  {event.title}
                </h1>
                {event.hostName && (
                  <p
                    className="text-sm italic"
                    style={{ color: theme.textSecondary }}
                  >
                    Hosted by {event.hostName}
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

            {/* 3D Monogram Wax Seal */}
            <div className="pt-4 pb-2 flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="group relative w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-transform duration-300 hover:scale-105 cursor-pointer"
                style={{
                  background: theme.sealBg,
                  border: `3px solid ${theme.sealBorder}`,
                  boxShadow:
                    "0 12px 28px rgba(0,0,0,0.35), inset 0 2px 6px rgba(255,255,255,0.28)",
                }}
              >
                <span
                  className="text-xl font-bold tracking-wider font-[family-name:var(--font-serif-editorial)]"
                  style={{ color: theme.sealBorder }}
                >
                  {initials}
                </span>
              </button>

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
          <div className="py-4 text-center space-y-6">
            <div
              className="inline-block px-4 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{
                backgroundColor: theme.ribbonBg,
                color: theme.ribbonText,
                border: `1px solid ${theme.innerBorder}55`,
              }}
            >
              {categoryHeader}
            </div>

            {guestName && (
              <p className="text-sm" style={{ color: theme.textSecondary }}>
                {t.dearGuest}{" "}
                <strong style={{ color: theme.textPrimary }}>
                  {guestName}
                </strong>
                ,
              </p>
            )}

            {/* Center Arched Gold Frame (Photo or Vector Illustration) */}
            {(event.coverImage || illustration !== "NONE") && (
              <div
                className="w-44 h-52 mx-auto rounded-t-full rounded-b-xl overflow-hidden flex items-center justify-center p-2 shadow-inner"
                style={{
                  border: `2px solid ${theme.innerBorder}`,
                  backgroundColor: theme.isDark
                    ? "rgba(255,255,255,0.04)"
                    : "rgba(255,255,255,0.55)",
                }}
              >
                {event.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={event.coverImage}
                    alt={event.title}
                    className="w-full h-full object-cover rounded-t-full rounded-b-lg"
                  />
                ) : (
                  <LuxuryVectorIllustration
                    type={illustration as Exclude<IllustrationType, "AUTO" | "NONE">}
                    accentColor={theme.innerBorder}
                  />
                )}
              </div>
            )}

            {/* Names / Title */}
            {eventType === "WEDDING" ? (
              <h1
                className="text-5xl sm:text-6xl leading-tight font-[family-name:var(--font-script)]"
                style={{ color: theme.textPrimary }}
              >
                {event.brideName || "Bride"}{" "}
                <span style={{ color: theme.accentColor }}>&amp;</span>{" "}
                {event.groomName || "Groom"}
              </h1>
            ) : (
              <div className="space-y-1">
                <h1
                  className="text-3xl sm:text-5xl font-bold font-[family-name:var(--font-serif-editorial)]"
                  style={{ color: theme.textPrimary }}
                >
                  {event.title}
                </h1>
                {event.hostName && (
                  <p
                    className="text-sm italic"
                    style={{ color: theme.textSecondary }}
                  >
                    Hosted by {event.hostName}
                  </p>
                )}
              </div>
            )}

            {/* Trilingual Invitation Message */}
            <p
              className={`max-w-lg mx-auto text-base sm:text-lg leading-relaxed ${langFontClass}`}
              style={{ color: theme.textSecondary }}
            >
              {message}
            </p>

            {/* Date, Time & Venue Details */}
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 mt-6 text-sm"
              style={{ borderTop: `1px solid ${theme.innerBorder}55` }}
            >
              <div className="flex flex-col items-center gap-1">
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
                <span className="font-semibold">{formattedDate}</span>
              </div>

              <div className="flex flex-col items-center gap-1">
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
                <span className="font-semibold">{event.eventTime}</span>
              </div>

              <div className="flex flex-col items-center gap-1">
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
                <span className="font-semibold">{event.venueName}</span>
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
    </div>
  );
}
