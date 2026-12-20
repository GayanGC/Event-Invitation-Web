"use client";

import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import Button from "@/components/ui/Button";

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 pt-16"
    >
      {/* Layered gradient background */}
      <div className="absolute inset-0 bg-slate-950" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(120,60,220,0.35),transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_80%,rgba(56,130,246,0.12),transparent)]" />

      {/* Animated grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* Floating orbs */}
      <div className="absolute top-1/4 left-10 w-72 h-72 bg-violet-600/10 rounded-full blur-3xl animate-pulse" />
      <div
        className="absolute bottom-1/4 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: "1.5s" }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-8 backdrop-blur-sm">
          <Sparkles className="w-4 h-4" />
          <span>Weddings • Parties • Get-Togethers &amp; Reunions</span>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-[1.1] tracking-tight mb-5 sm:mb-6">
          Create unforgettable{" "}
          <span className="relative">
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
              event invitations
            </span>
            {/* Underline glow */}
            <span className="absolute -bottom-1 left-0 right-0 h-px bg-gradient-to-r from-violet-500/0 via-violet-400/60 to-violet-500/0" />
          </span>
        </h1>

        {/* Subtext */}
        <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed">
          Craft luxury trilingual invitations for{" "}
          <span className="text-white font-medium">Weddings</span>,{" "}
          <span className="text-white font-medium">Parties</span>, and{" "}
          <span className="text-white font-medium">Get-Togethers</span> — with
          interactive wax-seal envelopes, smart RSVP caps, Kids plate discounts,
          Bar planner analytics, and QR check-in.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-10 sm:mb-16">
          <Button
            id="hero-primary-cta"
            variant="primary"
            size="lg"
            href="/register"
            className="min-w-[200px]"
          >
            Start for free
            <ArrowRight className="w-4 h-4" />
          </Button>
          <Button
            id="hero-secondary-cta"
            variant="secondary"
            size="lg"
            href="#features"
            className="min-w-[200px]"
          >
            <CalendarDays className="w-4 h-4" />
            See how it works
          </Button>
        </div>

        {/* Social proof */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            {/* Avatar stack */}
            <div className="flex -space-x-2">
              {["🧑", "👩", "🧔", "👱"].map((emoji, i) => (
                <span
                  key={i}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 border-2 border-slate-950 flex items-center justify-center text-xs"
                >
                  {emoji}
                </span>
              ))}
            </div>
            <span>
              <strong className="text-slate-300">12,000+</strong> event
              creators
            </span>
          </div>
          <span className="hidden sm:block text-slate-700">•</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className="w-4 h-4 text-amber-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
            <span className="ml-1">
              <strong className="text-slate-300">4.9/5</strong> avg rating
            </span>
          </div>
          <span className="hidden sm:block text-slate-700">•</span>
          <span>No credit card required</span>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
        <span className="text-xs text-slate-500 tracking-widest uppercase">
          Scroll
        </span>
        <div className="w-px h-8 bg-gradient-to-b from-slate-500 to-transparent animate-pulse" />
      </div>
    </section>
  );
}
