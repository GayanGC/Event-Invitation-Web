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
              {tpl.id === "royal-burgundy-kandyan" ? (
                <div
                  className="relative h-24 w-full rounded-xl overflow-hidden flex flex-col items-center justify-center text-center mb-2.5"
                  style={{
                    background: "linear-gradient(180deg, #FBF6EE 0%, #F5ECDF 100%)",
                    border: "1.5px solid #C8A563",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/templates/royal-burgundy/floral-top-left.webp"
                    alt=""
                    className="absolute top-0 left-0 w-10 h-auto pointer-events-none"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/templates/royal-burgundy/floral-bottom-right.webp"
                    alt=""
                    className="absolute bottom-0 right-0 w-10 h-auto pointer-events-none"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/templates/royal-burgundy/kandyan-couple.webp"
                    alt={tpl.name}
                    className="relative z-10 h-16 w-auto object-contain"
                  />
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 z-20 w-5 h-5 rounded-full bg-[#6E1423] text-white flex items-center justify-center shadow">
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
