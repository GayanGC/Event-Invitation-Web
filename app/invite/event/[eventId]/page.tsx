"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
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

interface PublicEventData {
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
  wishes: {
    _id: string;
    guestName: string;
    wishMessage: string;
    wishPinned?: boolean;
  }[];
  musicUrl?: string | null;
}

interface CreatedInvite {
  token: string;
  guestName: string;
  rsvpStatus: "accepted" | "declined";
  adultsCount: number;
  kidsCount: number;
}

export default function PublicEventInvitePage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = use(params);
  const [data, setData] = useState<PublicEventData | null>(null);
  const [lang, setLang] = useState<SupportedLanguage>("en");
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [musicStartTrigger, setMusicStartTrigger] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [createdInvite, setCreatedInvite] = useState<CreatedInvite | null>(
    null
  );

  // Guest & RSVP form state
  const [guestName, setGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [side, setSide] = useState<"bride" | "groom" | "both">("both");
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
        const res = await fetch(`/api/invites/event/${eventId}`);
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Invitation not found");
          return;
        }
        setData(json);
        setLang(json.event.defaultLanguage || "en");
      } catch {
        setError("Failed to load event invitation.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [eventId]);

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

      const res = await fetch(`/api/invites/event/${eventId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          email,
          phone,
          side,
          preferredLanguage: lang,
          rsvpStatus,
          adultsCount: rsvpStatus === "accepted" ? adultsCount : 0,
          kidsCount: rsvpStatus === "accepted" ? kidsCount : 0,
          vegCount: rsvpStatus === "accepted" ? computedVeg : 0,
          nonVegCount: rsvpStatus === "accepted" ? computedNonVeg : 0,
          dietaryNotes,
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

      setCreatedInvite(json.invite);
      setQrDataUrl(json.qrDataUrl ?? null);
      setData((prev) =>
        prev ? { ...prev, wishes: json.wishes ?? prev.wishes } : prev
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
            {error || "This public event link is invalid or expired."}
          </p>
        </div>
      </div>
    );
  }

  const t = TRANSLATIONS[lang];
  const { event, wishes } = data;
  const planTier = event.planTier ?? "FREE_PREVIEW";
  const wishText = getCategoryWishLabels(event.eventType, lang);
  const isRoyalBurgundy = event.templateId === "royal-burgundy-kandyan";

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
            <RosePetalsOverlay />
            <FloatingMusicPlayer
              musicUrl={data.musicUrl ?? null}
              autoStartTrigger={musicStartTrigger}
            />
          </>
        )}

        {/* Luxury Designer Invitation Card */}
        <DesignerInvitationCard
          event={event}
          guestName={createdInvite?.guestName || guestName || "Honored Guest"}
          isPersonalized={Boolean(createdInvite?.guestName)}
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
            {/* Personal QR Pass (shown after RSVP accepted) */}
            {createdInvite?.rsvpStatus === "accepted" && qrDataUrl && (
              <div className="rounded-3xl bg-white/[0.04] border border-emerald-500/30 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                <div className="bg-white p-3 rounded-2xl shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt="Personal Entry QR Code"
                    className="w-40 h-40"
                  />
                </div>
                <div className="space-y-2 text-center sm:text-left">
                  <div className="inline-flex items-center gap-2 text-emerald-300 text-sm font-semibold">
                    <QrCode className="w-4 h-4" />
                    <span>{t.qrPassTitle}</span>
                  </div>
                  <p className="text-sm text-slate-300">{t.qrPassSubtitle}</p>
                  <p className="text-xs text-slate-400">
                    {createdInvite.guestName} • {createdInvite.adultsCount}{" "}
                    {t.adultsLabel}, {createdInvite.kidsCount} {t.kidsLabel}
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 print:hidden">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      {t.printPass}
                    </button>
                    <Link
                      href={`/invite/${createdInvite.token}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white"
                    >
                      Save Personal Pass Link
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Public Ultra-Compact RSVP Form */}
            {!createdInvite ? (
              <form
                id="rsvp-form"
                onSubmit={handleSubmit}
                className="rounded-3xl bg-white/[0.03] border border-white/10 p-5 sm:p-6 space-y-4 print:hidden scroll-mt-24"
              >
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {t.rsvpTitle}
                  </h2>
                  <p className="text-xs text-slate-400">{t.rsvpSubtitle}</p>
                </div>

                {error && (
                  <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
                    {error}
                  </div>
                )}

                {/* Guest Identity Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your Name / Family Name *"
                    aria-label="Your Name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs sm:text-sm"
                  />
                  <select
                    value={side}
                    onChange={(e) =>
                      setSide(e.target.value as "bride" | "groom" | "both")
                    }
                    aria-label="Side"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-xs sm:text-sm"
                  >
                    <option value="both">Friends / Both Sides</option>
                    <option value="bride">Bride&apos;s Side</option>
                    <option value="groom">Groom&apos;s Side</option>
                  </select>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone / WhatsApp (e.g. 077 123 4567)"
                    aria-label="Phone"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs sm:text-sm"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email (for QR pass copy)"
                    aria-label="Email"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs sm:text-sm"
                  />
                </div>

                {/* Accept / Decline Pill Toggle */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRsvpStatus("accepted")}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                      rsvpStatus === "accepted"
                        ? "bg-emerald-600/25 border-emerald-500 text-emerald-200"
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
                    {/* Row 1: Inline Headcount Steppers */}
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
                            disabled={adultsCount + kidsCount >= 20}
                            onClick={() =>
                              setAdultsCount((c) => Math.min(20, c + 1))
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
                            onClick={() =>
                              setKidsCount((c) => Math.max(0, c - 1))
                            }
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
                            disabled={adultsCount + kidsCount >= 20}
                            onClick={() =>
                              setKidsCount((c) => Math.min(20, c + 1))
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
            ) : (
              successMsg && (
                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 px-5 py-4 text-sm text-emerald-300 flex items-center gap-2 print:hidden">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )
            )}

            {/* Wishes Wall Display */}
            {event.wishesWallEnabled && (
              <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-6 sm:p-8 space-y-4 print:hidden">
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
