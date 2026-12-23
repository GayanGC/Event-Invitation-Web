"use client";

import { Check, Sparkles } from "lucide-react";
import {
  getTemplatesForCategory,
  type CuratedTemplate,
} from "@/lib/templates";
import type { EventCategory } from "@/models/WeddingEvent";

interface TemplatePickerGridProps {
  eventType: EventCategory;
  selectedTemplateId?: string;
  onSelect: (template: CuratedTemplate) => void;
}

export default function TemplatePickerGrid({
  eventType,
  selectedTemplateId,
  onSelect,
}: TemplatePickerGridProps) {
  const templates = getTemplatesForCategory(eventType);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          Choose a Visual Template
        </label>
        <span className="text-[11px] text-slate-500">
          Instant live preview
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {templates.map((tpl) => {
          const isSelected = selectedTemplateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelect(tpl)}
              className={`group relative text-left rounded-2xl p-2.5 border transition-all cursor-pointer ${
                isSelected
                  ? "border-violet-400 bg-violet-500/15 ring-2 ring-violet-500/30"
                  : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
              }`}
            >
              {/* Miniature Card Visual Swatch */}
              {tpl.assets ? (
                <div
                  className="relative h-24 w-full rounded-xl overflow-hidden flex flex-col items-center justify-center text-center mb-2.5 p-2"
                  style={{
                    background: tpl.bgGradient,
                    border: `1.5px solid ${tpl.accentColor}`,
                    color: tpl.textColor,
                  }}
                >
                  {tpl.assets.bgImage && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={tpl.assets.bgImage}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-45"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: tpl.isDark
                            ? "rgba(9, 13, 22, 0.45)"
                            : "rgba(255, 255, 255, 0.35)",
                        }}
                      />
                    </>
                  )}
                  {tpl.assets.frame && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={tpl.assets.frame}
                      alt=""
                      className="absolute inset-1 w-[calc(100%-0.5rem)] h-[calc(100%-0.5rem)] object-contain pointer-events-none opacity-45"
                    />
                  )}
                  {tpl.assets.topLeft && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={tpl.assets.topLeft}
                      alt=""
                      className="absolute -top-0.5 -left-0.5 w-8 max-h-9 h-auto object-contain pointer-events-none opacity-85"
                    />
                  )}
                  {tpl.assets.bottomRight && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={tpl.assets.bottomRight}
                      alt=""
                      className="absolute -bottom-0.5 -right-0.5 w-8 max-h-9 h-auto object-contain pointer-events-none opacity-85"
                    />
                  )}
                  {tpl.assets.centerpiece ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={tpl.assets.centerpiece}
                      alt={tpl.name}
                      className="relative z-10 h-16 w-auto object-contain"
                    />
                  ) : (
                    <div className="relative z-10 flex flex-col items-center justify-center px-7">
                      <span
                        className="text-[9px] uppercase tracking-[0.2em] font-semibold opacity-90"
                        style={{ color: tpl.isDark ? tpl.accentColor : tpl.themeColor }}
                      >
                        {tpl.badge}
                      </span>
                      <span
                        className={`text-sm font-bold leading-tight mt-0.5 ${
                          tpl.fontStyle === "CALLIGRAPHY"
                            ? "italic font-serif"
                            : tpl.fontStyle === "ROYAL_SERIF"
                            ? "font-serif"
                            : "font-sans"
                        }`}
                      >
                        {tpl.name.split(" ").slice(0, 2).join(" ")}
                      </span>
                    </div>
                  )}
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 z-20 w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center shadow">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
              ) : (
              <div
                className="relative h-24 w-full rounded-xl overflow-hidden p-2.5 flex flex-col items-center justify-center text-center mb-2.5"
                style={{
                  background: tpl.bgGradient,
                  border: `1.5px solid ${tpl.accentColor}`,
                  color: tpl.textColor,
                }}
              >
                <div
                  className="w-full h-full rounded-lg flex flex-col items-center justify-center px-2"
                  style={{
                    border: `1px solid ${tpl.accentColor}66`,
                  }}
                >
                  <span
                    className="text-[9px] uppercase tracking-[0.2em] font-semibold opacity-80"
                    style={{ color: tpl.accentColor }}
                  >
                    {tpl.badge}
                  </span>
                  <span
                    className={`text-sm font-bold leading-tight mt-0.5 ${
                      tpl.fontStyle === "CALLIGRAPHY"
                        ? "italic font-serif"
                        : tpl.fontStyle === "ROYAL_SERIF"
                        ? "font-serif"
                        : "font-sans"
                    }`}
                  >
                    {tpl.name.split(" ").slice(0, 2).join(" ")}
                  </span>
                  <div className="flex items-center gap-1 mt-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-white/30"
                      style={{ backgroundColor: tpl.bgColor }}
                    />
                    <span
                      className="w-3 h-3 rounded-full border border-white/30"
                      style={{ backgroundColor: tpl.themeColor }}
                    />
                    <span
                      className="w-3 h-3 rounded-full border border-white/30"
                      style={{ backgroundColor: tpl.accentColor }}
                    />
                  </div>
                </div>

                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center shadow">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>
              )}

              <p className="text-xs font-semibold text-white truncate">
                {tpl.name}
              </p>
              <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                {tpl.tagline}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
