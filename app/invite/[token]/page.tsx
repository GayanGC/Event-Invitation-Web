"use client";

import { use, useEffect, useState } from "react";
import {
  Heart,
  QrCode,
  CheckCircle2,
  Loader2,
  Wine,
  Globe,
  Baby,
  Printer,
  Pin,
  Utensils,
  Minus,
  Plus,
} from "lucide-react";
import DesignerInvitationCard, {
  type DesignerCardEvent,
} from "@/components/DesignerInvitationCard";
import RosePetalsOverlay from "@/components/templates/RosePetalsOverlay";
import FloatingMusicPlayer from "@/components/templates/FloatingMusicPlayer";
import { TRANSLATIONS, getCategoryWishLabels } from "@/lib/i18n";
import type { SupportedLanguage } from "@/models/WeddingEvent";

interface InviteData {
  invite: {
    _id: string;
    token: string;
    guestName: string;
    preferredLanguage: SupportedLanguage;
    inviteTier?: "SINGLE" | "COUPLE" | "FULL_FAMILY";
    maxGuests: number;
    rsvpStatus: "pending" | "accepted" | "declined";
    adultsCount: number;
    kidsCount: number;
    vegCount?: number;
    nonVegCount?: number;
    dietaryNotes?: string;
    barPreferences: {
      whiskey: number;
      wine: number;
      beer: number;
      mocktails: number;
    };
    wishMessage?: string;
    checkedIn: boolean;
  };
  event: DesignerCardEvent & {
    _id: string;
    themeColor: string;
    accentColor: string;
    defaultLanguage: SupportedLanguage;
    pricing: {
      adultPlatePrice: number;
      kidsPlateDiscountPercent: number;
      currency: string;
    };
    barPlanner: {
      enabled: boolean;
      whiskeyEnabled: boolean;
      wineEnabled: boolean;
      beerEnabled: boolean;
      mocktailsEnabled: boolean;
    };
    wishesWallEnabled: boolean;
  };
  qrDataUrl: string | null;
  musicUrl?: string | null;
  wishes: {
    _id: string;
    guestName: string;
    wishMessage: string;
    wishPinned?: boolean;
  }[];
}

