"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  CalendarDays,
  Banknote,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import type { EventPlanTier } from "@/models/WeddingEvent";

interface AdminOverview {
  stats: {
    totalUsers: number;
    totalEvents: number;
    approvedRevenueLkr: number;
    pendingOrdersCount: number;
  };
  users: {
    _id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
  }[];
  events: {
    _id: string;
    title: string;
    eventType: string;
    planTier: EventPlanTier;
    eventDate: string;
    venueName: string;
    host: { _id: string; name: string; email: string } | null;
  }[];
  orders: {
    _id: string;
    packageType: string;
    amountLkr: number;
    paymentMethod: string;
    slipReference: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    createdAt: string;
    user: { name: string; email: string } | null;
    event: { _id: string; title: string; planTier: string } | null;
  }[];
}

export default function AdminPortalPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "events" | "users">("orders");

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview");
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to load admin overview");
        return;
      }
      setData(json);
    } catch {
      setError("Network error loading admin data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function fetchInitial() {
      try {
        const res = await fetch("/api/admin/overview");
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error ?? "Failed to load admin overview");
          return;
        }
        setData(json);
      } catch {
        if (!cancelled) {
          setError("Network error loading admin data");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    void fetchInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleOrderAction(orderId: string, action: "APPROVE" | "REJECT") {
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleSetPlanTier(eventId: string, planTier: EventPlanTier) {
    setBusyId(eventId);
    try {
      const res = await fetch(`/api/admin/events/${eventId}/plan`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planTier }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl bg-red-500/10 border border-red-500/30 p-6 text-center space-y-3">
          <p className="text-sm text-red-300">{error || "Access denied"}</p>
          <Link
            href="/dashboard"
            className="inline-block px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              Admin Control Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              EventFlow SaaS Operations
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white self-start"
          >
            Customer Dashboard
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
            <div className="flex items-center justify-between text-xs uppercase text-slate-400">
              <span>Approved Revenue</span>
              <Banknote className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-emerald-300 mt-2">
              LKR {data.stats.approvedRevenueLkr.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
            <div className="flex items-center justify-between text-xs uppercase text-slate-400">
              <span>Pending Bank Slips</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold text-amber-300 mt-2">
              {data.stats.pendingOrdersCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
            <div className="flex items-center justify-between text-xs uppercase text-slate-400">
              <span>Total Events</span>
              <CalendarDays className="w-4 h-4 text-violet-400" />
            </div>
            <p className="text-2xl font-bold text-white mt-2">
              {data.stats.totalEvents}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
            <div className="flex items-center justify-between text-xs uppercase text-slate-400">
              <span>Registered Users</span>
              <Users className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-2xl font-bold text-white mt-2">
              {data.stats.totalUsers}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/10 pb-3">
          {(
            [
              { id: "orders", label: `Payment Orders (${data.orders.length})` },
              { id: "events", label: `Events & Plans (${data.events.length})` },
              { id: "users", label: `Users (${data.users.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                tab === item.id
                  ? "bg-violet-600 text-white"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Orders */}
        {tab === "orders" && (
          <>
            {/* Mobile Orders Cards */}
            <div className="md:hidden grid grid-cols-1 gap-3">
              {data.orders.length === 0 ? (
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-center text-slate-400 text-sm">
                  No payment orders yet.
                </div>
              ) : (
                data.orders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-white text-sm truncate">
                          {order.user?.name || "—"}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {order.user?.email || ""}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          order.status === "APPROVED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : order.status === "REJECTED"
                            ? "bg-red-500/20 text-red-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div className="text-xs space-y-1 bg-white/[0.02] rounded-xl p-3 border border-white/5">
                      <p className="text-white font-medium truncate">
                        Event: {order.event?.title || "—"}
                      </p>
                      <div className="flex items-center justify-between gap-2 text-slate-300">
                        <span className="font-mono text-violet-300">
                          {order.packageType}
                        </span>
                        <span className="font-semibold text-white">
                          LKR {order.amountLkr.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-400">
                        {order.paymentMethod}
                        {order.slipReference ? ` • Ref: ${order.slipReference}` : ""}
                      </p>
                    </div>

                    {order.status === "PENDING" ? (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={busyId === order._id}
                          onClick={() =>
                            handleOrderAction(order._id, "APPROVE")
                          }
                          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === order._id}
                          onClick={() =>
                            handleOrderAction(order._id, "REJECT")
                          }
                          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl bg-red-600/80 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-4 h-4 shrink-0" />
                          Reject
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 text-right">
                        Processed
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Desktop Orders Table */}
            <div className="hidden md:block rounded-2xl bg-white/[0.03] border border-white/10 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-white/10 text-slate-400 uppercase text-[11px]">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Event</th>
                  <th className="p-4">Package</th>
                  <th className="p-4">Method / Slip</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.orders.map((order) => (
                  <tr key={order._id} className="hover:bg-white/[0.02]">
                    <td className="p-4">
                      <p className="font-semibold text-white">
                        {order.user?.name || "—"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {order.user?.email || ""}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="text-white">{order.event?.title || "—"}</p>
                    </td>
                    <td className="p-4 font-mono text-xs text-violet-300">
                      {order.packageType}
                    </td>
                    <td className="p-4">
                      <p className="text-xs text-slate-200">
                        {order.paymentMethod}
                      </p>
                      {order.slipReference && (
                        <p className="text-xs font-mono text-amber-300">
                          Ref: {order.slipReference}
                        </p>
                      )}
                    </td>
                    <td className="p-4 font-semibold text-white">
                      LKR {order.amountLkr.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          order.status === "APPROVED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : order.status === "REJECTED"
                            ? "bg-red-500/20 text-red-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {order.status === "PENDING" ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() =>
                              handleOrderAction(order._id, "APPROVE")
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() =>
                              handleOrderAction(order._id, "REJECT")
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
                {data.orders.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-8 text-center text-slate-400 text-sm"
                    >
                      No payment orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Events & Plan Tier */}
        {tab === "events" && (
          <>
            {/* Mobile Events Cards */}
            <div className="md:hidden grid grid-cols-1 gap-3">
              {data.events.map((ev) => (
                <div
                  key={ev._id}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3 min-w-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-white text-sm truncate">
                        {ev.title}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {ev.eventType} • {new Date(ev.eventDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Link
                      href={`/invite/event/${ev._id}`}
                      target="_blank"
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-500/15 text-xs text-violet-300 hover:text-violet-200"
                    >
                      View <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="text-xs text-slate-300 space-y-0.5">
                    <p className="truncate">
                      Host: {ev.host?.name || "—"} ({ev.host?.email || ""})
                    </p>
                    <p className="text-slate-400 truncate">{ev.venueName}</p>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Plan Tier (Manual Override)
                    </label>
                    <select
                      aria-label={`Plan tier for ${ev.title}`}
                      disabled={busyId === ev._id}
                      value={ev.planTier}
                      onChange={(e) =>
                        handleSetPlanTier(
                          ev._id,
                          e.target.value as EventPlanTier
                        )
                      }
                      className="w-full px-3 py-2 min-h-[42px] rounded-xl bg-slate-900 border border-white/15 text-base sm:text-xs text-white cursor-pointer"
                    >
                      <option value="FREE_PREVIEW">FREE_PREVIEW</option>
                      <option value="CARD_ONLY">CARD_ONLY</option>
                      <option value="CARD_AND_DASHBOARD">
                        CARD_AND_DASHBOARD
                      </option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Events Table */}
            <div className="hidden md:block rounded-2xl bg-white/[0.03] border border-white/10 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-white/10 text-slate-400 uppercase text-[11px]">
                <tr>
                  <th className="p-4">Event</th>
                  <th className="p-4">Host</th>
                  <th className="p-4">Date &amp; Venue</th>
                  <th className="p-4">Plan Tier (Manual Override)</th>
                  <th className="p-4 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-white/[0.02]">
                    <td className="p-4">
                      <p className="font-semibold text-white">{ev.title}</p>
                      <p className="text-[11px] text-slate-400">
                        {ev.eventType}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="text-slate-200">{ev.host?.name || "—"}</p>
                      <p className="text-xs text-slate-400">
                        {ev.host?.email || ""}
                      </p>
                    </td>
                    <td className="p-4 text-xs text-slate-300">
                      <p>{new Date(ev.eventDate).toLocaleDateString()}</p>
                      <p className="text-slate-400">{ev.venueName}</p>
                    </td>
                    <td className="p-4">
                      <select
                        aria-label={`Plan tier for ${ev.title}`}
                        disabled={busyId === ev._id}
                        value={ev.planTier}
                        onChange={(e) =>
                          handleSetPlanTier(
                            ev._id,
                            e.target.value as EventPlanTier
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white cursor-pointer"
                      >
                        <option value="FREE_PREVIEW">FREE_PREVIEW</option>
                        <option value="CARD_ONLY">CARD_ONLY</option>
                        <option value="CARD_AND_DASHBOARD">
                          CARD_AND_DASHBOARD
                        </option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/invite/event/${ev._id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
                      >
                        View <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Users */}
        {tab === "users" && (
          <>
            {/* Mobile Users Cards */}
            <div className="md:hidden grid grid-cols-1 gap-3">
              {data.users.map((u) => (
                <div
                  key={u._id}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between gap-3 min-w-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-sm truncate">
                      {u.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{u.email}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Joined {new Date(u.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      u.role === "ADMIN"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {u.role || "CUSTOMER"}
                  </span>
                </div>
              ))}
            </div>

            {/* Desktop Users Table */}
            <div className="hidden md:block rounded-2xl bg-white/[0.03] border border-white/10 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-white/10 text-slate-400 uppercase text-[11px]">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.users.map((u) => (
                  <tr key={u._id} className="hover:bg-white/[0.02]">
                    <td className="p-4 font-semibold text-white">{u.name}</td>
                    <td className="p-4 text-slate-300">{u.email}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          u.role === "ADMIN"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-white/10 text-slate-300"
                        }`}
                      >
                        {u.role || "CUSTOMER"}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
    </div>
  );
}
