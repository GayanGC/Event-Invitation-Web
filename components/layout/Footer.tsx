import Link from "next/link";
import { Zap, Mail, Globe, MessageCircle, GitBranch } from "lucide-react";

const footerLinks = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Templates", href: "#" },
    { label: "Changelog", href: "#" },
    { label: "Roadmap", href: "#" },
  ],
  Company: [
    { label: "About", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Press", href: "#" },
    { label: "Contact", href: "#" },
  ],
  Resources: [
    { label: "Documentation", href: "#" },
    { label: "API Reference", href: "#" },
    { label: "Status", href: "#" },
    { label: "Support", href: "#" },
    { label: "Community", href: "#" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Cookie Policy", href: "#" },
    { label: "GDPR", href: "#" },
  ],
};

const socialLinks = [
  { Icon: MessageCircle, href: "#", label: "Twitter" },
  { Icon: GitBranch, href: "#", label: "GitHub" },
  { Icon: Globe, href: "#", label: "LinkedIn" },
  { Icon: Mail, href: "mailto:hello@eventflow.app", label: "Email" },
];

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4" id="footer-logo">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30">
                <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
              </span>
              <span className="text-lg font-bold text-white tracking-tight">
                Event<span className="text-violet-400">Flow</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              The modern platform for creating beautiful event invitations and
              managing RSVPs.
            </p>
            {/* Social links */}
            <div className="flex items-center gap-3">
              {socialLinks.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  id={`footer-social-${label.toLowerCase()}`}
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 flex items-center justify-center text-slate-500 hover:text-white transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
                {category}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      id={`footer-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                      className="text-sm text-slate-600 hover:text-slate-300 transition-colors duration-150"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-600">
            &copy; {new Date().getFullYear()} EventFlow, Inc. All rights
            reserved.
          </p>
          <div className="flex items-center gap-1 text-sm text-slate-600">
            <span>Made with</span>
            <span className="text-rose-500 mx-1">♥</span>
            <span>for event creators worldwide</span>
          </div>
        </div>

        {/* KINSHIP 27 attribution & contact row */}
        <div className="border-t border-white/5 mt-6 pt-5 flex flex-col sm:flex-row flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-slate-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span>
              Crafted by{" "}
              <a
                href="https://kinship27.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slate-300 hover:text-white underline underline-offset-4 decoration-white/20 hover:decoration-white/60 transition-colors"
              >
                KINSHIP 27
              </a>
            </span>
            <span aria-hidden="true" className="text-slate-600">
              •
            </span>
            <span>Gayan Chanuka</span>
            <span aria-hidden="true" className="text-slate-600">
              •
            </span>
            <span>Sri Lanka</span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-1">
            <a
              href="mailto:contactkinship27@gmail.com"
              className="hover:text-slate-200 transition-colors"
            >
              contactkinship27@gmail.com
            </a>
            <span aria-hidden="true" className="text-slate-600">
              •
            </span>
            <span className="inline-flex items-center gap-1.5">
              <a
                href="tel:0760126663"
                className="hover:text-slate-200 transition-colors"
              >
                0760126663
              </a>
              <span className="text-slate-600">/</span>
              <a
                href="https://wa.me/94760126663"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-200 transition-colors"
              >
                WhatsApp
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
