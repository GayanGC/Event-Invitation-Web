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
  Calendar,
  Palette,
  Languages,
  Utensils,
  ChevronDown,
  RotateCcw,
} from "lucide-react";
import TimeSelector from "@/components/ui/TimeSelector";
import VenueSelector from "@/components/VenueSelector";
import DesignerInvitationCard from "@/components/DesignerInvitationCard";
import TemplatePickerGrid from "@/components/TemplatePickerGrid";
import { compressCouplePhoto } from "@/lib/compressImage";
import {
  getDefaultPresetForCategory,
  getPresetsForCategory,
  resolveThemeConfig,
} from "@/lib/themes";
import { CATEGORY_DEFAULTS } from "@/lib/i18n";
import type {
  EventCategory,
  EventPlanTier,
  FontStyle,
  FrameStyle,
  IllustrationType,
  MusicMood,
  SupportedLanguage,
  ThemePreset,
} from "@/models/WeddingEvent";

type StudioTab = "details" | "design" | "wording" | "extras";

const BG_SWATCHES = [
  "#fff1f2",
  "#fef3c7",
  "#022c22",
  "#1e1b4b",
  "#172554",
  "#fafaf9",
];

const ACCENT_SWATCHES = [
  "#d4af37",
  "#be123c",
  "#b45309",
  "#f472b6",
  "#15803d",
  "#eab308",
];

