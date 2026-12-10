"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Search, ChevronDown, Plus, Check } from "lucide-react";
import { SRI_LANKAN_VENUE_GROUPS, type WeddingVenue } from "@/lib/venues";

interface VenueSelectorProps {
  venueName: string;
  venueMapUrl?: string;
  onSelect: (venue: { venueName: string; venueMapUrl: string }) => void;
  required?: boolean;
  label?: string;
}

export default function VenueSelector({
  venueName,
  venueMapUrl = "",
  onSelect,
  required = false,
  label = "Venue / Hotel",
}: VenueSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(venueName);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(venueName);
  }, [venueName]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SRI_LANKAN_VENUE_GROUPS;

    return SRI_LANKAN_VENUE_GROUPS.map((group) => ({
      region: group.region,
      venues: group.venues.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.city.toLowerCase().includes(q) ||
          group.region.toLowerCase().includes(q)
      ),
    })).filter((g) => g.venues.length > 0);
  }, [query]);

  const trimmedQuery = query.trim();
  const hasExactMatch = useMemo(() => {
    const lower = trimmedQuery.toLowerCase();
    return SRI_LANKAN_VENUE_GROUPS.some((g) =>
      g.venues.some((v) => v.name.toLowerCase() === lower)
    );
  }, [trimmedQuery]);

  function handleSelectPreset(venue: WeddingVenue) {
    setQuery(venue.name);
    onSelect({ venueName: venue.name, venueMapUrl: venue.mapsUrl });
    setOpen(false);
  }

  function handleSelectCustom() {
    if (!trimmedQuery) return;
    onSelect({
      venueName: trimmedQuery,
      venueMapUrl:
        venueMapUrl ||
        `https://maps.google.com/?q=${encodeURIComponent(trimmedQuery + " Sri Lanka")}`,
    });
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative space-y-1">
      {label && (
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-violet-400" />
          <span>{label}</span>
        </label>
      )}

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          required={required}
          value={query}
          placeholder="Search Sri Lankan hotel, hall, or type custom venue..."
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setOpen(true);
            onSelect({ venueName: val, venueMapUrl });
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <button
          type="button"
          aria-label="Toggle venue list"
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full max-h-72 overflow-y-auto rounded-xl bg-slate-900 border border-white/15 shadow-2xl shadow-black/60 divide-y divide-white/5">
          {trimmedQuery && !hasExactMatch && (
            <button
              type="button"
              onClick={handleSelectCustom}
              className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-violet-300 hover:bg-violet-500/15 flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>
                Use custom venue: &ldquo;{trimmedQuery}&rdquo;
              </span>
            </button>
          )}

          {filteredGroups.length === 0 ? (
            <div className="px-4 py-3 text-xs text-slate-400">
              No matching hotels found. Use the custom venue option above.
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.region} className="py-1.5">
                <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-950/50">
                  {group.region}
                </div>
                {group.venues.map((v) => {
                  const selected = venueName === v.name;
                  return (
                    <button
                      key={`${group.region}-${v.name}`}
                      type="button"
                      onClick={() => handleSelectPreset(v)}
                      className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        selected
                          ? "bg-violet-600/20 text-white"
                          : "text-slate-200 hover:bg-white/5"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{v.name}</p>
                        <p className="text-[11px] text-slate-400">{v.city}</p>
                      </div>
                      {selected && (
                        <Check className="w-4 h-4 text-violet-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
