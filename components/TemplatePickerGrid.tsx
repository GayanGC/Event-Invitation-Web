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
              <div
                className="relative aspect-[16/9] w-full rounded-xl overflow-hidden mb-2.5 bg-slate-900"
                style={{
                  background: tpl.bgGradient,
                  border: `1px solid ${tpl.accentColor}66`,
                }}
              >
                {tpl.assets?.preview && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={tpl.assets.preview}
                    alt={tpl.name}
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 z-20 w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center shadow">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>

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
