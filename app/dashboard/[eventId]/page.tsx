"use client";

import { use, useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Sliders,
  UserPlus,
  Download,
  Mail,
  QrCode,
  CheckCircle2,
  Copy,
  Check,
  Wine,
  Baby,
  Heart,
  Loader2,
  Search,
  MessageCircle,
  Pin,
  Eye,
  ExternalLink,
  Lock,
  Sparkles,
  Clock,
} from "lucide-react";
import EventAnalyticsCharts from "@/components/dashboard/EventAnalyticsCharts";
import PackageCheckoutModal from "@/components/PackageCheckoutModal";
import type { EventPlanTier } from "@/models/WeddingEvent";

interface WeddingEventDetail {
  _id: string;
  eventType?: "WEDDING" | "PARTY" | "GET_TOGETHER";
  title: string;
  hostName?: string;
  brideName: string;
  groomName: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  defaultLanguage: "en" | "si" | "ta";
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
  planTier?: EventPlanTier;
}

interface GuestItem {
  _id: string;
  token: string;
  guestName: string;
  email?: string;
  phone?: string;
  side: "bride" | "groom" | "both";
  preferredLanguage: "en" | "si" | "ta";
  inviteTier?: "SINGLE" | "COUPLE" | "FULL_FAMILY";
  maxGuests: number;
  isOpened?: boolean;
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
  wishPinned?: boolean;
  wishSubmittedAt?: string;
  checkedIn: boolean;
  checkedInAt?: string;
}

