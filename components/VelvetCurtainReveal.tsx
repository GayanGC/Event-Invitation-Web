"use client";

import { useState } from "react";
import type { SupportedLanguage } from "@/models/WeddingEvent";

interface VelvetCurtainRevealProps {
  brideName: string;
  groomName: string;
  eventDate: string;
  lang: SupportedLanguage;
  isOpen?: boolean;
  onOpen?: () => void;
  isWatermarked?: boolean;
  className?: string;
}

const EYEBROW_BY_LANG: Record<SupportedLanguage, string> = {
  en: "THE WEDDING OF",
  si: "විවාහ මංගල්‍යය",
  ta: "திருமண அழைப்பு",
};

const CTA_BY_LANG: Record<SupportedLanguage, string> = {
  en: "TAP TO OPEN THE CURTAINS",
  si: "ආරාධනාව විවෘත කරන්න",
  ta: "அழைப்பிதழைத் திறக்கவும்",
};

const PETALS = [
  { left: "8%", size: 10, delay: "0s", duration: "10.5s", color: "#881337" },
  { left: "19%", size: 8, delay: "1.8s", duration: "12.5s", color: "#fda4af" },
  { left: "31%", size: 11, delay: "0.6s", duration: "11.5s", color: "#be123c" },
  { left: "44%", size: 9, delay: "2.9s", duration: "13s", color: "#9f1239" },
  { left: "58%", size: 10, delay: "1.2s", duration: "12s", color: "#fda4af" },
  { left: "71%", size: 8, delay: "3.4s", duration: "13.5s", color: "#881337" },
  { left: "83%", size: 11, delay: "0.4s", duration: "11s", color: "#be123c" },
  { left: "92%", size: 9, delay: "2.2s", duration: "12.5s", color: "#9f1239" },
];

const BOKEH_SPECKS = [
  { top: "16%", left: "15%", size: 5, delay: "0s", duration: "5.2s" },
  { top: "24%", left: "82%", size: 4, delay: "1.1s", duration: "6s" },
  { top: "38%", left: "26%", size: 6, delay: "2.0s", duration: "6.8s" },
  { top: "45%", left: "74%", size: 4, delay: "0.7s", duration: "5.5s" },
  { top: "62%", left: "18%", size: 5, delay: "1.9s", duration: "6.4s" },
  { top: "68%", left: "84%", size: 6, delay: "0.5s", duration: "7.2s" },
  { top: "79%", left: "32%", size: 4, delay: "2.5s", duration: "5.8s" },
  { top: "82%", left: "68%", size: 5, delay: "1.4s", duration: "6.1s" },
];

