"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import {
  Sparkles,
  Lock,
  Loader2,
  Eye,
  X,
  ArrowRight,
  CheckCircle2,
  Volume2,
  VolumeX,
} from "lucide-react";
import DesignerInvitationCard from "@/components/DesignerInvitationCard";
import TemplatePickerGrid from "@/components/TemplatePickerGrid";
import TimeSelector from "@/components/ui/TimeSelector";
import VenueSelector from "@/components/VenueSelector";
import { compressCouplePhoto } from "@/lib/compressImage";
import { AmbientAudioPlayer } from "@/lib/ambientAudio";
import {
  CURATED_TEMPLATES,
  getTemplatesForCategory,
  type CuratedTemplate,
} from "@/lib/templates";
import { CATEGORY_DEFAULTS, TRANSLATIONS } from "@/lib/i18n";
import type {
  EventCategory,
  FontStyle,
  FrameStyle,
  IllustrationType,
  MusicMood,
  SupportedLanguage,
  ThemePreset,
} from "@/models/WeddingEvent";

const DEFAULT_WEDDING_TPL = CURATED_TEMPLATES[0];

export default function PublicCreateCardPage() {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();

  const [eventType, setEventType] = useState<EventCategory>("WEDDING");
  const [selectedTemplate, setSelectedTemplate] =
    useState<CuratedTemplate>(DEFAULT_WEDDING_TPL);
  const [title, setTitle] = useState("Kavinda & Dilini Wedding");
  const [hostName, setHostName] = useState("Perera & Silva Families");
  const [brideName, setBrideName] = useState("Dilini");
  const [groomName, setGroomName] = useState("Kavinda");
  const [eventDate, setEventDate] = useState("");

  useEffect(() => {
    const d = new Date();
    d.setDate(d.getDate() + 45);
    setEventDate(d.toISOString().split("T")[0]);
  }, []);
  const [eventTime, setEventTime] = useState("10:30 AM");
  const [venueName, setVenueName] = useState("Shangri-La Colombo");
  const venueAddress = "1 Galle Face, Colombo 02";
  const [venueMapUrl, setVenueMapUrl] = useState("");
  const [dressCode, setDressCode] = useState("Formal / Traditional");
  const [musicMood, setMusicMood] = useState<MusicMood>("ROMANTIC_PIANO");
  const [coverPhotoUrl, setCoverPhotoUrl] = useState("");
  const [lang, setLang] = useState<SupportedLanguage>("en");
  const [previewOpened, setPreviewOpened] = useState(true);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioPlayerRef = useRef<AmbientAudioPlayer | null>(null);

  useEffect(() => {
    return () => {
      audioPlayerRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (musicMood === "NONE") {
      audioPlayerRef.current?.stop();
      setMusicPlaying(false);
    }
  }, [musicMood]);

  async function handleToggleMusic() {
    if (musicMood === "NONE") return;
    if (!audioPlayerRef.current) {
      audioPlayerRef.current = new AmbientAudioPlayer();
    }
    if (musicPlaying) {
      audioPlayerRef.current.stop();
      setMusicPlaying(false);
    } else {
      const started = await audioPlayerRef.current.start(musicMood);
      setMusicPlaying(started);
    }
  }

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Inline Auth Modal for anonymous FB-ad visitors
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  function handleCategoryChange(cat: EventCategory) {
    setEventType(cat);
    const firstTpl = getTemplatesForCategory(cat)[0];
    if (firstTpl) {
      setSelectedTemplate(firstTpl);
    }
    if (cat === "WEDDING") {
      setTitle(`${groomName || "Kavinda"} & ${brideName || "Dilini"} Wedding`);
      setDressCode("Formal / Traditional");
    } else if (cat === "PARTY") {
      setTitle("30th Birthday & Rooftop Soirée");
      setHostName("Kavinda");
      setDressCode("Smart Casual / Cocktail");
    } else {
      setTitle("Batch of 2016 Grand Reunion");
      setHostName("Organizing Committee");
      setDressCode("Smart Casual");
    }
  }

  function handleTemplateSelect(tpl: CuratedTemplate) {
    setSelectedTemplate(tpl);
  }

  async function saveEventAndRedirect() {
    setSaving(true);
    setError("");
    try {
      const computedTitle =
        eventType === "WEDDING"
          ? title.trim() || `${brideName || "Bride"} & ${groomName || "Groom"}`
          : title.trim() || "Celebration";

      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType,
          title: computedTitle,
          hostName,
          brideName,
          groomName,
          eventDate,
          eventTime,
          venueName,
          venueAddress,
          venueMapUrl,
          defaultLanguage: lang,
          templateId: selectedTemplate.id,
          themePreset: selectedTemplate.themePreset as ThemePreset,
          frameStyle: selectedTemplate.frameStyle as FrameStyle,
          fontStyle: selectedTemplate.fontStyle as FontStyle,
          illustrationType: selectedTemplate.illustrationType as IllustrationType,
          themeColor: selectedTemplate.themeColor,
          accentColor: selectedTemplate.accentColor,
          dressCode,
          coverPhotoUrl,
          musicMood,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to save your invitation card.");
        return;
      }
      router.push(`/dashboard/${json.event._id}?unlock=1`);
    } catch {
      setError("Network error while saving your card.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveClick() {
    setError("");
    if (!venueName.trim() || !eventDate) {
      setError("Please enter an event date and venue name.");
      return;
    }
    if (!session?.user) {
      setAuthModalOpen(true);
      return;
    }
    await saveEventAndRedirect();
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      if (authMode === "register") {
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: authName,
            email: authEmail,
            password: authPassword,
          }),
        });
        const regJson = await regRes.json();
        if (!regRes.ok) {
          setAuthError(regJson.error ?? "Could not create account.");
          setAuthLoading(false);
          return;
        }
      }

      const signInRes = await signIn("credentials", {
        email: authEmail,
        password: authPassword,
        redirect: false,
      });

      if (signInRes?.error) {
        setAuthError("Invalid email or password.");
        setAuthLoading(false);
        return;
      }

      await updateSession();
      setAuthModalOpen(false);
      await saveEventAndRedirect();
    } catch {
      setAuthError("Something went wrong. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-16 sm:pt-20 pb-16 max-w-full">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        {/* Top Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4 sm:pb-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[11px] sm:text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Free Live Card Studio — No Sign-Up Required</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-bold tracking-tight">
              Design Your Luxury Invitation in 60 Seconds
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Pick a curated template, customize your details, and preview your card live before unlocking.
            </p>
          </div>
          <Link
            href="/"
            className="text-xs text-slate-400 hover:text-white underline self-start sm:self-center shrink-0"
          >
            Back to Home
          </Link>
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Mobile Edit | Preview Card Segmented Toggle */}
        <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
          <button
            type="button"
            onClick={() => setMobileView("edit")}
            className={`min-h-[42px] rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              mobileView === "edit"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/25"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Edit Details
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start min-w-0">
          {/* Left Form & Template Gallery */}
          <div
            className={`${
              mobileView === "edit" ? "block" : "hidden lg:block"
            } lg:col-span-6 space-y-6 rounded-3xl bg-white/[0.03] border border-white/10 p-4 sm:p-7 min-w-0`}
          >
            {/* Category Tabs */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                1. Event Category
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
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                      eventType === cat.id
                        ? "bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-600/25"
                        : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Template Picker Grid */}
            <TemplatePickerGrid
              eventType={eventType}
              selectedTemplateId={selectedTemplate.id}
              onSelect={handleTemplateSelect}
            />

            {/* Event Details */}
            <div className="space-y-4 pt-2 border-t border-white/10">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
                2. Event Details
              </label>

              {eventType === "WEDDING" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">
                      Bride&apos;s Name
                    </label>
                    <input
                      value={brideName}
                      onChange={(e) => setBrideName(e.target.value)}
                      placeholder="e.g. Dilini"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">
                      Groom&apos;s Name
                    </label>
                    <input
                      value={groomName}
                      onChange={(e) => setGroomName(e.target.value)}
                      placeholder="e.g. Kavinda"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">
                      Event Title *
                    </label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. 30th Birthday Soirée"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">
                      Host Name
                    </label>
                    <input
                      value={hostName}
                      onChange={(e) => setHostName(e.target.value)}
                      placeholder="e.g. Kavinda Perera"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Start Time
                  </label>
                  <TimeSelector value={eventTime} onChange={setEventTime} />
                </div>
              </div>

              <div>
                <VenueSelector
                  venueName={venueName}
                  venueMapUrl={venueMapUrl}
                  required
                  label="Venue *"
                  onSelect={({ venueName: vn, venueMapUrl: vm }) => {
                    setVenueName(vn);
                    setVenueMapUrl(vm);
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Dress Code
                  </label>
                  <input
                    value={dressCode}
                    onChange={(e) => setDressCode(e.target.value)}
                    placeholder="e.g. Black Tie / Kandyan"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Ambient Music
                  </label>
                  <select
                    value={musicMood}
                    onChange={(e) => setMusicMood(e.target.value as MusicMood)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white"
                  >
                    <option value="ROMANTIC_PIANO">Romantic Piano</option>
                    <option value="KANDYAN_INSTRUMENTAL">
                      Kandyan Instrumental
                    </option>
                    <option value="LOUNGE_CELEBRATION">
                      Lounge Celebration
                    </option>
                    <option value="NONE">No Music</option>
                  </select>
                </div>
              </div>
              {selectedTemplate.id === "royal-burgundy-kandyan" && (
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-200">
                      Center Artwork
                    </span>
                    {coverPhotoUrl && (
                      <button
                        type="button"
                        onClick={() => setCoverPhotoUrl("")}
                        className="text-xs text-red-300 hover:text-red-200 underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCoverPhotoUrl("")}
                      className={`py-2 px-3 rounded-xl text-xs font-medium border cursor-pointer ${
                        !coverPhotoUrl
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
                          try {
                            const compressed = await compressCouplePhoto(file);
                            setCoverPhotoUrl(compressed);
                          } catch {
                            setError("Could not process that photo.");
                          }
                        }}
                      />
                    </label>
                  </div>
                  {coverPhotoUrl && (
                    <div className="flex items-center gap-2.5 pt-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverPhotoUrl}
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
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveClick}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xl shadow-violet-600/25 transition-all cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              {session?.user
                ? "Save Card & Choose Package"
                : "Save & Unlock Clean Card"}
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-center text-slate-400">
              Free preview includes a watermark. Unlock Card Only (LKR 1,500) or Card + Smart RSVP Dashboard (LKR 2,500).
            </p>
          </div>

          {/* Right Live Watermarked Card Preview */}
          <div
            className={`${
              mobileView === "preview" ? "block" : "hidden lg:block"
            } lg:col-span-6 lg:sticky lg:top-24 space-y-3 min-w-0`}
          >
            {/* Studio Header: Preview Status separated from Language Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/10">
                <Eye className="w-3.5 h-3.5 text-violet-400" />
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Editorial Proof • Watermarked
                </span>
              </div>

              <div
                className="inline-flex items-center rounded-xl bg-white/[0.04] border border-white/10 p-0.5"
                role="group"
                aria-label="Preview language"
              >
                {(["en", "si", "ta"] as SupportedLanguage[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      lang === code
                        ? "bg-violet-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {TRANSLATIONS[code].languageName}
                  </button>
                ))}
              </div>
            </div>

            {/* Quiet Compact Control Strip Above the Card Frame */}
            <div className="flex items-center justify-center">
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.03] border border-white/10 px-2 py-1">
                <button
                  type="button"
                  onClick={() => setPreviewOpened(!previewOpened)}
                  className="px-2.5 py-1 rounded-lg hover:bg-white/10 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {previewOpened ? "Show Sealed Envelope" : "Open Card"}
                </button>
                {musicMood !== "NONE" && (
                  <>
                    <span className="w-px h-3.5 bg-white/10" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={handleToggleMusic}
                      aria-label={musicPlaying ? "Mute ambient audio" : "Unmute ambient audio"}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-white/10 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      {musicPlaying ? (
                        <Volume2 className="w-3.5 h-3.5 text-violet-400" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>{musicPlaying ? "Playing" : "Muted"}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <DesignerInvitationCard
              event={{
                eventType,
                templateId: selectedTemplate.id,
                title,
                hostName,
                brideName,
                groomName,
                eventDate,
                eventTime,
                venueName,
                venueAddress,
                venueMapUrl,
                dressCode,
                coverPhotoUrl,
                musicMood,
                themePreset: selectedTemplate.themePreset,
                frameStyle: selectedTemplate.frameStyle,
                fontStyle: selectedTemplate.fontStyle,
                illustrationType: selectedTemplate.illustrationType,
                customBgColor: "",
                customAccentColor: "",
                planTier: "FREE_PREVIEW",
                customMessage: CATEGORY_DEFAULTS[eventType].message,
              }}
              guestName="Honored Guest"
              lang={lang}
              isOpened={previewOpened}
              onOpen={() => setPreviewOpened(true)}
              watermarked={true}
              hideMusicToggle={true}
              musicPlaying={musicPlaying}
              onToggleMusic={handleToggleMusic}
            />
          </div>
        </div>
      </div>

      {/* Inline Sign-Up / Login Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="relative w-[calc(100vw-1.5rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-slate-900 border border-white/15 p-4 sm:p-6 shadow-2xl space-y-5">
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Your design is ready!
              </div>
              <h2 className="text-xl font-bold text-white">
                {authMode === "register"
                  ? "Create a Free Account to Save"
                  : "Log In to Save Your Card"}
              </h2>
              <p className="text-xs text-slate-400">
                Your customized template &amp; details will be saved automatically.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/5">
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  authMode === "register"
                    ? "bg-violet-600 text-white"
                    : "text-slate-400"
                }`}
              >
                New Account
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  authMode === "login"
                    ? "bg-violet-600 text-white"
                    : "text-slate-400"
                }`}
              >
                Existing User
              </button>
            </div>

            {authError && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-300">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === "register" && (
                <input
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Your Full Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
                />
              )}
              <input
                required
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
              />
              <input
                required
                type="password"
                minLength={8}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password (min 8 characters)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
              />
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {authMode === "register"
                  ? "Create Account & Continue"
                  : "Log In & Continue"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