export default function GuestInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [data, setData] = useState<InviteData | null>(null);
  const [lang, setLang] = useState<SupportedLanguage>("en");
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [rsvpExpanded, setRsvpExpanded] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [musicStartTrigger, setMusicStartTrigger] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form state
  const [rsvpStatus, setRsvpStatus] = useState<"accepted" | "declined">(
    "accepted"
  );
  const [adultsCount, setAdultsCount] = useState(1);
  const [kidsCount, setKidsCount] = useState(0);
  const [isVegetarian, setIsVegetarian] = useState(false);
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [consumesAlcohol, setConsumesAlcohol] = useState(false);
  const [wishMessage, setWishMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/invites/${token}`);
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Invitation not found");
          return;
        }
        setData(json);
        setLang(json.invite.preferredLanguage || json.event.defaultLanguage || "en");
        if (json.invite.rsvpStatus !== "pending") {
          setEnvelopeOpened(true);
          setRsvpExpanded(true);
        }
        setRsvpStatus(
          json.invite.rsvpStatus === "declined" ? "declined" : "accepted"
        );
        const maxG = Math.max(1, json.invite.maxGuests ?? 2);
        const isPending = json.invite.rsvpStatus === "pending";
        const prefillAdults = isPending
          ? maxG === 1
            ? 1
            : 2
          : json.invite.adultsCount ?? 1;
        const prefillKids = isPending
          ? maxG >= 3
            ? maxG - 2
            : 0
          : json.invite.kidsCount ?? 0;

        setAdultsCount(prefillAdults);
        setKidsCount(prefillKids);
        const loadedVeg = json.invite.vegCount ?? 0;
        setIsVegetarian(loadedVeg > 0);
        setDietaryNotes(json.invite.dietaryNotes ?? "");
        const bp = json.invite.barPreferences ?? {
          whiskey: 0,
          wine: 0,
          beer: 0,
          mocktails: 0,
        };
        const totalDrinkers = (bp.whiskey ?? 0) + (bp.wine ?? 0) + (bp.beer ?? 0);
        setConsumesAlcohol(totalDrinkers > 0);
        setWishMessage(json.invite.wishMessage ?? "");
      } catch {
        setError("Failed to load invitation.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const totalParty = adultsCount + kidsCount;
      const computedVeg = isVegetarian ? totalParty : 0;
      const computedNonVeg = isVegetarian ? 0 : totalParty;
      const computedDrinkers = consumesAlcohol ? adultsCount : 0;

      const res = await fetch(`/api/invites/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rsvpStatus,
          adultsCount: rsvpStatus === "accepted" ? adultsCount : 0,
          kidsCount: rsvpStatus === "accepted" ? kidsCount : 0,
          vegCount: rsvpStatus === "accepted" ? computedVeg : 0,
          nonVegCount: rsvpStatus === "accepted" ? computedNonVeg : 0,
          dietaryNotes,
          preferredLanguage: lang,
          barPreferences: {
            whiskey: rsvpStatus === "accepted" ? computedDrinkers : 0,
            wine: 0,
            beer: 0,
            mocktails: 0,
          },
          wishMessage,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Could not save RSVP");
        return;
      }

      setData((prev) =>
        prev
          ? {
              ...prev,
              invite: json.invite,
              qrDataUrl: json.qrDataUrl,
              wishes: json.wishes,
            }
          : prev
      );
      setSuccessMsg(
        rsvpStatus === "accepted"
          ? TRANSLATIONS[lang].rsvpConfirmedTitle
          : TRANSLATIONS[lang].rsvpDeclinedTitle
      );
    } catch {
      setError("Network error while submitting RSVP.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading invitation...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Invitation Unavailable</h1>
          <p className="text-slate-400 text-sm">
            {error || "This invitation link is invalid or expired."}
          </p>
        </div>
      </div>
    );
  }

  const t = TRANSLATIONS[lang];
  const { event, invite, qrDataUrl, wishes } = data;
  const planTier = event.planTier ?? "FREE_PREVIEW";
  const wishText = getCategoryWishLabels(event.eventType, lang);
  const isRoyalBurgundy = event.templateId === "royal-burgundy-kandyan";
  const showImComingCta =
    isRoyalBurgundy &&
    envelopeOpened &&
    planTier === "CARD_AND_DASHBOARD" &&
    !rsvpExpanded &&
    invite.rsvpStatus === "pending";
  const showRsvpForm =
    !isRoyalBurgundy || rsvpExpanded || invite.rsvpStatus !== "pending";

  const CTA_COPY: Record<
    SupportedLanguage,
    { question: string; button: string; hint: string; decline: string }
  > = {
    en: {
      question: "Will you celebrate with us?",
      button: "I'M COMING",
      hint: "TAP TO RSVP & LET THE ROSES FALL",
      decline: "Unable to attend?",
    },
    si: {
      question: "ඔබ අප සමඟ එක්වන්නේද?",
      button: "මම පැමිණෙමි",
      hint: "RSVP කිරීමට මෙතැන ඔබන්න",
      decline: "සහභාගී වීමට නොහැකිද?",
    },
    ta: {
      question: "எங்களுடன் கொண்டாட வருகிறீர்களா?",
      button: "நான் வருகிறேன்",
      hint: "RSVP செய்ய இங்கே தட்டவும்",
      decline: "கலந்துகொள்ள முடியவில்லையா?",
    },
  };

  function handleImComing(status: "accepted" | "declined") {
    setRsvpStatus(status);
    setRsvpExpanded(true);
    if (status === "accepted") {
      setBurstKey((k) => k + 1);
    }
    window.setTimeout(() => {
      document
        .getElementById("rsvp-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }

  return (
    <div
      className={`min-h-screen text-white pb-[calc(7rem+env(safe-area-inset-bottom))] ${
        isRoyalBurgundy ? "bg-[#23080D]" : "bg-slate-950"
      }`}
      style={
        isRoyalBurgundy
          ? {
              backgroundImage:
                "radial-gradient(ellipse at 50% 0%, rgba(110,20,35,0.45), transparent 70%)",
            }
          : undefined
      }
    >
      {/* Top Language Switcher */}
      <div
        className={`sticky top-0 z-30 backdrop-blur-md px-3 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 sm:px-4 sm:py-3 print:hidden ${
          isRoyalBurgundy
            ? "bg-[#23080D]/90 border-b border-[#C8A563]/25"
            : "bg-slate-950/90 border-b border-white/10"
        }`}
      >
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div
            className={`flex items-center gap-1.5 text-xs min-w-0 max-w-[44%] sm:max-w-[55%] ${
              isRoyalBurgundy ? "text-[#EBD7AC]/80 font-[family-name:var(--font-serif-editorial)]" : "text-slate-400"
            }`}
          >
            {!isRoyalBurgundy && (
              <Globe className="w-4 h-4 text-violet-400 shrink-0" />
            )}
            <span className="truncate">{event.title}</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 ml-auto">
            {(["en", "si", "ta"] as SupportedLanguage[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={
                  isRoyalBurgundy
                    ? `px-2 py-1 text-xs font-[family-name:var(--font-serif-editorial)] tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                        lang === code
                          ? "text-[#F6E9C8] border-b border-[#C8A563] font-semibold"
                          : "text-[#EBD7AC]/65 hover:text-[#F6E9C8]"
                      }`
                    : `px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        lang === code
                          ? "bg-violet-600 text-white"
                          : "bg-white/5 text-slate-300 hover:bg-white/10"
                      }`
                }
              >
                {TRANSLATIONS[code].languageName}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-3.5 pt-5 pb-4 sm:px-6 sm:py-8 space-y-6 sm:space-y-8 print:pt-4 print:bg-white">
        {isRoyalBurgundy && envelopeOpened && (
          <>
            <RosePetalsOverlay burstKey={burstKey} />
            <FloatingMusicPlayer
              musicUrl={data.musicUrl ?? null}
              autoStartTrigger={musicStartTrigger}
            />
          </>
        )}

        {/* Luxury Designer Invitation Card */}
        <DesignerInvitationCard
          event={event}
          guestName={invite.guestName}
          isPersonalized={true}
          lang={lang}
          isOpened={envelopeOpened}
          onOpen={() => {
            setEnvelopeOpened(true);
            setMusicStartTrigger((t) => t + 1);
          }}
          watermarked={planTier === "FREE_PREVIEW"}
          fullScreenCurtain={true}
        />

        {planTier === "FREE_PREVIEW" && (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 px-5 py-4 text-center space-y-1">
            <p className="text-sm font-semibold text-amber-200">
              Preview Mode — Sharing Not Activated Yet
            </p>
            <p className="text-xs text-amber-300/80">
              The host has not activated sharing for this invitation yet. Once unlocked, the watermark will be removed.
            </p>
          </div>
        )}

        {envelopeOpened && planTier === "CARD_AND_DASHBOARD" && (
          <>
        {/* "Will you celebrate with us?" -> I'M COMING Reveal CTA */}
        {showImComingCta && (
          <div className="rounded-3xl bg-[#2D0A12]/85 border border-[#C8A563]/45 p-6 sm:p-8 text-center space-y-4 shadow-xl shadow-black/35 print:hidden">
            <h2
              className={`text-[#DFC487] leading-snug ${
                lang === "en"
                  ? "font-[family-name:var(--font-script)] text-3xl sm:text-4xl"
                  : "font-[family-name:var(--font-serif-editorial)] text-xl sm:text-2xl font-semibold"
              }`}
            >
              {CTA_COPY[lang].question}
            </h2>
            <div className="pt-1 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => handleImComing("accepted")}
                className="min-h-[48px] px-8 py-3 rounded-full bg-[#6E1423] hover:bg-[#82192A] border border-[#C8A563] ring-1 ring-[#DFC487]/35 ring-offset-2 ring-offset-[#2D0A12] text-[#FBF6EE] font-[family-name:var(--font-serif-editorial)] text-sm font-semibold uppercase tracking-[0.22em] inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-lg shadow-black/40 transition-colors"
              >
                <Heart className="w-4 h-4 text-[#DFC487] fill-[#DFC487]/30" />
                <span>{CTA_COPY[lang].button}</span>
              </button>
              <p className="font-[family-name:var(--font-serif-editorial)] text-[10px] uppercase tracking-[0.22em] text-[#EBD7AC]/75">
                {CTA_COPY[lang].hint}
              </p>
              <button
                type="button"
                onClick={() => handleImComing("declined")}
                className="text-xs font-[family-name:var(--font-serif-editorial)] underline underline-offset-4 text-[#EBD7AC]/70 hover:text-[#F6E9C8] cursor-pointer pt-1"
              >
                {CTA_COPY[lang].decline}
              </button>
            </div>
          </div>
        )}

        {/* Personal QR Pass (shown when accepted) */}
        {invite.rsvpStatus === "accepted" && qrDataUrl && (
          <div
            className={`rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 ${
              isRoyalBurgundy
                ? "bg-[#2D0A12]/85 border border-[#C8A563]/60"
                : "bg-white/[0.04] border border-emerald-500/30"
            }`}
          >
            <div className="bg-white p-3 rounded-2xl shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt="Personal Entry QR Code"
                className="w-40 h-40"
              />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div
                className={`inline-flex items-center gap-2 text-sm font-semibold ${
                  isRoyalBurgundy ? "text-[#DFC487]" : "text-emerald-300"
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>{t.qrPassTitle}</span>
                {invite.checkedIn && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      isRoyalBurgundy
                        ? "bg-[#6E1423] border border-[#C8A563]/50 text-[#FBF6EE]"
                        : "bg-emerald-500/20"
                    }`}
                  >
                    {t.checkedInBadge}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#F5ECDF]/90">{t.qrPassSubtitle}</p>
              <p className="text-xs text-[#EBD7AC]/75">
                {invite.guestName} • {invite.adultsCount} {t.adultsLabel},{" "}
                {invite.kidsCount} {t.kidsLabel}
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer print:hidden ${
                  isRoyalBurgundy
                    ? "bg-[#6E1423]/70 hover:bg-[#6E1423] border border-[#C8A563]/50 text-[#FBF6EE]"
                    : "bg-white/10 hover:bg-white/15 text-white"
                }`}
              >
                <Printer className="w-3.5 h-3.5" />
                {t.printPass}
              </button>
            </div>
          </div>
        )}

        {/* Ultra-Compact RSVP Form */}
        {showRsvpForm && (
        <form
          id="rsvp-form"
          onSubmit={handleSubmit}
          className={`rounded-3xl p-4 sm:p-6 space-y-4 print:hidden scroll-mt-24 ${
            isRoyalBurgundy
              ? "bg-[#2D0A12]/80 border border-[#C8A563]/35"
              : "bg-white/[0.03] border border-white/10"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">{t.rsvpTitle}</h2>
              <p className="text-xs text-slate-400">{t.rsvpSubtitle}</p>
            </div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                isRoyalBurgundy
                  ? "bg-[#6E1423]/60 border border-[#C8A563]/45 text-[#F6E9C8]"
                  : "bg-violet-500/15 border border-violet-500/30 text-violet-200"
              }`}
            >
              {t.allocatedSeats}: {invite.maxGuests} ({t.reduceHint})
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Accept / Decline Pill Toggle */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setRsvpStatus("accepted")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                rsvpStatus === "accepted"
                  ? isRoyalBurgundy
                    ? "bg-[#6E1423] border-[#C8A563] text-[#FBF6EE]"
                    : "bg-emerald-600/25 border-emerald-500 text-emerald-200"
                  : "bg-white/5 border-white/10 text-slate-300"
              }`}
            >
              {t.attendingYes}
            </button>
            <button
              type="button"
              onClick={() => setRsvpStatus("declined")}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                rsvpStatus === "declined"
                  ? "bg-red-600/25 border-red-500 text-red-200"
                  : "bg-white/5 border-white/10 text-slate-300"
              }`}
            >
              {t.attendingNo}
            </button>
          </div>

          {rsvpStatus === "accepted" && (
            <>
              {/* Row 1: Inline Headcount Steppers with Strict Max Cap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                <div className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2">
                  <span className="text-xs font-medium text-slate-200">
                    {t.adultsLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease adults"
                      disabled={adultsCount <= 1}
                      onClick={() =>
                        setAdultsCount((c) => Math.max(1, c - 1))
                      }
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-30 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold">
                      {adultsCount}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase adults"
                      disabled={adultsCount + kidsCount >= invite.maxGuests}
                      onClick={() =>
                        setAdultsCount((c) =>
                          adultsCount + kidsCount < invite.maxGuests ? c + 1 : c
                        )
                      }
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-30 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2">
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-slate-200 block truncate">
                      {t.kidsLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-pink-300">
                      <Baby className="w-3 h-3" />
                      {event.pricing.kidsPlateDiscountPercent}% off
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Decrease kids"
                      disabled={kidsCount <= 0}
                      onClick={() => setKidsCount((c) => Math.max(0, c - 1))}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-30 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold">
                      {kidsCount}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase kids"
                      disabled={adultsCount + kidsCount >= invite.maxGuests}
                      onClick={() =>
                        setKidsCount((c) =>
                          adultsCount + kidsCount < invite.maxGuests ? c + 1 : c
                        )
                      }
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-30 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 2: Inline Vegetarian & Alcoholic Drinks Yes/No Toggles */}
              <div
                className={`grid grid-cols-1 ${
                  event.barPlanner.enabled ? "sm:grid-cols-2" : ""
                } gap-3`}
              >
                <div className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                    <Utensils className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    {t.vegShort}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsVegetarian(true)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        isVegetarian
                          ? "bg-emerald-600/30 border-emerald-500 text-emerald-200"
                          : "bg-white/5 border-white/10 text-slate-400"
                      }`}
                    >
                      {t.yesLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsVegetarian(false)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        !isVegetarian
                          ? "bg-violet-600/30 border-violet-500 text-violet-200"
                          : "bg-white/5 border-white/10 text-slate-400"
                      }`}
                    >
                      {t.noLabel}
                    </button>
                  </div>
                </div>

                {event.barPlanner.enabled && (
                  <div className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                      <Wine className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      {t.alcoholShort}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConsumesAlcohol(true)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                          consumesAlcohol
                            ? "bg-amber-600/30 border-amber-500 text-amber-200"
                            : "bg-white/5 border-white/10 text-slate-400"
                        }`}
                      >
                        {t.yesLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConsumesAlcohol(false)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                          !consumesAlcohol
                            ? "bg-slate-700/70 border-slate-500 text-white"
                            : "bg-white/5 border-white/10 text-slate-400"
                        }`}
                      >
                        {t.noLabel}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Row 3: Compact Single-Line Wish + Dietary Note */}
          <div
            className={`grid grid-cols-1 ${
              rsvpStatus === "accepted" && event.wishesWallEnabled
                ? "sm:grid-cols-2"
                : ""
            } gap-3`}
          >
            {rsvpStatus === "accepted" && (
              <input
                value={dietaryNotes}
                onChange={(e) => setDietaryNotes(e.target.value)}
                placeholder={t.dietaryPlaceholder}
                aria-label={t.dietaryLabel}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs sm:text-sm"
              />
            )}
            {event.wishesWallEnabled && (
              <input
                value={wishMessage}
                onChange={(e) => setWishMessage(e.target.value)}
                placeholder={wishText.wishPlaceholder}
                aria-label={wishText.wishLabel}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs sm:text-sm"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full min-h-[44px] py-3 rounded-xl font-semibold text-sm cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 ${
              isRoyalBurgundy
                ? "bg-[#6E1423] hover:bg-[#82192A] border border-[#C8A563]/70 text-[#FBF6EE] shadow-lg shadow-black/30"
                : "bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white shadow-lg shadow-violet-500/25"
            }`}
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? t.updatingRsvp : t.submitRsvp}
          </button>
        </form>
        )}

        {/* Wishes Wall Display */}
        {event.wishesWallEnabled && (
          <div
            className={`rounded-3xl p-6 sm:p-8 space-y-4 print:hidden ${
              isRoyalBurgundy
                ? "bg-[#2D0A12]/80 border border-[#C8A563]/35"
                : "bg-white/[0.03] border border-white/10"
            }`}
          >
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-pink-400" />
              <h2 className="text-xl font-bold">{t.wishesWallTitle}</h2>
            </div>
            {wishes.length === 0 ? (
              <p className="text-sm text-slate-400">{wishText.wishesWallEmpty}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {wishes.map((w) => (
                  <div
                    key={w._id}
                    className={`rounded-2xl border p-4 ${
                      w.wishPinned
                        ? "bg-pink-500/10 border-pink-500/40"
                        : "bg-white/[0.03] border-white/10"
                    }`}
                  >
                    {w.wishPinned && (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase font-semibold text-pink-300 mb-1.5">
                        <Pin className="w-3 h-3" /> {t.pinnedBadge}
                      </span>
                    )}
                    <p className="text-sm text-slate-200 italic">
                      &ldquo;{w.wishMessage}&rdquo;
                    </p>
                    <p className="text-xs text-pink-300 font-semibold mt-2">
                      — {w.guestName}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
}
