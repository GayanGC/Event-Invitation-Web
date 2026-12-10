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

export default function DashboardPage() {
  const [events, setEvents] = useState<WeddingEventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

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

  const totalInvites = events.reduce((acc, e) => acc + e.stats.totalInvites, 0);
  const totalConfirmedGuests = events.reduce(
    (acc, e) => acc + e.stats.totalAdults + e.stats.totalKids,
    0
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Wedding &amp; Event Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage trilingual invitations, QR check-ins, Kids plates, Bar planner, and Wishes Wall.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Wedding Event
        </button>
      </div>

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
            Create your first wedding invitation
          </h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mt-1 mb-6">
            Set up your trilingual (EN / සිංහල / தமிழ்) digital invite, track Kids plate discounts, and generate unique QR passes for every guest.
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Wedding Event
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
                      {ev.eventType ?? "WEDDING"} • {ev.defaultLanguage.toUpperCase()}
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-white/10 p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">
              Create Wedding Event
            </h2>
            <p className="text-sm text-slate-400 mb-5">
              You can customize trilingual messages, Kids plate discounts, and Bar planner settings right after.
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
                  Event Title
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
                    Host / Organizer Name
                  </label>
                  <input
                    required
                    value={form.hostName}
                    onChange={(e) =>
                      setForm({ ...form, hostName: e.target.value })
                    }
                    placeholder="Gayan & Team"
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
    </div>
  );
}