export default function EventDashboardPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = use(params);
  const searchParams = useSearchParams();
  const checkinTokenParam = searchParams.get("checkin");
  const unlockParam = searchParams.get("unlock");

  const [event, setEvent] = useState<WeddingEventDetail | null>(null);
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [copiedPublicLink, setCopiedPublicLink] = useState(false);
  const [reminding, setReminding] = useState(false);
  const [notice, setNotice] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pendingOrderRef, setPendingOrderRef] = useState<string | null>(null);

  // Add guest state
  const [showAddGuest, setShowAddGuest] = useState(false);
  const [addingGuest, setAddingGuest] = useState(false);
  const [guestForm, setGuestForm] = useState({
    guestName: "",
    email: "",
    phone: "",
    side: "both" as "bride" | "groom" | "both",
    preferredLanguage: "en" as "en" | "si" | "ta",
    inviteTier: "COUPLE" as "SINGLE" | "COUPLE" | "FULL_FAMILY",
    maxGuests: 2,
    sendEmail: true,
  });

  const loadData = useCallback(async () => {
    try {
      const [res, ordersRes] = await Promise.all([
        fetch(`/api/weddings/${eventId}`),
        fetch(`/api/payments/checkout?eventId=${eventId}`),
      ]);
      const data = await res.json();
      if (res.ok) {
        setEvent(data.event);
        setGuests(data.guests ?? []);
        if (
          unlockParam === "1" &&
          (data.event?.planTier ?? "FREE_PREVIEW") === "FREE_PREVIEW"
        ) {
          setCheckoutOpen(true);
        }
      }
      if (ordersRes.ok) {
        const ordersJson = await ordersRes.json();
        const pending = (ordersJson.orders ?? []).find(
          (o: { status: string; slipReference?: string }) =>
            o.status === "PENDING"
        );
        setPendingOrderRef(pending ? pending.slipReference || "Submitted" : null);
      }
    } finally {
      setLoading(false);
    }
  }, [eventId, unlockParam]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddGuest(e: React.FormEvent) {
    e.preventDefault();
    setAddingGuest(true);
    try {
      const res = await fetch(`/api/weddings/${eventId}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(guestForm),
      });
      if (res.ok) {
        setShowAddGuest(false);
        setGuestForm({
          guestName: "",
          email: "",
          phone: "",
          side: "both",
          preferredLanguage: event?.defaultLanguage ?? "en",
          inviteTier: "COUPLE",
          maxGuests: 2,
          sendEmail: true,
        });
        await loadData();
        setNotice("Guest invitation created.");
      }
    } finally {
      setAddingGuest(false);
    }
  }

  async function toggleCheckIn(token: string, current: boolean) {
    const res = await fetch(`/api/invites/${token}/checkin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checkedIn: !current }),
    });
    if (res.ok) {
      await loadData();
    }
  }

  async function handleSendReminders() {
    setReminding(true);
    try {
      const res = await fetch(`/api/weddings/${eventId}/remind`, {
        method: "POST",
      });
      const data = await res.json();
      setNotice(data.message ?? "Reminders processed.");
    } finally {
      setReminding(false);
    }
  }

  function getBaseAppUrl() {
    if (typeof window !== "undefined") {
      return process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
    }
    return process.env.NEXT_PUBLIC_APP_URL || "";
  }

  function getWhatsAppShareUrl(g: GuestItem) {
    const inviteUrl = `${getBaseAppUrl()}/invite/${g.token}`;
    const greetings: Record<"en" | "si" | "ta", string> = {
      en: `Dear ${g.guestName}, you are warmly invited to ${event?.brideName} & ${event?.groomName}'s Wedding! View your invitation & RSVP here: ${inviteUrl}`,
      si: `හිතවත් ${g.guestName}, ${event?.brideName} සහ ${event?.groomName} ගේ විවාහ මංගල උත්සවයට ඔබට ගෞරවයෙන් ආරාධනා! ඔබගේ ආරාධනා පත්‍රය මෙතැනින් බලන්න: ${inviteUrl}`,
      ta: `அன்புள்ள ${g.guestName}, ${event?.brideName} & ${event?.groomName} திருமண விழாவிற்கு அன்புடன் அழைக்கிறோம்! உங்கள் அழைப்பிதழ்: ${inviteUrl}`,
    };
    const text = encodeURIComponent(greetings[g.preferredLanguage || "en"]);
    const cleanPhone = (g.phone ?? "").replace(/[^0-9]/g, "");
    return cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }

  async function toggleWishPin(token: string, currentPinned: boolean) {
    const res = await fetch(`/api/invites/${token}/wish`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wishPinned: !currentPinned }),
    });
    if (res.ok) {
      await loadData();
    }
  }

  function getPublicWhatsAppShareUrl() {
    const inviteUrl = `${getBaseAppUrl()}/invite/event/${eventId}`;
    const label =
      (event?.eventType ?? "WEDDING") === "WEDDING"
        ? `${event?.brideName} & ${event?.groomName}'s Wedding`
        : event?.title || "our event";
    const text = encodeURIComponent(
      `You are warmly invited to ${label}! View the invitation & RSVP here: ${inviteUrl}`
    );
    return `https://wa.me/?text=${text}`;
  }

  function copyPublicInviteLink() {
    const url = `${getBaseAppUrl()}/invite/event/${eventId}`;
    navigator.clipboard.writeText(url);
    setCopiedPublicLink(true);
    setNotice("Public group invite link copied to clipboard!");
    setTimeout(() => setCopiedPublicLink(false), 2500);
  }

  function copyInviteLink(token: string) {
    const url = `${getBaseAppUrl()}/invite/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  }

  function exportCsv() {
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Side",
      "Tier",
      "Language",
      "Opened",
      "RSVP Status",
      "Adults",
      "Kids",
      "Veg Meals",
      "Non-Veg Meals",
      "Whiskey",
      "Wine",
      "Beer",
      "Mocktails",
      "Checked In",
      "Dietary Notes",
      "Invite Link",
    ];
    const rows = guests.map((g) => [
      g.guestName,
      g.email ?? "",
      g.phone ?? "",
      g.side,
      g.inviteTier ?? "COUPLE",
      g.preferredLanguage,
      g.isOpened ? "Yes" : "No",
      g.rsvpStatus,
      String(g.adultsCount),
      String(g.kidsCount),
      String(g.vegCount ?? 0),
      String(g.nonVegCount ?? 0),
      String(g.barPreferences?.whiskey ?? 0),
      String(g.barPreferences?.wine ?? 0),
      String(g.barPreferences?.beer ?? 0),
      String(g.barPreferences?.mocktails ?? 0),
      g.checkedIn ? "Yes" : "No",
      (g.dietaryNotes ?? "").replace(/,/g, " "),
      `${getBaseAppUrl()}/invite/${g.token}`,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guests-${eventId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const metrics = useMemo(() => {
    const accepted = guests.filter((g) => g.rsvpStatus === "accepted");
    const pending = guests.filter((g) => g.rsvpStatus === "pending");
    const declined = guests.filter((g) => g.rsvpStatus === "declined");

    const confirmedAdults = accepted.reduce((s, g) => s + g.adultsCount, 0);
    const confirmedKids = accepted.reduce((s, g) => s + g.kidsCount, 0);
    const totalAllocatedSeats = guests.reduce((s, g) => s + (g.maxGuests ?? 2), 0);
    const checkedInCount = guests.filter((g) => g.checkedIn).length;

    const adultPrice = event?.pricing?.adultPlatePrice ?? 8500;
    const kidsDiscount = event?.pricing?.kidsPlateDiscountPercent ?? 50;
    const kidsPlatePrice = adultPrice * (1 - kidsDiscount / 100);
    const kidsSavings = confirmedKids * (adultPrice - kidsPlatePrice);
    const totalCateringCost =
      confirmedAdults * adultPrice + confirmedKids * kidsPlatePrice;

    const alcoholDrinkers = accepted.reduce(
      (s, g) =>
        s +
        (g.barPreferences?.whiskey ?? 0) +
        (g.barPreferences?.wine ?? 0) +
        (g.barPreferences?.beer ?? 0),
      0
    );
    const nonAlcoholicGuests = Math.max(
      0,
      confirmedAdults + confirmedKids - alcoholDrinkers
    );

    const openBarHours = event?.barPlanner?.openBarHours ?? 4;
    const drinksPerHour = event?.barPlanner?.drinksPerGuestPerHour ?? 1.5;
    const projectedTotalDrinks = Math.round(
      alcoholDrinkers * openBarHours * drinksPerHour
    );

    const wishes = guests.filter(
      (g) => g.wishMessage && g.wishMessage.trim().length > 0
    );

    return {
      acceptedCount: accepted.length,
      pendingCount: pending.length,
      declinedCount: declined.length,
      confirmedAdults,
      confirmedKids,
      totalAllocatedSeats,
      checkedInCount,
      kidsPlatePrice,
      kidsSavings,
      totalCateringCost,
      alcoholDrinkers,
      nonAlcoholicGuests,
      projectedTotalDrinks,
      wishes,
    };
  }, [guests, event]);

  const filteredGuests = guests.filter(
    (g) =>
      g.guestName.toLowerCase().includes(search.toLowerCase()) ||
      (g.email ?? "").toLowerCase().includes(search.toLowerCase()) ||
      g.token === checkinTokenParam
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading event analytics...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center">
        <p className="text-slate-300">Event not found.</p>
        <Link
          href="/dashboard"
          className="text-violet-400 hover:underline text-sm mt-2 inline-block"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const currency = event.pricing?.currency ?? "LKR";

  return (
    <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 min-w-0 max-w-full">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 min-w-0">
        <div className="min-w-0">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Events
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-white break-words">
              {event.title}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-200 border border-violet-500/30 shrink-0">
              {(event.eventType ?? "WEDDING") === "WEDDING"
                ? "Wedding"
                : event.eventType === "PARTY"
                ? "Party"
                : "Get-Together"}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 break-words">
            {(event.eventType ?? "WEDDING") === "WEDDING"
              ? `${event.brideName} & ${event.groomName}`
              : event.hostName
              ? `Hosted by ${event.hostName}`
              : "Event Host"}{" "}
            • {new Date(event.eventDate).toLocaleDateString()} •{" "}
            {event.venueName}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full lg:w-auto">
          {(event.planTier ?? "FREE_PREVIEW") === "FREE_PREVIEW" ? (
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer shadow-lg shadow-amber-500/20"
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>Unlock Package</span>
            </button>
          ) : (
            <>
              <a
                href={getPublicWhatsAppShareUrl()}
                target="_blank"
                rel="noreferrer"
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-emerald-600/20 transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Share on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={copyPublicInviteLink}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-medium text-white cursor-pointer"
              >
                {copiedPublicLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Copied Link</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" />
                    <span>Copy Public Link</span>
                  </>
                )}
              </button>
              <Link
                href={`/invite/event/${eventId}`}
                target="_blank"
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs sm:text-sm font-medium text-emerald-200"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span>Open Invite</span>
              </Link>
            </>
          )}
          <Link
            href={`/customize/${eventId}`}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-medium text-white"
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span>Customize</span>
          </Link>
          {(event.planTier ?? "FREE_PREVIEW") === "CARD_AND_DASHBOARD" && (
            <>
              <button
                type="button"
                onClick={handleSendReminders}
                disabled={reminding}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-medium text-white cursor-pointer disabled:opacity-60"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{reminding ? "Sending..." : "Reminders"}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddGuest(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs sm:text-sm font-semibold text-white cursor-pointer"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Add Guest</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Package Tier Status / Upsell Banners */}
      {(event.planTier ?? "FREE_PREVIEW") === "FREE_PREVIEW" && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-violet-500/10 to-indigo-500/15 border border-amber-500/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" />
              Free Preview Mode — Watermarked
            </div>
            <p className="text-sm text-white font-semibold">
              Unlock Card Only (LKR 1,500) or Card + Smart RSVP Dashboard (LKR 2,500) to remove the watermark and share with guests.
            </p>
            {pendingOrderRef && (
              <p className="text-xs text-amber-200 flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5" />
                Bank transfer slip ({pendingOrderRef}) is pending admin approval.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="shrink-0 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
          >
            Unlock Package
          </button>
        </div>
      )}

      {(event.planTier ?? "FREE_PREVIEW") === "CARD_ONLY" && (
        <div className="rounded-2xl bg-gradient-to-r from-violet-600/20 via-indigo-600/15 to-pink-600/15 border border-violet-500/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-violet-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Card Only Plan Active — Watermark Removed
            </div>
            <p className="text-sm text-white font-semibold">
              Upgrade to Smart RSVP Dashboard (LKR 1,000) to enable the RSVP form on your card, QR entry passes, and catering/bar analytics.
            </p>
            {pendingOrderRef && (
              <p className="text-xs text-amber-200 flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5" />
                Upgrade slip ({pendingOrderRef}) is pending admin approval.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="shrink-0 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm cursor-pointer shadow-lg shadow-violet-600/25"
          >
            Upgrade for LKR 1,000
          </button>
        </div>
      )}

      {notice && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-sm text-emerald-300 flex items-center justify-between">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Kids Plate Discount & Bar Planner KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
        <div className="min-w-0 rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1 text-slate-400 text-[11px] sm:text-xs uppercase font-medium">
            <span className="truncate">Confirmed</span>
            <QrCode className="w-4 h-4 text-violet-400 shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-bold text-white mt-1.5 sm:mt-2">
            {metrics.confirmedAdults + metrics.confirmedKids} /{" "}
            <span className="text-sm sm:text-base text-slate-400">
              {metrics.totalAllocatedSeats}
            </span>
          </p>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
            {metrics.checkedInCount} checked in
          </p>
        </div>

        <div className="min-w-0 rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1 text-slate-400 text-[11px] sm:text-xs uppercase font-medium">
            <span className="truncate">Kids Discount</span>
            <Baby className="w-4 h-4 text-pink-400 shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-bold text-pink-300 mt-1.5 sm:mt-2">
            {metrics.confirmedKids} Kids{" "}
            <span className="text-xs sm:text-sm font-semibold">
              ({event.pricing.kidsPlateDiscountPercent}% off)
            </span>
          </p>
          <p className="text-[11px] sm:text-xs text-emerald-400 mt-1 truncate">
            Saves {currency} {metrics.kidsSavings.toLocaleString()}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1 text-slate-400 text-[11px] sm:text-xs uppercase font-medium">
            <span className="truncate">Est. Catering</span>
            <span className="text-violet-300 font-semibold shrink-0">{currency}</span>
          </div>
          <p className="text-lg sm:text-2xl font-bold text-white mt-1.5 sm:mt-2 truncate">
            {currency} {metrics.totalCateringCost.toLocaleString()}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-1 truncate">
            A: {event.pricing.adultPlatePrice.toLocaleString()} | K:{" "}
            {metrics.kidsPlatePrice.toLocaleString()}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1 text-slate-400 text-[11px] sm:text-xs uppercase font-medium">
            <span className="truncate">Bar Planner</span>
            <Wine className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-bold text-amber-300 mt-1.5 sm:mt-2">
            {metrics.alcoholDrinkers} Drinkers
          </p>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-1 truncate">
            {metrics.nonAlcoholicGuests} Soft • ~{metrics.projectedTotalDrinks} drinks
          </p>
        </div>
      </div>

      {/* Recharts Analytics */}
      <EventAnalyticsCharts
        rsvpData={[
          { name: "Accepted", value: metrics.acceptedCount, color: "#10b981" },
          { name: "Pending", value: metrics.pendingCount, color: "#f59e0b" },
          { name: "Declined", value: metrics.declinedCount, color: "#ef4444" },
        ]}
        plateData={[
          { category: "Adults", count: metrics.confirmedAdults },
          { category: "Kids", count: metrics.confirmedKids },
        ]}
        barData={[
          { drink: "Alcoholic (Drinkers)", servings: metrics.alcoholDrinkers },
          { drink: "Non-Alcoholic / Soft", servings: metrics.nonAlcoholicGuests },
        ]}
      />

      {/* Guest List & QR Check-in */}
      <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 sm:p-6 space-y-4 min-w-0 max-w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-base sm:text-lg font-bold text-white">
            Guest Invites &amp; QR Check-in ({guests.length})
          </h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search guests..."
                className="w-full sm:w-56 pl-9 pr-3 py-2 min-h-[42px] rounded-xl bg-white/5 border border-white/10 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Mobile Guest Cards (< md) */}
        <div className="md:hidden grid grid-cols-1 gap-3">
          {filteredGuests.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No guests yet. Click &ldquo;Add Guest&rdquo; to generate a unique invite link.
            </div>
          ) : (
            filteredGuests.map((g) => {
              const confirmedTotal = g.adultsCount + g.kidsCount;
              const maxG = g.maxGuests ?? 2;
              return (
                <div
                  key={g._id}
                  className={`rounded-xl border p-3.5 space-y-3 min-w-0 ${
                    g.token === checkinTokenParam
                      ? "bg-violet-500/15 border-violet-500/40"
                      : "bg-white/[0.02] border-white/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-white text-sm truncate">
                        {g.guestName}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {g.email || g.phone || "No contact"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                        g.rsvpStatus === "accepted"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : g.rsvpStatus === "declined"
                          ? "bg-red-500/15 text-red-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {g.rsvpStatus}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 bg-white/[0.02] rounded-lg px-3 py-2 border border-white/5">
                    <span className="uppercase">
                      {g.side} • {g.preferredLanguage} • {g.inviteTier ?? "COUPLE"}
                    </span>
                    <span>
                      <strong className="text-white">
                        {g.rsvpStatus === "pending" ? "—" : confirmedTotal}
                      </strong>{" "}
                      / {maxG} ({g.adultsCount}A / {g.kidsCount}K)
                    </span>
                  </div>

                  <div className="space-y-2">
                    <a
                      href={getWhatsAppShareUrl(g)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Send on WhatsApp</span>
                    </a>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => copyInviteLink(g.token)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 cursor-pointer"
                      >
                        {copiedToken === g.token ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 shrink-0" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCheckIn(g.token, g.checkedIn)}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                          g.checkedIn
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{g.checkedIn ? "Checked In" : "Check In"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Guest Table (md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-slate-400">
                <th className="py-3 pr-4">Guest</th>
                <th className="py-3 pr-4">Side / Lang</th>
                <th className="py-3 pr-4">RSVP</th>
                <th className="py-3 pr-4">Plates (A / K)</th>
                <th className="py-3 pr-4">QR Check-in</th>
                <th className="py-3 text-right">Invite Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No guests yet. Click &ldquo;Add Guest&rdquo; to generate a unique invite link.
                  </td>
                </tr>
              ) : (
                filteredGuests.map((g) => (
                  <tr
                    key={g._id}
                    className={
                      g.token === checkinTokenParam ? "bg-violet-500/15" : ""
                    }
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-white">{g.guestName}</p>
                      <p className="text-xs text-slate-400">
                        {g.email || g.phone || "No contact"}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-300 uppercase">
                      <div>
                        {g.side} • {g.preferredLanguage}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {g.inviteTier ?? "COUPLE"}
                        {g.isOpened && (
                          <span className="ml-1.5 inline-flex items-center gap-0.5 text-emerald-400">
                            <Eye className="w-3 h-3" /> Opened
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          g.rsvpStatus === "accepted"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : g.rsvpStatus === "declined"
                            ? "bg-red-500/15 text-red-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {g.rsvpStatus}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">
                      {(() => {
                        const confirmedTotal = g.adultsCount + g.kidsCount;
                        const maxG = g.maxGuests ?? 2;
                        const diff = maxG - confirmedTotal;
                        return (
                          <div className="space-y-0.5">
                            <div>
                              <span className="font-semibold text-white">
                                {g.rsvpStatus === "pending" ? "—" : confirmedTotal}
                              </span>{" "}
                              / {maxG}{" "}
                              <span className="text-xs text-slate-400">
                                ({g.adultsCount}A / {g.kidsCount}K)
                              </span>
                            </div>
                            {g.rsvpStatus === "accepted" && diff > 0 && (
                              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                -{diff} reduced
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => toggleCheckIn(g.token, g.checkedIn)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          g.checkedIn
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {g.checkedIn ? "Checked In" : "Check In"}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyInviteLink(g.token)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
                        >
                          {copiedToken === g.token ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy URL
                            </>
                          )}
                        </button>
                        <a
                          href={getWhatsAppShareUrl(g)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-xs text-emerald-300"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                        <Link
                          href={`/invite/${g.token}`}
                          target="_blank"
                          className="text-xs text-violet-400 hover:underline"
                        >
                          Open
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wishes Wall */}
      {event.wishesWallEnabled && (
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-pink-400" />
            <h2 className="text-lg font-bold text-white">
              Wishes Wall ({metrics.wishes.length})
            </h2>
          </div>
          {metrics.wishes.length === 0 ? (
            <p className="text-sm text-slate-400">
              No wishes submitted yet. Guests can post blessings when they RSVP.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {metrics.wishes.map((w) => (
                <div
                  key={w._id}
                  className={`rounded-xl border p-4 ${
                    w.wishPinned
                      ? "bg-pink-500/10 border-pink-500/40"
                      : "bg-white/[0.03] border-white/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-slate-200 italic">
                      &ldquo;{w.wishMessage}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleWishPin(w.token, Boolean(w.wishPinned))}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer shrink-0 ${
                        w.wishPinned
                          ? "bg-pink-500/25 text-pink-200"
                          : "bg-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      <Pin className="w-3 h-3" />
                      {w.wishPinned ? "Pinned" : "Pin"}
                    </button>
                  </div>
                  <p className="text-xs text-pink-300 font-semibold mt-2">
                    — {w.guestName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Guest Modal */}
      {showAddGuest && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-[calc(100vw-1.5rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl bg-slate-900 border border-white/10 p-4 sm:p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4">
              Add Guest Invitation
            </h2>
            <form onSubmit={handleAddGuest} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Guest / Family Name
                </label>
                <input
                  required
                  value={guestForm.guestName}
                  onChange={(e) =>
                    setGuestForm({ ...guestForm, guestName: e.target.value })
                  }
                  placeholder="Mr. & Mrs. Silva"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-base sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={guestForm.email}
                    onChange={(e) =>
                      setGuestForm({ ...guestForm, email: e.target.value })
                    }
                    placeholder="guest@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    WhatsApp Phone
                  </label>
                  <input
                    value={guestForm.phone}
                    onChange={(e) =>
                      setGuestForm({ ...guestForm, phone: e.target.value })
                    }
                    placeholder="94771234567"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-base sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Party Type
                  </label>
                  <select
                    value={guestForm.inviteTier}
                    onChange={(e) => {
                      const tier = e.target.value as
                        | "SINGLE"
                        | "COUPLE"
                        | "FULL_FAMILY";
                      const defaults = { SINGLE: 1, COUPLE: 2, FULL_FAMILY: 6 };
                      setGuestForm({
                        ...guestForm,
                        inviteTier: tier,
                        maxGuests: defaults[tier],
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-base sm:text-sm"
                  >
                    <option value="SINGLE">SINGLE (1)</option>
                    <option value="COUPLE">COUPLE (2)</option>
                    <option value="FULL_FAMILY">FULL_FAMILY (6)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Max Party Size
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={guestForm.maxGuests}
                    onChange={(e) =>
                      setGuestForm({
                        ...guestForm,
                        maxGuests: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-base sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Side
                  </label>
                  <select
                    value={guestForm.side}
                    onChange={(e) =>
                      setGuestForm({
                        ...guestForm,
                        side: e.target.value as "bride" | "groom" | "both",
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-base sm:text-sm"
                  >
                    <option value="bride">Bride</option>
                    <option value="groom">Groom</option>
                    <option value="both">Both</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Invite Language
                  </label>
                  <select
                    value={guestForm.preferredLanguage}
                    onChange={(e) =>
                      setGuestForm({
                        ...guestForm,
                        preferredLanguage: e.target.value as
                          | "en"
                          | "si"
                          | "ta",
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-base sm:text-sm"
                  >
                    <option value="en">English (EN)</option>
                    <option value="si">Sinhala (සිංහල)</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={guestForm.sendEmail}
                  onChange={(e) =>
                    setGuestForm({ ...guestForm, sendEmail: e.target.checked })
                  }
                  className="rounded border-white/20"
                />
                Send invitation email automatically (if email provided)
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddGuest(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingGuest}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {addingGuest && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Guest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PackageCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        eventId={eventId}
        currentPlanTier={event.planTier ?? "FREE_PREVIEW"}
        onSuccess={({ message }) => {
          setNotice(message);
          loadData();
        }}
      />
    </div>
  );
}
