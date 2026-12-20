"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

interface AnalyticsChartsProps {
  rsvpData: { name: string; value: number; color: string }[];
  barData: { drink: string; servings: number }[];
  plateData: { category: string; count: number }[];
}

export default function EventAnalyticsCharts({
  rsvpData,
  barData,
  plateData,
}: AnalyticsChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 min-w-0 max-w-full">
      {/* RSVP Breakdown */}
      <div className="min-w-0 max-w-full rounded-2xl bg-white/[0.03] border border-white/10 p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3 sm:mb-4">
          RSVP Status Breakdown
        </h3>
        <div className="w-full min-w-0 overflow-hidden h-[220px] sm:h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={rsvpData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={4}
              >
                {rsvpData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "10px",
                  color: "#fff",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-slate-300 mt-2">
          {rsvpData.map((item) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>
                {item.name}: {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Adults vs Kids Plates */}
      <div className="min-w-0 max-w-full rounded-2xl bg-white/[0.03] border border-white/10 p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3 sm:mb-4">
          Confirmed Plates (Adults vs Kids)
        </h3>
        <div className="w-full min-w-0 overflow-hidden h-[220px] sm:h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={plateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "10px",
                  color: "#fff",
                }}
              />
              <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Planner Preferences */}
      <div className="min-w-0 max-w-full rounded-2xl bg-white/[0.03] border border-white/10 p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3 sm:mb-4">
          Alcoholic vs Non-Alcoholic Headcount
        </h3>
        <div className="w-full min-w-0 overflow-hidden h-[220px] sm:h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="drink" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "10px",
                  color: "#fff",
                }}
              />
              <Bar dataKey="servings" fill="#ec4899" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
