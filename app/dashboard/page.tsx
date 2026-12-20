"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Calendar,
  MapPin,
  Users,
  Sliders,
  BarChart3,
  Loader2,
  Heart,
  Trash2,
  X,
} from "lucide-react";
import TimeSelector from "@/components/ui/TimeSelector";
import VenueSelector from "@/components/VenueSelector";

interface WeddingEventSummary {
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
  status: string;
  stats: {
    totalInvites: number;
    accepted: number;
    declined: number;
    pending: number;
    totalAdults: number;
    totalKids: number;
  };
}

const CATEGORY_META = {
  WEDDING: {
    badge: "Wedding",
    modalTitle: "Create Wedding Invitation",
    modalSubtitle:
      "Design a trilingual wedding invite with Couple details, Kids plate discounts, and Bar planner.",
    titleLabel: "Event Title",
    hostLabel: "Couple",
  },
  PARTY: {
    badge: "Party",
    modalTitle: "Create Party Invitation",
    modalSubtitle:
      "Ideal for birthdays, anniversaries, and private celebrations with smart RSVP & QR entry.",
    titleLabel: "Event Title",
    hostLabel: "Host / Guest of Honor Name",
  },
  GET_TOGETHER: {
    badge: "Get-Together",
    modalTitle: "Create Get-Together Invitation",
    modalSubtitle:
      "Tailored for batch reunions, family gatherings, and corporate meetups.",
    titleLabel: "Gathering / Reunion Title",
    hostLabel: "Organizer / Group Name",
  },
} as const;

