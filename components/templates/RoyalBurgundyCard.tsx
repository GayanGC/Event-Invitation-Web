"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import type { SupportedLanguage } from "@/models/WeddingEvent";
import { CATEGORY_DEFAULTS, TRANSLATIONS } from "@/lib/i18n";

export interface RoyalBurgundyCardEvent {
  title: string;
  brideName: string;
  groomName: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  venueAddress?: string;
  venueMapUrl?: string;
  coverPhotoUrl?: string;
  coverImage?: string;
  dressCode?: string;
  planTier?: string;
  customMessage?: { en: string; si: string; ta: string };
}

interface RoyalBurgundyCardProps {
  event: RoyalBurgundyCardEvent;
  guestName?: string;
  isPersonalized?: boolean;
  lang: SupportedLanguage;
  watermarked?: boolean;
  printMode?: boolean;
}

const EYEBROW_BY_LANG: Record<SupportedLanguage, string> = {
  en: "TOGETHER WITH THEIR FAMILIES",
  si: "දෙපාර්ශවයේම ආශිර්වාදයෙන්",
  ta: "இருவீட்டாரின் நல்லாசியுடன்",
};

const HEADING_BY_LANG: Record<SupportedLanguage, string> = {
  en: "Wedding Celebration",
  si: "විවාහ මංගල උත්සවය",
  ta: "திருமண விழா",
};

const CORDIAL_BY_LANG: Record<SupportedLanguage, string> = {
  en: "Cordially inviting",
  si: "ගෞරවයෙන් ආරාධනා කරන්නේ",
  ta: "அன்புடன் அழைப்பது",
};

function getCountdownLine(dateStr: string): string | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const diffDays = Math.ceil(
    (target.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0)) / 86400000
  );
  if (diffDays < 0) return null;
  if (diffDays === 0) return "Celebrating today";
  if (diffDays === 1) return "1 day until we celebrate";
  return `${diffDays} days until we celebrate`;
}

