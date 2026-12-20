"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Zap,
  LayoutDashboard,
  LogOut,
  Sparkles,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";

interface DashboardShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    plan?: string;
    role?: string;
  };
  children: React.ReactNode;
}

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = (
    <>
      <Link
        href="/dashboard"
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
          pathname === "/dashboard"
            ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
            : "text-slate-400 hover:text-white hover:bg-white/5"
        }`}
      >
        <LayoutDashboard className="w-4 h-4 shrink-0" />
        My Events
      </Link>
      {user.role === "ADMIN" && (
        <Link
          href="/admin"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            pathname?.startsWith("/admin")
              ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
              : "text-amber-300/90 hover:text-amber-200 hover:bg-amber-500/10"
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          Admin Panel
        </Link>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col md:flex-row max-w-full">
      {/* Mobile Compact Header */}
      <header className="md:hidden sticky top-0 z-40 bg-slate-900/95 backdrop-blur-xl border-b border-white/10">
        <div className="h-14 px-4 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30 shrink-0">
              <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
            </span>
            <span className="text-base font-bold tracking-tight truncate">
              Event<span className="text-violet-400">Flow</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Toggle dashboard menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-3 bg-slate-900/95">
            <nav className="space-y-1">{navLinks}</nav>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-xs font-bold shrink-0">
                  {(user.name ?? "U").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user.name ?? "Host"}
                  </p>
                  <span className="text-[11px] text-violet-300 uppercase font-semibold">
                    {user.plan ?? "free"} plan
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900/60 border-r border-white/10 flex-col justify-between shrink-0">
        <div>
          <div className="h-16 px-6 flex items-center border-b border-white/10">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30">
                <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
              </span>
              <span className="text-lg font-bold tracking-tight">
                Event<span className="text-violet-400">Flow</span>
              </span>
            </Link>
          </div>

          <nav className="p-4 space-y-1">{navLinks}</nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-sm font-bold shrink-0">
              {(user.name ?? "U").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white truncate">
                {user.name ?? "Host"}
              </p>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-violet-400" />
                <span className="text-xs text-violet-300 uppercase font-semibold">
                  {user.plan ?? "free"} plan
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 border border-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 max-w-full p-3.5 sm:p-6 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
