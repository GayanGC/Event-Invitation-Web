"use client";

import { useState } from "react";
import {
  X,
  Check,
  CreditCard,
  Landmark,
  Sparkles,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import type { EventPlanTier } from "@/models/WeddingEvent";
import type { PaymentMethod, PaymentPackageType } from "@/models/PaymentOrder";

interface PackageCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
  currentPlanTier: EventPlanTier;
  onSuccess: (result: {
    planTier: EventPlanTier;
    status: "APPROVED" | "PENDING";
    message: string;
  }) => void;
}

export default function PackageCheckoutModal({
  isOpen,
  onClose,
  eventId,
  currentPlanTier,
  onSuccess,
}: PackageCheckoutModalProps) {
  const isUpgradeOnly = currentPlanTier === "CARD_ONLY";

  const [packageType, setPackageType] = useState<PaymentPackageType>(
    isUpgradeOnly ? "DASHBOARD_UPGRADE" : "CARD_AND_DASHBOARD"
  );
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("ONLINE_CARD");
  const [slipReference, setSlipReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const amountLkr =
    packageType === "CARD_ONLY"
      ? 1500
      : packageType === "CARD_AND_DASHBOARD"
      ? 2500
      : 1000;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          packageType,
          paymentMethod,
          slipReference: paymentMethod === "BANK_TRANSFER" ? slipReference : "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Checkout failed. Please try again.");
        return;
      }
      onSuccess({
        planTier: json.planTier,
        status: json.order.status,
        message: json.message,
      });
      onClose();
    } catch {
      setError("Network error during checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-[calc(100vw-1.5rem)] max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-slate-900 border border-white/15 p-4 sm:p-6 shadow-2xl space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout modal"
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            {isUpgradeOnly
              ? "Upgrade Your Event"
              : "Choose Your EventFlow Package"}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            {isUpgradeOnly
              ? "Upgrade to Smart RSVP Dashboard"
              : "Remove Watermark & Activate Sharing"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {isUpgradeOnly
              ? "Add the interactive RSVP form, guest headcount tracker, QR entry passes, and catering planner to your clean card."
              : "Choose whether you only want the luxury shareable/printable digital card, or the full Smart RSVP & Event Dashboard."}
          </p>
        </div>

        {/* Package Selection */}
        {isUpgradeOnly ? (
          <div className="rounded-2xl border-2 border-violet-500 bg-violet-500/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-white">
                  Smart RSVP Dashboard Upgrade
                </p>
                <p className="text-xs text-slate-300">
                  Unlocks RSVP form on your card + full host dashboard
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-extrabold text-white">LKR 1,000</p>
                <p className="text-[11px] text-violet-300">One-time upgrade</p>
              </div>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-200">
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Interactive RSVP form on invite
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                QR entry passes &amp; check-in
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Veg / Non-Veg &amp; Bar Planner
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Live Wishes Wall &amp; CSV Export
              </li>
            </ul>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Card Only */}
            <button
              type="button"
              onClick={() => setPackageType("CARD_ONLY")}
              className={`text-left rounded-2xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between ${
                packageType === "CARD_ONLY"
                  ? "border-violet-500 bg-violet-500/10"
                  : "border-white/10 bg-white/[0.02] hover:border-white/25"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Card Only
                  </span>
                  <span className="text-lg font-extrabold text-white">
                    LKR 1,500
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Best if you just want a watermark-free luxury card to share on WhatsApp or print.
                </p>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Watermark-free HD card &amp; print
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Tap-to-open wax seal &amp; music
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Google Maps, countdown &amp; dress code
                  </li>
                  <li className="text-[11px] text-slate-400 pt-1">
                    • RSVP form &amp; guest tracker hidden
                  </li>
                </ul>
              </div>
            </button>

            {/* Card + Smart RSVP Dashboard */}
            <button
              type="button"
              onClick={() => setPackageType("CARD_AND_DASHBOARD")}
              className={`relative text-left rounded-2xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between ${
                packageType === "CARD_AND_DASHBOARD"
                  ? "border-violet-500 bg-violet-500/15"
                  : "border-white/10 bg-white/[0.02] hover:border-white/25"
              }`}
            >
              <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-600 text-[10px] font-bold uppercase tracking-wider text-white">
                Most Popular
              </span>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-300">
                    Card + Smart RSVP
                  </span>
                  <span className="text-lg font-extrabold text-white">
                    LKR 2,500
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Everything in Card Only, plus the full RSVP form &amp; catering/guest analytics dashboard.
                </p>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Watermark-free card + RSVP form
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Personal &amp; public QR entry passes
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Adults/Kids, Veg/Non-Veg &amp; Bar stats
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Wishes Wall, Reminders &amp; CSV Export
                  </li>
                </ul>
              </div>
            </button>
          </div>
        )}

        {/* Payment Method */}
        <form onSubmit={handleCheckout} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
              Payment Method
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("ONLINE_CARD")}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                  paymentMethod === "ONLINE_CARD"
                    ? "border-emerald-500 bg-emerald-500/10 text-white"
                    : "border-white/10 bg-white/5 text-slate-300"
                }`}
              >
                <CreditCard className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Instant Online Unlock</p>
                  <p className="text-[11px] text-slate-400">
                    Visa / Mastercard — unlocks immediately
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("BANK_TRANSFER")}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                  paymentMethod === "BANK_TRANSFER"
                    ? "border-amber-500 bg-amber-500/10 text-white"
                    : "border-white/10 bg-white/5 text-slate-300"
                }`}
              >
                <Landmark className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Bank Transfer Slip</p>
                  <p className="text-[11px] text-slate-400">
                    Sampath / Commercial Bank — admin verified
                  </p>
                </div>
              </button>
            </div>
          </div>

          {paymentMethod === "BANK_TRANSFER" && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4 space-y-3">
              <div className="text-xs text-amber-200 space-y-1">
                <p className="font-semibold">Bank Transfer Instructions:</p>
                <p>
                  Sampath Bank • Acc: <span className="font-mono font-bold">1045 5298 3310</span> • EventFlow LK • Amount:{" "}
                  <span className="font-bold">LKR {amountLkr.toLocaleString()}</span>
                </p>
              </div>
              <input
                required
                value={slipReference}
                onChange={(e) => setSlipReference(e.target.value)}
                placeholder="Enter Bank Transfer Reference / Slip No. (e.g. TXN-88421)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-amber-500/30 text-xs sm:text-sm text-white"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xl shadow-violet-600/25 cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            {paymentMethod === "ONLINE_CARD"
              ? `Pay LKR ${amountLkr.toLocaleString()} & Unlock Now`
              : `Submit Slip Reference (LKR ${amountLkr.toLocaleString()})`}
          </button>
        </form>
      </div>
    </div>
  );
}
