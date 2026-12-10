"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Loader2,
  CheckCircle2,
  Printer,
  Upload,
  Music,
  Eye,
  Lock,
} from "lucide-react";
import TimeSelector from "@/components/ui/TimeSelector";
import VenueSelector from "@/components/VenueSelector";
import DesignerInvitationCard from "@/components/DesignerInvitationCard";
import {
  getDefaultPresetForCategory,
  getPresetsForCategory,
  resolveThemeConfig,
} from "@/lib/themes";
import { CATEGORY_DEFAULTS } from "@/lib/i18n";
import type {
  EventCategory,
  IllustrationType,
  MusicMood,
  SupportedLanguage,
  ThemePreset,
} from "@/models/WeddingEvent";

export default function CustomizeEventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = use(params);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [previewOpened, setPreviewOpened] = useState(true);
  const [previewLang, setPreviewLang] = useState<SupportedLanguage>("en");

  const [form, setForm] = useState({
    eventType: "WEDDING" as EventCategory,
    title: "",
    hostName: "",
    brideName: "",
    groomName: "",
    eventDate: "",
    eventTime: "10:30 AM",
    venueName: "",
    venueAddress: "",
    venueMapUrl: "",
    coverImage: "",
    illustrationType: "AUTO" as IllustrationType,
    musicMood: "NONE" as MusicMood,
    themePreset: "UDARATA_ROYAL" as ThemePreset,
    themeColor: "#9f1239",
    accentColor: "#d4af37",
    defaultLanguage: "en" as SupportedLanguage,
    customMessage: { en: "", si: "", ta: "" },
    pricing: {
      adultPlatePrice: 8500,
      kidsPlateDiscountPercent: 50,
      currency: "LKR",
    },
    barPlanner: {
      enabled: true,
      openBarHours: 4,
      drinksPerGuestPerHour: 1.5,
      whiskeyEnabled: true,
      wineEnabled: true,
      beerEnabled: true,
      mocktailsEnabled: true,
    },
    wishesWallEnabled: true,
  });

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/weddings/${eventId}`);
        const data = await res.json();
        if (res.ok && data.event) {
          const ev = data.event;
          const cat: EventCategory = ev.eventType ?? "WEDDING";
          const lang: SupportedLanguage = ev.defaultLanguage ?? "en";
          setPreviewLang(lang);
          setForm({
            eventType: cat,
            title: ev.title ?? "",
            hostName: ev.hostName ?? "",
            brideName: ev.brideName ?? "",
            groomName: ev.groomName ?? "",
            eventDate: ev.eventDate ? ev.eventDate.slice(0, 10) : "",
            eventTime: ev.eventTime ?? "10:30 AM",
            venueName: ev.venueName ?? "",
            venueAddress: ev.venueAddress ?? "",
            venueMapUrl: ev.venueMapUrl ?? "",
            coverImage: ev.coverImage ?? "",
            illustrationType: ev.illustrationType ?? "AUTO",
            musicMood: ev.musicMood ?? "NONE",
            themePreset: ev.themePreset ?? getDefaultPresetForCategory(cat),
            themeColor: ev.themeColor ?? "#9f1239",
            accentColor: ev.accentColor ?? "#d4af37",
            defaultLanguage: lang,
            customMessage: {
              en: ev.customMessage?.en ?? CATEGORY_DEFAULTS[cat].message.en,
              si: ev.customMessage?.si ?? CATEGORY_DEFAULTS[cat].message.si,
              ta: ev.customMessage?.ta ?? CATEGORY_DEFAULTS[cat].message.ta,
            },
            pricing: {
              adultPlatePrice: ev.pricing?.adultPlatePrice ?? 8500,
              kidsPlateDiscountPercent:
                ev.pricing?.kidsPlateDiscountPercent ?? 50,
              currency: ev.pricing?.currency ?? "LKR",
            },
            barPlanner: {
              enabled: ev.barPlanner?.enabled ?? true,
              openBarHours: ev.barPlanner?.openBarHours ?? 4,
              drinksPerGuestPerHour: ev.barPlanner?.drinksPerGuestPerHour ?? 1.5,
              whiskeyEnabled: ev.barPlanner?.whiskeyEnabled ?? true,
              wineEnabled: ev.barPlanner?.wineEnabled ?? true,
              beerEnabled: ev.barPlanner?.beerEnabled ?? true,
              mocktailsEnabled: ev.barPlanner?.mocktailsEnabled ?? true,
            },
            wishesWallEnabled: ev.wishesWallEnabled ?? true,
          });
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [eventId]);

  function handleCategorySwitch(nextType: EventCategory) {
    const nextPreset = getDefaultPresetForCategory(nextType);
    const theme = resolveThemeConfig(nextPreset);
    setForm((prev) => ({
      ...prev,
      eventType: nextType,
      themePreset: nextPreset,
      themeColor: theme.themeColor,
      accentColor: theme.accentColor,
      customMessage: CATEGORY_DEFAULTS[nextType].message,
    }));
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL("image/jpeg", 0.8);
          setForm((prev) => ({ ...prev, coverImage: compressed }));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch(`/api/weddings/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedMsg("Customization saved!");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading luxury studio...
      </div>
    );
  }

  const categoryThemes = getPresetsForCategory(form.eventType);

  return (
    <div className="min-h-screen bg-slate-950 text-white py-8 px-4 sm:px-8 print:bg-white print:p-0">
      {/* Clean Hard-Copy Print View */}
      <div className="hidden print:flex min-h-screen w-full items-center justify-center bg-white p-4">
        <DesignerInvitationCard
          event={form}
          guestName="Honored Guest"
          lang={previewLang}
          isOpened={true}
          printMode={true}
        />
      </div>

      {/* Studio Header */}
      <div className="max-w-7xl mx-auto space-y-8 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link
              href={`/dashboard/${eventId}`}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Event Dashboard
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Luxury Invitation Studio
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {savedMsg && (
              <div className="inline-flex items-center gap-1.5 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4" />
                {savedMsg}
              </div>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-white cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Hard-Copy
            </button>
          </div>
        </div>

        {/* Two-column Studio Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Controls Column */}
          <form onSubmit={handleSave} className="xl:col-span-7 space-y-6">
            {/* Category & Details */}
            <section className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-4">
              <h2 className="text-lg font-bold">
                1. Category &amp; Event Details
              </h2>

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
                    onClick={() => handleCategorySwitch(cat.id)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      form.eventType === cat.id
                        ? "bg-violet-600/25 border-violet-400 text-white"
                        : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Event Title
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Default Language
                  </label>
                  <select
                    value={form.defaultLanguage}
                    onChange={(e) => {
                      const lang = e.target.value as SupportedLanguage;
                      setForm({ ...form, defaultLanguage: lang });
                      setPreviewLang(lang);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-sm"
                  >
                    <option value="en">English (EN)</option>
                    <option value="si">Sinhala (සිංහල)</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                  </select>
                </div>

                {form.eventType === "WEDDING" ? (
                  <>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Bride Name
                      </label>
                      <input
                        required
                        value={form.brideName}
                        onChange={(e) =>
                          setForm({ ...form, brideName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Groom Name
                      </label>
                      <input
                        required
                        value={form.groomName}
                        onChange={(e) =>
                          setForm({ ...form, groomName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                      />
                    </div>
                  </>
                ) : (
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-slate-300 mb-1">
                      Host / Organizer Name
                    </label>
                    <input
                      value={form.hostName}
                      onChange={(e) =>
                        setForm({ ...form, hostName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) =>
                      setForm({ ...form, eventDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />
                </div>
                <TimeSelector
                  label="Event Time"
                  value={form.eventTime}
                  onChange={(val) => setForm({ ...form, eventTime: val })}
                />
                <div className="sm:col-span-2">
                  <VenueSelector
                    required
                    venueName={form.venueName}
                    venueMapUrl={form.venueMapUrl}
                    onSelect={({ venueName, venueMapUrl }) =>
                      setForm({ ...form, venueName, venueMapUrl })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-300 mb-1">
                    Google Maps URL
                  </label>
                  <input
                    value={form.venueMapUrl}
                    onChange={(e) =>
                      setForm({ ...form, venueMapUrl: e.target.value })
                    }
                    placeholder="https://maps.google.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Luxury Theme Presets, Frame & Ambient Music */}
            <section className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-5">
              <h2 className="text-lg font-bold">
                2. Designer Theme, Photo Frame &amp; Music
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {categoryThemes.map((preset) => {
                  const active = form.themePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          themePreset: preset.id,
                          themeColor: preset.themeColor,
                          accentColor: preset.accentColor,
                        })
                      }
                      className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        active
                          ? "border-violet-400 bg-violet-500/20 text-white"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold mb-1">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/30"
                          style={{ background: preset.cardBg }}
                        />
                        <span>{preset.name}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 leading-snug block">
                        {preset.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Center Photo / Vector Illustration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">
                    Center Vector Illustration
                  </label>
                  <select
                    value={form.illustrationType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        illustrationType: e.target.value as IllustrationType,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-sm"
                  >
                    <option value="AUTO">Auto Match Category</option>
                    <option value="KANDYAN_COUPLE">Kandyan Couple Motif</option>
                    <option value="FLORAL_RINGS">Floral Wedding Rings</option>
                    <option value="CHAMPAGNE_TOAST">Champagne Toast</option>
                    <option value="REUNION_CREST">Reunion Heraldic Crest</option>
                    <option value="NONE">No Illustration</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5">
                    <Music className="w-3.5 h-3.5 text-violet-400" />
                    <span>Ambient Music Mood</span>
                  </label>
                  <select
                    value={form.musicMood}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        musicMood: e.target.value as MusicMood,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-sm"
                  >
                    <option value="NONE">None</option>
                    <option value="ROMANTIC_PIANO">Romantic Piano</option>
                    <option value="KANDYAN_INSTRUMENTAL">
                      Traditional Kandyan Instrumental
                    </option>
                    <option value="LOUNGE_CELEBRATION">
                      Lounge Celebration
                    </option>
                  </select>
                </div>
              </div>

              {/* Custom Photo Upload or URL */}
              <div className="space-y-2">
                <label className="block text-xs text-slate-300">
                  Custom Center Photo (overrides vector illustration)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-violet-400" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    value={form.coverImage}
                    onChange={(e) =>
                      setForm({ ...form, coverImage: e.target.value })
                    }
                    placeholder="Or paste image URL..."
                    className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs"
                  />
                  {form.coverImage && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, coverImage: "" })}
                      className="text-xs text-red-400 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Trilingual Messages */}
            <section className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-4">
              <h2 className="text-lg font-bold">
                3. Trilingual Messages (EN / සිංහල / தமிழ்)
              </h2>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  English Message
                </label>
                <textarea
                  rows={2}
                  value={form.customMessage.en}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      customMessage: {
                        ...form.customMessage,
                        en: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Sinhala Message (සිංහල)
                </label>
                <textarea
                  rows={2}
                  value={form.customMessage.si}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      customMessage: {
                        ...form.customMessage,
                        si: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Tamil Message (தமிழ்)
                </label>
                <textarea
                  rows={2}
                  value={form.customMessage.ta}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      customMessage: {
                        ...form.customMessage,
                        ta: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                />
              </div>
            </section>

            {/* Kids Plate Discount & Bar Planner */}
            <section className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-4">
              <h2 className="text-lg font-bold">
                4. Kids Plate Discount &amp; Bar Planner
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Adult Plate Price
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.pricing.adultPlatePrice}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pricing: {
                          ...form.pricing,
                          adultPlatePrice: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Kids Plate Discount (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.pricing.kidsPlateDiscountPercent}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pricing: {
                          ...form.pricing,
                          kidsPlateDiscountPercent: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Currency
                  </label>
                  <input
                    value={form.pricing.currency}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pricing: { ...form.pricing, currency: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Open Bar Duration (hours)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={form.barPlanner.openBarHours}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        barPlanner: {
                          ...form.barPlanner,
                          openBarHours: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Est. Drinks / Guest / Hour
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    max={5}
                    value={form.barPlanner.drinksPerGuestPerHour}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        barPlanner: {
                          ...form.barPlanner,
                          drinksPerGuestPerHour: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-sm text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.barPlanner.enabled}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        barPlanner: {
                          ...form.barPlanner,
                          enabled: e.target.checked,
                        },
                      })
                    }
                  />
                  Enable Bar Preferences on RSVP
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.wishesWallEnabled}
                    onChange={(e) =>
                      setForm({ ...form, wishesWallEnabled: e.target.checked })
                    }
                  />
                  Enable Wishes Wall
                </label>
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Customization
              </button>
            </div>
          </form>

          {/* Live Designer Card Preview Column */}
          <div className="xl:col-span-5 xl:sticky xl:top-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/[0.03] border border-white/10 p-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewOpened(false)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    !previewOpened
                      ? "bg-violet-600 text-white"
                      : "bg-white/5 text-slate-300"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  Sealed Cover
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpened(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    previewOpened
                      ? "bg-violet-600 text-white"
                      : "bg-white/5 text-slate-300"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Opened Card
                </button>
              </div>

              <div className="flex items-center gap-1">
                {(["en", "si", "ta"] as SupportedLanguage[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setPreviewLang(code)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      previewLang === code
                        ? "bg-pink-600 text-white"
                        : "bg-white/5 text-slate-400"
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <DesignerInvitationCard
              event={form}
              guestName="Kasun & Family"
              lang={previewLang}
              isOpened={previewOpened}
              onOpen={() => setPreviewOpened(true)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
