"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Zap } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import Button from "@/components/ui/Button";

const NAV_LINKS = [
  { label: "Create Card", href: "/create" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Templates", href: "/#templates" },
];

export default function Navbar() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-slate-950/80 backdrop-blur-xl border-b border-white/5 shadow-xl shadow-black/20"
          : "bg-transparent"
      }`}
    >
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          id="navbar-logo"
          className="flex items-center gap-2 group"
          aria-label="EventFlow Home"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30 group-hover:shadow-violet-500/50 transition-shadow duration-200">
            <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-bold text-white tracking-tight">
            Event<span className="text-violet-400">Flow</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                id={`nav-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-150"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          {session?.user ? (
            <>
              {(session.user as { role?: string }).role === "ADMIN" && (
                <Button
                  id="navbar-admin-btn"
                  variant="ghost"
                  size="sm"
                  href="/admin"
                >
                  Admin Panel
                </Button>
              )}
              <Button
                id="navbar-dashboard-btn"
                variant="primary"
                size="sm"
                href="/dashboard"
              >
                Dashboard
              </Button>
              <Button
                id="navbar-logout-btn"
                variant="ghost"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button
                id="navbar-login-btn"
                variant="ghost"
                size="sm"
                href="/login"
              >
                Log in
              </Button>
              <Button
                id="navbar-register-btn"
                variant="primary"
                size="sm"
                href="/register"
              >
                Get started free
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          id="navbar-mobile-toggle"
          className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Menu Dropdown */}
      <div
        className={`md:hidden transition-all duration-300 ease-in-out overflow-hidden ${
          isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-slate-950/95 backdrop-blur-xl border-b border-white/5 px-4 pb-6 pt-2 space-y-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              id={`mobile-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              className="block px-4 py-3 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
              onClick={() => {
                setTimeout(() => setIsOpen(false), 150);
              }}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 flex flex-col gap-2">
            {session?.user ? (
              <>
                {(session.user as { role?: string }).role === "ADMIN" && (
                  <Button
                    id="mobile-admin-btn"
                    variant="ghost"
                    size="md"
                    href="/admin"
                    className="w-full"
                    onClick={() => setIsOpen(false)}
                  >
                    Admin Panel
                  </Button>
                )}
                <Button
                  id="mobile-dashboard-btn"
                  variant="primary"
                  size="md"
                  href="/dashboard"
                  className="w-full"
                >
                  Dashboard
                </Button>
                <Button
                  id="mobile-logout-btn"
                  variant="outline"
                  size="md"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="w-full"
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button
                  id="mobile-login-btn"
                  variant="outline"
                  size="md"
                  href="/login"
                  className="w-full"
                >
                  Log in
                </Button>
                <Button
                  id="mobile-register-btn"
                  variant="primary"
                  size="md"
                  href="/register"
                  className="w-full"
                >
                  Get started free
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