export default function DashboardPage() {
  const [events, setEvents] = useState<WeddingEventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<WeddingEventSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [form, setForm] = useState({
    eventType: "WEDDING" as "WEDDING" | "PARTY" | "GET_TOGETHER",
    title: "",
    hostName: "",
    brideName: "",
    groomName: "",
    eventDate: "",
    eventTime: "10:30 AM",
    venueName: "",
    venueAddress: "",
    venueMapUrl: "",
    defaultLanguage: "en" as "en" | "si" | "ta",
  });

  async function fetchEvents() {
    try {
      const res = await fetch("/api/weddings");
      const data = await res.json();
      if (res.ok) {
        setEvents(data.events ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCreating(true);
    try {
      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create event");
        setCreating(false);
        return;
      }
      setShowModal(false);
      setForm({
        eventType: "WEDDING",
        title: "",
        hostName: "",
        brideName: "",
        groomName: "",
        eventDate: "",
        eventTime: "10:30 AM",
        venueName: "",
        venueAddress: "",
        venueMapUrl: "",
        defaultLanguage: "en",
      });
      await fetchEvents();
    } catch {
      setError("Network error while creating event");
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/weddings/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({
          type: "error",
          text: data.error ?? "Failed to delete event",
        });
        return;
      }
      setEvents((prev) => prev.filter((ev) => ev._id !== deleteTarget._id));
      setToast({
        type: "success",
        text: `"${deleteTarget.title}" and its guest invites were deleted.`,
      });
      setDeleteTarget(null);
    } catch {
      setToast({
        type: "error",
        text: "Network error while deleting event",
      });
    } finally {
      setDeleting(false);
    }
  }

  const totalInvites = events.reduce((acc, e) => acc + e.stats.totalInvites, 0);
  const totalConfirmedGuests = events.reduce(
    (acc, e) => acc + e.stats.totalAdults + e.stats.totalKids,
    0
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-extrabold text-white">
            Event &amp; Invitation Dashboard
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Manage Weddings, Parties, and Get-Togethers with trilingual invites, QR check-ins, and hospitality planning.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Event
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-3 border ${
            toast.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Active Events
          </p>
          <p className="text-3xl font-bold text-white mt-2">{events.length}</p>
        </div>
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Total Guest Invites
          </p>
          <p className="text-3xl font-bold text-violet-400 mt-2">
            {totalInvites}
          </p>
        </div>
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Confirmed Headcount
          </p>
          <p className="text-3xl font-bold text-emerald-400 mt-2">
            {totalConfirmedGuests}
          </p>
        </div>
      </div>

      {/* Event List */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading your events...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.02] border border-dashed border-white/15 p-12 text-center">
          <Heart className="w-10 h-10 text-pink-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">
            Create your first event invitation
          </h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mt-1 mb-6">
            Set up a trilingual (EN / සිංහල / தமிழ்) digital invite for a Wedding, Party, or Get-Together with smart RSVPs and unique QR passes.
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => (
            <div
              key={ev._id}
              className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex flex-col justify-between gap-5 hover:border-violet-500/40 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 mb-2">
                      {CATEGORY_META[ev.eventType ?? "WEDDING"].badge} •{" "}
                      {ev.defaultLanguage.toUpperCase()}
                    </span>
                    <h2 className="text-xl font-bold text-white">
                      {ev.title}
                    </h2>
                    <p className="text-sm text-pink-300 font-medium mt-0.5">
                      {(ev.eventType ?? "WEDDING") === "WEDDING"
                        ? `${ev.brideName} & ${ev.groomName}`
                        : ev.hostName
                        ? `Hosted by ${ev.hostName}`
                        : ev.venueName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(ev)}
                    aria-label={`Delete ${ev.title}`}
                    title="Delete event"
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 space-y-1.5 text-sm text-slate-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-violet-400" />
                    <span>
                      {new Date(ev.eventDate).toLocaleDateString()} •{" "}
                      {ev.eventTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-violet-400" />
                    <span>{ev.venueName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-violet-400" />
                    <span>
                      {ev.stats.accepted} accepted / {ev.stats.totalInvites}{" "}
                      invited ({ev.stats.totalAdults} adults,{" "}
                      {ev.stats.totalKids} kids)
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
                <Link
                  href={`/dashboard/${ev._id}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
                >
                  <BarChart3 className="w-4 h-4" />
                  Manage &amp; Analytics
                </Link>
                <Link
                  href={`/customize/${ev._id}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-sm font-medium transition-colors"
                >
                  <Sliders className="w-4 h-4" />
                  Customize
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Event Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-[calc(100vw-1.5rem)] max-w-lg rounded-2xl bg-slate-900 border border-white/10 p-4 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-1">
              {CATEGORY_META[form.eventType].modalTitle}
            </h2>
            <p className="text-sm text-slate-400 mb-5">
              {CATEGORY_META[form.eventType].modalSubtitle}
            </p>

            {error && (
              <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-sm text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Event Category
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "WEDDING", label: "Wedding" },
                      { id: "PARTY", label: "Party" },
                      { id: "GET_TOGETHER", label: "Get-Together" },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setForm({ ...form, eventType: cat.id })}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        form.eventType === cat.id
                          ? "bg-violet-600/25 border-violet-400 text-white"
                          : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {CATEGORY_META[form.eventType].titleLabel}
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder={
                    form.eventType === "WEDDING"
                      ? "Kasun & Nethmi's Wedding"
                      : form.eventType === "PARTY"
                      ? "Nethmi's 25th Birthday Bash"
                      : "Royal College Batch 2016 Reunion"
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              {form.eventType === "WEDDING" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Bride Name
                    </label>
                    <input
                      required
                      value={form.brideName}
                      onChange={(e) =>
                        setForm({ ...form, brideName: e.target.value })
                      }
                      placeholder="Nethmi"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Groom Name
                    </label>
                    <input
                      required
                      value={form.groomName}
                      onChange={(e) =>
                        setForm({ ...form, groomName: e.target.value })
                      }
                      placeholder="Kasun"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {CATEGORY_META[form.eventType].hostLabel}
                  </label>
                  <input
                    required
                    value={form.hostName}
                    onChange={(e) =>
                      setForm({ ...form, hostName: e.target.value })
                    }
                    placeholder={
                      form.eventType === "PARTY"
                        ? "Nethmi Silva"
                        : "Batch 2016 Organizing Committee"
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) =>
                      setForm({ ...form, eventDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <TimeSelector
                  label="Event Time"
                  value={form.eventTime}
                  onChange={(val) => setForm({ ...form, eventTime: val })}
                />
              </div>

              <VenueSelector
                required
                venueName={form.venueName}
                venueMapUrl={form.venueMapUrl}
                onSelect={({ venueName, venueMapUrl }) =>
                  setForm({ ...form, venueName, venueMapUrl })
                }
              />

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Google Maps URL (auto-filled on hotel selection)
                </label>
                <input
                  value={form.venueMapUrl}
                  onChange={(e) =>
                    setForm({ ...form, venueMapUrl: e.target.value })
                  }
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Default Language
                </label>
                <select
                  value={form.defaultLanguage}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      defaultLanguage: e.target.value as "en" | "si" | "ta",
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  <option value="en">English (EN)</option>
                  <option value="si">Sinhala (සිංහල)</option>
                  <option value="ta">Tamil (தமிழ்)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-[calc(100vw-1.5rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-slate-900 border border-white/10 p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Delete Event?
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  Delete{" "}
                  <span className="font-semibold text-white">
                    {deleteTarget.title}
                  </span>{" "}
                  and all associated guest invites? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/5 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