export default function VelvetCurtainReveal({
  brideName,
  groomName,
  eventDate,
  lang,
  isOpen = false,
  onOpen,
  isWatermarked = false,
  className = "",
}: VelvetCurtainRevealProps) {
  const [opening, setOpening] = useState(false);

  const parted = isOpen || opening;

  const formattedDate = eventDate
    ? new Date(eventDate)
        .toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        })
        .toUpperCase()
    : "DATE TO BE ANNOUNCED";

  function handleTapOpen() {
    if (parted) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpen?.();
      setOpening(false);
    }, 950);
  }

  return (
    <div
      className={`relative w-full min-h-[520px] sm:min-h-[580px] overflow-hidden select-none bg-[#1B0309] ${
        parted ? "pointer-events-none" : "pointer-events-auto"
      } ${className}`}
      aria-hidden={isOpen}
    >
      {/* Left Velvet Panel */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 z-10 overflow-hidden will-change-transform"
        style={{
          transform: parted ? "translate3d(-100%, 0, 0)" : "translate3d(0, 0, 0)",
          transition: "transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/templates/royal-burgundy/velvet-curtain.webp"
          alt=""
          className="w-full h-full object-cover object-left"
        />
        {/* Deep wine center-seam vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(15,2,5,0.45) 0%, transparent 25%, transparent 78%, rgba(12,1,4,0.65) 100%)",
          }}
        />
        {/* Antique-gold brushed seam trim (left panel right edge) */}
        <div
          className="absolute inset-y-0 right-0 w-[1.5px] pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, #8A652D 0%, #DFC487 45%, #B88E4A 75%, #8A652D 100%)",
          }}
        />
      </div>

      {/* Right Velvet Panel (horizontally mirrored for symmetrical folds) */}
      <div
        className="absolute inset-y-0 right-0 w-1/2 z-10 overflow-hidden will-change-transform"
        style={{
          transform: parted ? "translate3d(100%, 0, 0)" : "translate3d(0, 0, 0)",
          transition: "transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/templates/royal-burgundy/velvet-curtain.webp"
          alt=""
          className="w-full h-full object-cover object-left scale-x-[-1]"
        />
        {/* Deep wine center-seam vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(270deg, rgba(15,2,5,0.45) 0%, transparent 25%, transparent 78%, rgba(12,1,4,0.65) 100%)",
          }}
        />
        {/* Antique-gold brushed seam trim (right panel left edge) */}
        <div
          className="absolute inset-y-0 left-0 w-[1.5px] pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, #8A652D 0%, #DFC487 45%, #B88E4A 75%, #8A652D 100%)",
          }}
        />
      </div>

      {/* Top Antique-Gold Scalloped Valance */}
      <div
        className="absolute top-0 inset-x-0 z-20 pointer-events-none will-change-transform"
        style={{
          opacity: parted ? 0 : 1,
          transition: "opacity 0.5s ease",
        }}
      >
        <svg
          viewBox="0 0 600 44"
          preserveAspectRatio="none"
          className="w-full h-8 sm:h-10 drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="valanceGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6E4E1F" />
              <stop offset="25%" stopColor="#DFC487" />
              <stop offset="50%" stopColor="#9C7336" />
              <stop offset="75%" stopColor="#DFC487" />
              <stop offset="100%" stopColor="#6E4E1F" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L600,0 L600,14 Q550,36 500,14 Q450,36 400,14 Q350,36 300,14 Q250,36 200,14 Q150,36 100,14 Q50,36 0,14 Z"
            fill="#28050D"
          />
          <path
            d="M0,14 Q50,36 100,14 Q150,36 200,14 Q250,36 300,14 Q350,36 400,14 Q450,36 500,14 Q550,36 600,14"
            fill="none"
            stroke="url(#valanceGold)"
            strokeWidth="2.2"
          />
        </svg>
      </div>

      {/* Bottom Antique-Gold Bullion Fringe Accent */}
      <div
        className="absolute bottom-0 inset-x-0 z-20 pointer-events-none"
        style={{
          opacity: parted ? 0 : 0.9,
          transition: "opacity 0.5s ease",
        }}
      >
        <div
          className="h-[2px] w-full"
          style={{
            background:
              "linear-gradient(90deg, #6E4E1F 0%, #DFC487 30%, #8A652D 50%, #DFC487 70%, #6E4E1F 100%)",
          }}
        />
        <div
          className="h-3 w-full opacity-75"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #C7A463 0px, #C7A463 1.5px, transparent 1.5px, transparent 5px)",
          }}
        />
      </div>

      {/* Ambient Falling Petals & Soft Warm Bokeh */}
      <div
        className="absolute inset-0 z-20 pointer-events-none overflow-hidden"
        style={{
          opacity: parted ? 0 : 1,
          transition: "opacity 0.3s ease",
        }}
      >
        {PETALS.map((p, idx) => (
          <span
            key={idx}
            className="velvet-petal absolute -top-4 rounded-tl-full rounded-br-full"
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size * 1.25}px`,
              backgroundColor: p.color,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
        {BOKEH_SPECKS.map((b, idx) => (
          <span
            key={`b-${idx}`}
            className="velvet-bokeh absolute rounded-full bg-[#F3DFB0]"
            style={{
              top: b.top,
              left: b.left,
              width: `${b.size}px`,
              height: `${b.size}px`,
              filter: "blur(1px)",
              animationDelay: b.delay,
              animationDuration: b.duration,
            }}
          />
        ))}
      </div>

      {/* Center Cover Typography (fades out over 250ms on open) */}
      <div
        className="relative z-30 flex flex-col items-center justify-center text-center min-h-[520px] sm:min-h-[580px] h-full px-6 pt-12 pb-[calc(3rem+env(safe-area-inset-bottom))]"
        style={{
          opacity: parted ? 0 : 1,
          transition: "opacity 250ms ease-out",
        }}
      >
        <p className="text-[11px] sm:text-xs font-[family-name:var(--font-serif-editorial)] uppercase tracking-[0.28em] text-[#DFC487] mb-3">
          {EYEBROW_BY_LANG[lang]}
        </p>

        <h1 className="relative z-10 font-[family-name:var(--font-script)] text-4xl sm:text-5xl text-[#F6E9C8] leading-tight px-3 py-1 rounded-full bg-[#1B0309]/55 backdrop-blur-[2px] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
          {brideName || "Nethmi"}{" "}
          <span className="text-[#DFC487]">&amp;</span>{" "}
          {groomName || "Kasun"}
        </h1>

        {/* Hairline Antique-Gold Divider */}
        <div className="relative z-10 flex items-center justify-center gap-3 my-4">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#DFC487]/80" />
          <span className="w-2 h-2 rotate-45 bg-[#DFC487] ring-4 ring-[#1B0309]" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#DFC487]/80" />
        </div>

        <p className="relative z-10 font-[family-name:var(--font-serif-editorial)] text-xs sm:text-sm tracking-[0.2em] uppercase text-[#EBD7AC] mb-8 px-3 py-0.5 rounded bg-[#1B0309]/45">
          {formattedDate}
        </p>

        <button
          type="button"
          onClick={handleTapOpen}
          className="relative z-10 min-h-[44px] px-6 py-2.5 rounded-none border border-[#DFC487]/80 ring-1 ring-[#C8A563]/35 ring-offset-2 ring-offset-[#2B080F] bg-[#2B080F] hover:bg-[#3B0B15] text-[#F3E2B8] text-[11px] sm:text-xs font-[family-name:var(--font-serif-editorial)] font-semibold uppercase tracking-[0.22em] transition-colors cursor-pointer shadow-xl shadow-black/60"
        >
          {CTA_BY_LANG[lang]}
        </button>

        {isWatermarked && (
          <p className="mt-5 font-[family-name:var(--font-serif-editorial)] text-[10px] tracking-[0.24em] uppercase text-[#DFC487]/65">
            EventFlow Preview • Unlock to Share
          </p>
        )}
      </div>
    </div>
  );
}