export default function CustomizeEventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = use(params);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [activeTab, setActiveTab] = useState<StudioTab>("details");
  const [wordingLang, setWordingLang] = useState<SupportedLanguage>("en");
  const [showMapInput, setShowMapInput] = useState(false);
  const [kidsDiscountEnabled, setKidsDiscountEnabled] = useState(true);

  const [previewOpened, setPreviewOpened] = useState(true);
  const [previewLang, setPreviewLang] = useState<SupportedLanguage>("en");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");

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
    coverPhotoUrl: "",
    illustrationType: "AUTO" as IllustrationType,
    musicMood: "NONE" as MusicMood,
    themePreset: "UDARATA_ROYAL" as ThemePreset,
    themeColor: "#9f1239",
    accentColor: "#d4af37",
    fontStyle: "CALLIGRAPHY" as FontStyle,
    frameStyle: "ROYAL_FILIGREE" as FrameStyle,
    dressCode: "",
    customBgColor: "",
    customAccentColor: "",
    planTier: "FREE_PREVIEW" as EventPlanTier,
    templateId: "",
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
          setWordingLang(lang);
          setKidsDiscountEnabled(
            (ev.pricing?.kidsPlateDiscountPercent ?? 50) > 0
          );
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
            coverPhotoUrl: ev.coverPhotoUrl ?? "",
            illustrationType: ev.illustrationType ?? "AUTO",
            musicMood: ev.musicMood ?? "NONE",
            themePreset: ev.themePreset ?? getDefaultPresetForCategory(cat),
            themeColor: ev.themeColor ?? "#9f1239",
            accentColor: ev.accentColor ?? "#d4af37",
            fontStyle: ev.fontStyle ?? "CALLIGRAPHY",
            frameStyle: ev.frameStyle ?? "ROYAL_FILIGREE",
            dressCode: ev.dressCode ?? "",
            customBgColor: ev.customBgColor ?? "",
            customAccentColor: ev.customAccentColor ?? "",
            planTier: ev.planTier ?? "FREE_PREVIEW",
            templateId: ev.templateId ?? "",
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
      customBgColor: "",
      customAccentColor: "",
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
      const payload = {
        ...form,
        pricing: {
          ...form.pricing,
          kidsPlateDiscountPercent: kidsDiscountEnabled
            ? form.pricing.kidsPlateDiscountPercent
            : 0,
        },
      };
      const res = await fetch(`/api/weddings/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSavedMsg("Customization saved!");
        setTimeout(() => setSavedMsg(""), 3000);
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
    <div className="min-h-screen bg-slate-950 text-white py-4 sm:py-6 px-3.5 sm:px-8 print:bg-white print:p-0 max-w-full">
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

      {/* Studio Shell */}
      <div className="max-w-7xl mx-auto space-y-6 print:hidden">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <Link
              href={`/dashboard/${eventId}`}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Event Dashboard
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold">
                Luxury Invitation Studio
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-200 border border-violet-500/30">
                {form.eventType === "WEDDING"
                  ? "Wedding"
                  : form.eventType === "PARTY"
                  ? "Party"
                  : "Get-Together"}
              </span>
            </div>
          </div>
          {savedMsg && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1.5 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
              {savedMsg}
            </div>
          )}
        </div>

        {/* Mobile Edit | Preview Card Segmented Toggle */}
        <div className="xl:hidden grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
          <button
            type="button"
            onClick={() => setMobileView("edit")}
            className={`min-h-[42px] rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              mobileView === "edit"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/25"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Edit Card
          </button>
          <button
            type="button"
            onClick={() => setMobileView("preview")}
            className={`min-h-[42px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mobileView === "preview"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/25"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview Card
          </button>
        </div>

        {/* Two-column Compact Studio */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start min-w-0">
          {/* Left: 4-Tab Stepper Card */}
          <form
            onSubmit={handleSave}
            className={`${
              mobileView === "edit" ? "flex" : "hidden xl:flex"
            } xl:col-span-6 rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden flex-col min-w-0`}
          >
            {/* 4-Tab Header */}
            <div className="grid grid-cols-4 border-b border-white/10 bg-slate-900/60">
              {(
                [
                  { id: "details", label: "Details", icon: Calendar },
                  { id: "design", label: "Design", icon: Palette },
                  { id: "wording", label: "Wording", icon: Languages },
                  { id: "extras", label: "Catering", icon: Utensils },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center justify-center gap-1 py-3 px-1.5 sm:px-3 text-[11px] sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer min-w-0 ${
                      active
                        ? "border-violet-400 text-white bg-violet-500/10"
                        : "border-transparent text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Panels */}
            <div className="p-5 sm:p-6 space-y-5">
              {/* TAB 1: DETAILS */}
              {activeTab === "details" && (
                <div className="space-y-4">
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                        className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm"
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
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-white/10 text-sm"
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
                            className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm"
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
                            className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-slate-300 mb-1">
                          {form.eventType === "PARTY"
                            ? "Host / Guest of Honor Name"
                            : "Organizer / Group Name"}
                        </label>
                        <input
                          value={form.hostName}
                          onChange={(e) =>
                            setForm({ ...form, hostName: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm"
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
                        className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm"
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
                    <button
                      type="button"
                      onClick={() => setShowMapInput((s) => !s)}
                      className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200 cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          showMapInput ? "rotate-180" : ""
                        }`}
                      />
                      {showMapInput ? "Hide Google Maps URL" : "Edit Google Maps URL"}
                    </button>
                    {showMapInput && (
                      <input
                        value={form.venueMapUrl}
                        onChange={(e) =>
                          setForm({ ...form, venueMapUrl: e.target.value })
                        }
                        placeholder="https://maps.google.com/?q=..."
                        className="mt-2 w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs"
                      />
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: CARD DESIGN */}
              {activeTab === "design" && (
                <div className="space-y-4">
                  <TemplatePickerGrid
                    eventType={form.eventType}
                    selectedTemplateId={form.templateId}
                    onSelect={(tpl) =>
                      setForm({
                        ...form,
                        templateId: tpl.id,
                        themePreset: tpl.themePreset,
                        frameStyle: tpl.frameStyle,
                        fontStyle: tpl.fontStyle,
                        illustrationType: tpl.illustrationType,
                        themeColor: tpl.themeColor,
                        accentColor: tpl.accentColor,
                        customBgColor: "",
                        customAccentColor: "",
                      })
                    }
                  />

                  {form.templateId === "royal-burgundy-kandyan" && (
                    <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-200">
                          Center Artwork
                        </span>
                        {form.coverPhotoUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setForm({ ...form, coverPhotoUrl: "" })
                            }
                            className="text-xs text-red-300 hover:text-red-200 underline cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setForm({ ...form, coverPhotoUrl: "" })
                          }
                          className={`py-2 px-3 rounded-xl text-xs font-medium border cursor-pointer ${
                            !form.coverPhotoUrl
                              ? "bg-violet-600/25 border-violet-400 text-white"
                              : "bg-white/5 border-white/10 text-slate-300"
                          }`}
                        >
                          Kandyan Couple
                        </button>
                        <label className="py-2 px-3 rounded-xl text-xs font-medium border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 text-center cursor-pointer">
                          Upload Your Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const compressed = await compressCouplePhoto(file);
                              setForm((prev) => ({
                                ...prev,
                                coverPhotoUrl: compressed,
                              }));
                            }}
                          />
                        </label>
                      </div>
                      {form.coverPhotoUrl && (
                        <div className="flex items-center gap-2.5 pt-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={form.coverPhotoUrl}
                            alt="Couple preview"
                            className="w-10 h-12 rounded-t-full object-cover object-top border border-[#C8A563]"
                          />
                          <span className="text-[11px] text-emerald-300">
                            Custom portrait active
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Theme Presets */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
                              customBgColor: "",
                              customAccentColor: "",
                            })
                          }
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                            active
                              ? "border-violet-400 bg-violet-500/20 text-white"
                              : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-center gap-2 font-semibold">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                              style={{ background: preset.cardBg }}
                            />
                            <span className="truncate">{preset.name}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Colors */}
                  <div className="rounded-xl bg-white/[0.02] border border-white/10 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">
                        Custom Card Colors
                      </span>
                      {(form.customBgColor || form.customAccentColor) && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              customBgColor: "",
                              customAccentColor: "",
                            })
                          }
                          className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Reset
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="block text-[11px] text-slate-400 mb-1.5">
                          Background Tint
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {BG_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                setForm({ ...form, customBgColor: hex })
                              }
                              className={`w-6 h-6 rounded-full border cursor-pointer ${
                                form.customBgColor === hex
                                  ? "ring-2 ring-violet-400 border-white"
                                  : "border-white/20"
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                          <input
                            type="color"
                            aria-label="Custom background color"
                            value={form.customBgColor || "#1e1b4b"}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                customBgColor: e.target.value,
                              })
                            }
                            className="w-6 h-6 rounded cursor-pointer bg-transparent"
                          />
                        </div>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400 mb-1.5">
                          Foil / Accent Highlight
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {ACCENT_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                setForm({ ...form, customAccentColor: hex })
                              }
                              className={`w-6 h-6 rounded-full border cursor-pointer ${
                                form.customAccentColor === hex
                                  ? "ring-2 ring-violet-400 border-white"
                                  : "border-white/20"
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                          <input
                            type="color"
                            aria-label="Custom accent color"
                            value={form.customAccentColor || "#d4af37"}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                customAccentColor: e.target.value,
                              })
                            }
                            className="w-6 h-6 rounded cursor-pointer bg-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Font Style & Frame Style */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Font Style
                      </label>
                      <select
                        value={form.fontStyle}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            fontStyle: e.target.value as FontStyle,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-white/10 text-xs"
                      >
                        <option value="CALLIGRAPHY">
                          Calligraphy (Script + Serif)
                        </option>
                        <option value="ROYAL_SERIF">
                          Royal Serif (Editorial)
                        </option>
                        <option value="MODERN_CHIC">
                          Modern Chic (Clean Sans)
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Frame &amp; Ornament Style
                      </label>
                      <select
                        value={form.frameStyle}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            frameStyle: e.target.value as FrameStyle,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-white/10 text-xs"
                      >
                        <option value="ROYAL_FILIGREE">Royal Filigree</option>
                        <option value="FLORAL_ARCH">Floral Bouquet</option>
                        <option value="FESTIVE_SPARKLE">
                          Festive Sparkle
                        </option>
                        <option value="MINIMAL_GOLD">Minimal Gold</option>
                      </select>
                    </div>
                  </div>

                  {/* Illustration & Music */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Center Vector Artwork
                      </label>
                      <select
                        value={form.illustrationType}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            illustrationType: e.target
                              .value as IllustrationType,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-white/10 text-xs"
                      >
                        <option value="AUTO">Auto Match Category</option>
                        <option value="KANDYAN_COUPLE">
                          Kandyan Couple Motif
                        </option>
                        <option value="FLORAL_RINGS">
                          Floral Wedding Rings
                        </option>
                        <option value="CHAMPAGNE_TOAST">Champagne Toast</option>
                        <option value="REUNION_CREST">
                          Reunion Heraldic Crest
                        </option>
                        <option value="NONE">No Artwork</option>
                      </select>
                    </div>
                    <div>
                      <label className="flex items-center gap-1 text-xs text-slate-300 mb-1">
                        <Music className="w-3 h-3 text-violet-400" />
                        <span>Ambient Music</span>
                      </label>
                      <select
                        value={form.musicMood}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            musicMood: e.target.value as MusicMood,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-white/10 text-xs"
                      >
                        <option value="NONE">None</option>
                        <option value="ROMANTIC_PIANO">Romantic Piano</option>
                        <option value="KANDYAN_INSTRUMENTAL">
                          Kandyan Instrumental
                        </option>
                        <option value="LOUNGE_CELEBRATION">
                          Lounge Celebration
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Custom Photo Upload */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold cursor-pointer">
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
                      placeholder="Or paste photo URL..."
                      className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs"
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
              )}

              {/* TAB 3: WORDING (EN / SI / TA) */}
              {activeTab === "wording" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">
                      Invitation Message Language
                    </span>
                    <div className="flex items-center gap-1">
                      {(["en", "si", "ta"] as SupportedLanguage[]).map(
                        (code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => {
                              setWordingLang(code);
                              setPreviewLang(code);
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                              wordingLang === code
                                ? "bg-violet-600 text-white"
                                : "bg-white/5 text-slate-400 hover:text-white"
                            }`}
                          >
                            {code === "en"
                              ? "EN"
                              : code === "si"
                              ? "සිංහල"
                              : "தமிழ்"}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <textarea
                    rows={4}
                    value={form.customMessage[wordingLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        customMessage: {
                          ...form.customMessage,
                          [wordingLang]: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm"
                  />

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Dress Code / Special Note (optional)
                    </label>
                    <input
                      value={form.dressCode}
                      onChange={(e) =>
                        setForm({ ...form, dressCode: e.target.value })
                      }
                      placeholder="e.g. Traditional Kandyan, Formal, Smart Casual"
                      className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm"
                    />
                  </div>
                </div>
              )}

              {/* TAB 4: CATERING & EXTRAS */}
              {activeTab === "extras" && (
                <div className="space-y-4">
                  {/* Kids Plate Discount Toggle */}
                  <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div>
                        <p className="text-sm font-semibold">
                          Kids Plate Discount
                        </p>
                        <p className="text-xs text-slate-400">
                          Track discounted child plates &amp; catering savings
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={kidsDiscountEnabled}
                        onChange={(e) =>
                          setKidsDiscountEnabled(e.target.checked)
                        }
                        className="w-4 h-4 accent-violet-500"
                      />
                    </label>
                    {kidsDiscountEnabled && (
                      <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-white/10">
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Adult Plate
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
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Kids Off (%)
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
                                  kidsPlateDiscountPercent: Number(
                                    e.target.value
                                  ),
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Currency
                          </label>
                          <input
                            value={form.pricing.currency}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                pricing: {
                                  ...form.pricing,
                                  currency: e.target.value,
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bar Planner Toggle */}
                  <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div>
                        <p className="text-sm font-semibold">Bar Planner</p>
                        <p className="text-xs text-slate-400">
                          Ask guests Alcoholic vs Non-Alcoholic preference
                        </p>
                      </div>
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
                        className="w-4 h-4 accent-violet-500"
                      />
                    </label>
                    {form.barPlanner.enabled && (
                      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Open Bar (hours)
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
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Drinks / Guest / Hr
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
                                  drinksPerGuestPerHour: Number(
                                    e.target.value
                                  ),
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Virtual Wishes Wall Toggle */}
                  <label className="flex items-center justify-between rounded-xl bg-white/[0.02] border border-white/10 p-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-semibold">
                        Virtual Wishes Wall
                      </p>
                      <p className="text-xs text-slate-400">
                        Let guests leave blessings &amp; pin favorites
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={form.wishesWallEnabled}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          wishesWallEnabled: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-violet-500"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Sticky Bottom Save & Print Action Bar */}
            <div className="sticky bottom-0 z-20 px-3.5 sm:px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-slate-900/95 backdrop-blur-md border-t border-white/10 flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span className="sm:hidden">Print</span>
                <span className="hidden sm:inline">Print Hard-Copy</span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 sm:px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <Save className="w-4 h-4 shrink-0" />
                )}
                <span className="sm:hidden">Save</span>
                <span className="hidden sm:inline">Save Customization</span>
              </button>
            </div>
          </form>

          {/* Right: Live Boutique Card Preview */}
          <div
            className={`${
              mobileView === "preview" ? "block" : "hidden xl:block"
            } xl:col-span-6 xl:sticky xl:top-6 space-y-3 min-w-0`}
          >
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
              watermarked={form.planTier === "FREE_PREVIEW"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