export default function RoyalBurgundyCard({
  event,
  guestName,
  isPersonalized = false,
  lang,
  watermarked = false,
  printMode = false,
}: RoyalBurgundyCardProps) {
  const t = TRANSLATIONS[lang];
  const isWatermarked =
    watermarked || (event.planTier ?? "FREE_PREVIEW") === "FREE_PREVIEW";

  const hasExplicitMsg =
    event.customMessage && event.customMessage[lang] !== undefined;
  const bodyCopy = hasExplicitMsg
    ? event.customMessage![lang].trim()
    : CATEGORY_DEFAULTS.WEDDING.message[lang];

  const parsedDate = event.eventDate ? new Date(event.eventDate) : null;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime());
  const weekday = validDate
    ? parsedDate
        .toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })
        .toUpperCase()
    : "SATURDAY";
  const dayNum = validDate ? parsedDate.getUTCDate() : "14";
  const monthUpper = validDate
    ? parsedDate
        .toLocaleDateString("en-US", { month: "long", timeZone: "UTC" })
        .toUpperCase()
    : "DECEMBER";
  const yearNum = validDate ? parsedDate.getUTCFullYear() : "2026";

  const [countdownLine, setCountdownLine] = useState<string | null>(null);
  useEffect(() => {
    setCountdownLine(!printMode ? getCountdownLine(event.eventDate) : null);
  }, [printMode, event.eventDate]);
  const photoUrl = event.coverPhotoUrl?.trim() || event.coverImage?.trim() || "";

  const langBodyFont =
    lang === "si"
      ? "font-[family-name:var(--font-sinhala)]"
      : lang === "ta"
      ? "font-[family-name:var(--font-tamil)]"
      : "font-[family-name:var(--font-serif-editorial)]";

  return (
    <article
      className={`relative w-full mx-auto rounded-[2px] overflow-hidden shadow-[0_24px_60px_rgba(12,2,5,0.55)] ${
        printMode ? "max-w-[540px] shadow-none" : "max-w-[380px] sm:max-w-[560px]"
      } ${isWatermarked ? "select-none" : ""}`}
      style={{
        background: "linear-gradient(180deg, #FBF6EE 0%, #F5ECDF 100%)",
        border: "1px solid #C8A563",
        color: "#3A2B26",
      }}
    >
      {/* Subtle 3% Cotton Paper Grain */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(#3A2B26 0.6px, transparent 0.6px), radial-gradient(#3A2B26 0.6px, #FBF6EE 0.6px)",
          backgroundSize: "14px 14px",
          backgroundPosition: "0 0, 7px 7px",
        }}
      />

      {/* Delicate Inset Hairline Frame */}
      <div
        aria-hidden="true"
        className="absolute inset-2.5 sm:inset-3.5 border border-[#C8A563]/50 pointer-events-none z-10"
      />

      {/* Subtle Gold Mandala Watermarks */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/templates/royal-burgundy/gold-mandala.webp"
        alt=""
        aria-hidden="true"
        className="absolute top-[30%] -right-20 sm:-right-24 w-48 sm:w-64 h-auto opacity-[0.15] mix-blend-multiply pointer-events-none select-none z-0"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/templates/royal-burgundy/gold-mandala.webp"
        alt=""
        aria-hidden="true"
        className="absolute top-[48%] -left-20 sm:-left-24 w-44 sm:w-56 h-auto opacity-[0.12] mix-blend-multiply pointer-events-none select-none z-0"
      />

      {/* Corner Floral Artwork Layers (softly blended into cotton paper) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/templates/royal-burgundy/floral-top-left.webp"
        alt=""
        aria-hidden="true"
        className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 w-[112px] sm:w-[185px] h-auto pointer-events-none select-none z-10 drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
        style={{
          maskImage: "radial-gradient(ellipse at center, black 55%, transparent 98%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 55%, transparent 98%)",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/templates/royal-burgundy/floral-top-left.webp"
        alt=""
        aria-hidden="true"
        className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-[78px] sm:w-[120px] h-auto scale-x-[-1] opacity-75 pointer-events-none select-none z-10 drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
        style={{
          maskImage: "radial-gradient(ellipse at center, black 55%, transparent 98%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 55%, transparent 98%)",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/templates/royal-burgundy/floral-bottom-right.webp"
        alt=""
        aria-hidden="true"
        className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 w-[112px] sm:w-[185px] h-auto pointer-events-none select-none z-10 drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
        style={{
          maskImage: "radial-gradient(ellipse at center, black 55%, transparent 98%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 55%, transparent 98%)",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/templates/royal-burgundy/floral-bottom-right.webp"
        alt=""
        aria-hidden="true"
        className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2 w-[76px] sm:w-[118px] h-auto scale-x-[-1] opacity-60 pointer-events-none select-none z-10 drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
        style={{
          maskImage: "radial-gradient(ellipse at center, black 55%, transparent 98%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 55%, transparent 98%)",
        }}
      />

      {/* Understated Diagonal Preview Watermark */}
      {isWatermarked && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-30 pointer-events-none overflow-hidden flex flex-col justify-around items-center opacity-20 print:hidden"
        >
          {[-1, 0, 1].map((row) => (
            <div
              key={row}
              className="-rotate-24 whitespace-nowrap font-[family-name:var(--font-serif-editorial)] text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#5E0F24] py-4"
            >
              EVENTFLOW PREVIEW • UNLOCK TO SHARE • EVENTFLOW PREVIEW
            </div>
          ))}
        </div>
      )}

      {/* Printed Stationery Content */}
      <div className="relative z-20 px-7 sm:px-12 pt-12 sm:pt-14 pb-12 sm:pb-14 text-center flex flex-col items-center">
        {/* Quiet Tracked Eyebrow */}
        <p className="font-[family-name:var(--font-serif-editorial)] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6C3E3E] px-6 sm:px-0">
          {EYEBROW_BY_LANG[lang]}
        </p>

        {/* Personalized Guest Greeting (only on /invite/[token]) */}
        {isPersonalized && guestName && (
          <div className="mt-3 space-y-0.5">
            <p
              className={`text-xs italic text-[#6C3E3E] ${langBodyFont}`}
            >
              {CORDIAL_BY_LANG[lang]}
            </p>
            <p className="font-[family-name:var(--font-serif-editorial)] text-sm sm:text-base font-semibold tracking-wide text-[#4A121C]">
              {guestName}
            </p>
          </div>
        )}

        {/* Heading Script / Localized Title */}
        <p
          className={`mt-4 leading-snug text-[#6E1423] ${
            lang === "en"
              ? "font-[family-name:var(--font-script)] text-2xl sm:text-3xl"
              : `${langBodyFont} text-base sm:text-lg font-semibold tracking-wide`
          }`}
        >
          {HEADING_BY_LANG[lang]}
        </p>

        {/* Center Couple Visual: Uploaded Portrait or Kandyan Couple Artwork */}
        <div className="my-4 sm:my-5 flex items-center justify-center">
          {photoUrl ? (
            <div className="w-40 h-48 sm:w-48 sm:h-56 rounded-t-full rounded-b-lg p-2 sm:p-2.5 border-[1.5px] border-[#C8A563] bg-[#FAF5EB] shadow-[0_10px_24px_rgba(74,18,28,0.14),inset_0_0_0_1px_rgba(255,255,255,0.75)]">
              <div className="w-full h-full rounded-t-full rounded-b-[4px] overflow-hidden border border-[#C8A563]/70">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl}
                  alt={`${event.brideName} and ${event.groomName}`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src="/assets/templates/royal-burgundy/kandyan-couple.webp"
              alt="Sri Lankan Kandyan Couple"
              className="w-52 sm:w-60 h-auto object-contain drop-shadow-[0_8px_18px_rgba(74,18,28,0.08)]"
            />
          )}
        </div>

        {/* Couple Names in Flowing Script */}
        <h1 className="font-[family-name:var(--font-script)] text-4xl sm:text-5xl text-[#6E1423] leading-[1.15] max-w-full break-words">
          {event.brideName || event.groomName ? (
            <>
              {event.brideName}
              {event.brideName && event.groomName && (
                <>
                  {" "}
                  <span className="text-[#B28A42]">&amp;</span>{" "}
                </>
              )}
              {event.groomName}
            </>
          ) : (
            event.title
          )}
        </h1>

        {/* Optional Natural Human Invitation Wording */}
        {bodyCopy && (
          <p
            className={`mt-3 max-w-sm text-sm sm:text-base leading-relaxed text-[#3A2B26] ${langBodyFont}`}
          >
            {bodyCopy}
          </p>
        )}

        {/* Classic 3-Column Gold-Ruled Date & Time Block */}
        <div className="w-full max-w-xs sm:max-w-sm mt-5 border-y border-[#C8A563]/65 py-2.5 grid grid-cols-3 items-center divide-x divide-[#C8A563]/60">
          <div className="px-2 text-center">
            <span className="font-[family-name:var(--font-serif-editorial)] text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#5C3A33]">
              {weekday}
            </span>
          </div>

          <div className="px-2 text-center flex flex-col items-center justify-center leading-tight">
            <span className="font-[family-name:var(--font-serif-editorial)] text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8A652D] leading-none">
              {monthUpper}
            </span>
            <span className="font-[family-name:var(--font-serif-editorial)] text-2xl sm:text-3xl font-bold text-[#6E1423] leading-none my-0.5">
              {dayNum}
            </span>
            <span className="font-[family-name:var(--font-serif-editorial)] text-[10px] font-medium tracking-[0.18em] text-[#5C3A33] leading-none">
              {yearNum}
            </span>
          </div>

          <div className="px-2 text-center">
            <span className="font-[family-name:var(--font-serif-editorial)] text-[11px] sm:text-xs font-semibold tracking-[0.12em] uppercase text-[#5C3A33]">
              {event.eventTime || "10:30 AM"}
            </span>
          </div>
        </div>

        {/* Venue & Dress Code */}
        <div className="mt-5 space-y-1.5 max-w-xs">
          <div className="inline-flex items-center justify-center gap-1.5 font-[family-name:var(--font-serif-editorial)] text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#4A121C]">
            <MapPin className="w-3.5 h-3.5 text-[#8B2335] shrink-0" />
            <span>AT {event.venueName || "SHANGRI-LA COLOMBO"}</span>
          </div>

          {event.venueAddress && (
            <p className="font-[family-name:var(--font-serif-editorial)] text-xs text-[#6C524B]">
              {event.venueAddress}
            </p>
          )}

          {event.venueMapUrl && !printMode && (
            <div className="pt-0.5 print:hidden">
              <a
                href={event.venueMapUrl}
                target="_blank"
                rel="noreferrer"
                className="font-[family-name:var(--font-serif-editorial)] text-xs underline underline-offset-4 text-[#6E1423] hover:text-[#B28A42]"
              >
                {t.viewMap}
              </a>
            </div>
          )}

          {event.dressCode && (
            <p className="font-[family-name:var(--font-serif-editorial)] text-[11px] uppercase tracking-[0.16em] text-[#6C3E3E] pt-1">
              Dress Code: {event.dressCode}
            </p>
          )}

          {countdownLine && (
            <p className="font-[family-name:var(--font-serif-editorial)] text-xs italic text-[#7B594E] pt-1 print:hidden">
              {countdownLine}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
