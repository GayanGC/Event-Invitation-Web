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
} from "lucide-react";
import DesignerInvitationCard, {
  type DesignerCardEvent,
} from "@/components/DesignerInvitationCard";
import { TRANSLATIONS } from "@/lib/i18n";
import type { SupportedLanguage } from "@/models/WeddingEvent";

interface InviteData {
  invite: {
    _id: string;
    token: string;
    guestName: string;
    preferredLanguage: SupportedLanguage;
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
  const [vegCount, setVegCount] = useState(0);
  const [nonVegCount, setNonVegCount] = useState(1);
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [barPreferences, setBarPreferences] = useState({
    whiskey: 0,
    wine: 0,
    beer: 0,
    mocktails: 0,
  });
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
        }
        setRsvpStatus(
          json.invite.rsvpStatus === "declined" ? "declined" : "accepted"
        );
        setAdultsCount(json.invite.adultsCount ?? 1);
        setKidsCount(json.invite.kidsCount ?? 0);
        setVegCount(json.invite.vegCount ?? 0);
        setNonVegCount(json.invite.nonVegCount ?? 1);
        setDietaryNotes(json.invite.dietaryNotes ?? "");
        setBarPreferences(
          json.invite.barPreferences ?? {
            whiskey: 0,
            wine: 0,
            beer: 0,
            mocktails: 0,
          }
        );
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
      const res = await fetch(`/api/invites/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rsvpStatus,
          adultsCount: rsvpStatus === "accepted" ? adultsCount : 0,
          kidsCount: rsvpStatus === "accepted" ? kidsCount : 0,
          vegCount: rsvpStatus === "accepted" ? vegCount : 0,
          nonVegCount: rsvpStatus === "accepted" ? nonVegCount : 0,
          dietaryNotes,
          preferredLanguage: lang,
          barPreferences,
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

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      {/* Top Language Switcher */}
      <div className="sticky top-0 z-30 bg-slate-950/85 backdrop-blur-md border-b border-white/10 px-4 py-3 print:hidden">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Globe className="w-4 h-4 text-violet-400" />
            <span>{event.title}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {(["en", "si", "ta"] as SupportedLanguage[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  lang === code
                    ? "bg-violet-600 text-white"
                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {TRANSLATIONS[code].languageName}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-10 space-y-8 print:pt-4 print:bg-white">
        {/* Luxury Designer Invitation Card */}
        <DesignerInvitationCard
          event={event}
          guestName={invite.guestName}
          lang={lang}
          isOpened={envelopeOpened}
          onOpen={() => setEnvelopeOpened(true)}
        />

        {envelopeOpened && (
          <>

        {/* Personal QR Pass (shown when accepted) */}
        {invite.rsvpStatus === "accepted" && qrDataUrl && (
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
                {invite.checkedIn && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-xs">
                    {t.checkedInBadge}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-300">{t.qrPassSubtitle}</p>
              <p className="text-xs text-slate-400">
                {invite.guestName} • {invite.adultsCount} {t.adultsLabel},{" "}
                {invite.kidsCount} {t.kidsLabel}
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer print:hidden"
              >
                <Printer className="w-3.5 h-3.5" />
                {t.printPass}
              </button>
            </div>
          </div>
        )}

        {/* RSVP Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white/[0.03] border border-white/10 p-6 sm:p-8 space-y-6 print:hidden"
        >
          <div>
            <h2 className="text-xl font-bold text-white">{t.rsvpTitle}</h2>
            <p className="text-sm text-slate-400 mt-1">
              {t.rsvpSubtitle} ({t.maxPartyNotice} {invite.maxGuests})
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-sm text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Accept / Decline */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRsvpStatus("accepted")}
              className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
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
              className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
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
              {/* Adults & Kids Plate Counters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    {t.adultsLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={invite.maxGuests}
                    value={adultsCount}
                    onChange={(e) => setAdultsCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="flex items-center justify-between text-xs font-medium text-slate-300 mb-1.5">
                    <span>{t.kidsLabel}</span>
                    <span className="inline-flex items-center gap-1 text-pink-300">
                      <Baby className="w-3.5 h-3.5" />
                      {event.pricing.kidsPlateDiscountPercent}% off
                    </span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={invite.maxGuests}
                    value={kidsCount}
                    onChange={(e) => setKidsCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                  />
                </div>
              </div>

              {/* Meal Preferences (Veg / Non-Veg) */}
              <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-white">
                    {t.mealSectionTitle}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      {t.vegLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={invite.maxGuests}
                      value={vegCount}
                      onChange={(e) => setVegCount(Number(e.target.value))}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      {t.nonVegLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={invite.maxGuests}
                      value={nonVegCount}
                      onChange={(e) => setNonVegCount(Number(e.target.value))}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Dietary Notes */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.dietaryLabel}
                </label>
                <input
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  placeholder={t.dietaryPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                />
              </div>

              {/* Bar Planner Preferences */}
              {event.barPlanner.enabled && (
                <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Wine className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-semibold text-white">
                      {t.barSectionTitle}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400">
                    {t.barSectionSubtitle}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {event.barPlanner.whiskeyEnabled && (
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          {t.whiskeyLabel}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={barPreferences.whiskey}
                          onChange={(e) =>
                            setBarPreferences({
                              ...barPreferences,
                              whiskey: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm"
                        />
                      </div>
                    )}
                    {event.barPlanner.wineEnabled && (
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          {t.wineLabel}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={barPreferences.wine}
                          onChange={(e) =>
                            setBarPreferences({
                              ...barPreferences,
                              wine: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm"
                        />
                      </div>
                    )}
                    {event.barPlanner.beerEnabled && (
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          {t.beerLabel}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={barPreferences.beer}
                          onChange={(e) =>
                            setBarPreferences({
                              ...barPreferences,
                              beer: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm"
                        />
                      </div>
                    )}
                    {event.barPlanner.mocktailsEnabled && (
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          {t.mocktailsLabel}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={barPreferences.mocktails}
                          onChange={(e) =>
                            setBarPreferences({
                              ...barPreferences,
                              mocktails: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Wishes Wall Input */}
          {event.wishesWallEnabled && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.wishLabel}
              </label>
              <textarea
                rows={3}
                value={wishMessage}
                onChange={(e) => setWishMessage(e.target.value)}
                placeholder={t.wishPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-semibold text-sm shadow-lg shadow-violet-500/25 cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? t.updatingRsvp : t.submitRsvp}
          </button>
        </form>

        {/* Wishes Wall Display */}
        {event.wishesWallEnabled && (
          <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-6 sm:p-8 space-y-4 print:hidden">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-pink-400" />
              <h2 className="text-xl font-bold">{t.wishesWallTitle}</h2>
            </div>
            {wishes.length === 0 ? (
              <p className="text-sm text-slate-400">{t.wishesWallEmpty}</p>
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
