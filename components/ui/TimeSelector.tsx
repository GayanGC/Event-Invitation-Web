"use client";

import { Clock } from "lucide-react";

interface TimeSelectorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

const HOURS = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
];

const MINUTES = ["00", "15", "30", "45"];

const PRESETS = ["09:30 AM", "10:30 AM", "06:30 PM"];

function parseTimeString(raw: string): {
  hour: string;
  minute: string;
  period: "AM" | "PM";
} {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) {
    return { hour: "10", minute: "30", period: "AM" };
  }
  const h = match[1].padStart(2, "0");
  const m = MINUTES.includes(match[2]) ? match[2] : "00";
  const p = match[3].toUpperCase() === "PM" ? "PM" : "AM";
  return {
    hour: HOURS.includes(h) ? h : "10",
    minute: m,
    period: p,
  };
}

export default function TimeSelector({
  value,
  onChange,
  label = "Event Time",
}: TimeSelectorProps) {
  const { hour, minute, period } = parseTimeString(value || "10:30 AM");

  function update(nextHour: string, nextMinute: string, nextPeriod: "AM" | "PM") {
    onChange(`${nextHour}:${nextMinute} ${nextPeriod}`);
  }

  return (
    <div className="space-y-2">
      {label && (
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <Clock className="w-3.5 h-3.5 text-violet-400" />
          <span>{label}</span>
        </label>
      )}

      <div className="grid grid-cols-3 gap-2">
        <select
          aria-label="Hour"
          value={hour}
          onChange={(e) => update(e.target.value, minute, period)}
          className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>

        <select
          aria-label="Minute"
          value={minute}
          onChange={(e) => update(hour, e.target.value, period)}
          className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          {MINUTES.map((m) => (
            <option key={m} value={m}>
              :{m}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 rounded-xl bg-slate-800 border border-white/10 p-0.5">
          {(["AM", "PM"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => update(hour, minute, p)}
              className={`rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                period === p
                  ? "bg-violet-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            className={`px-2 py-0.5 rounded-md text-[11px] border transition-colors cursor-pointer ${
              value === preset
                ? "bg-violet-500/20 border-violet-400/50 text-violet-200"
                : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
}
