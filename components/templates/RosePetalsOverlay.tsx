"use client";

import type { CSSProperties } from "react";

interface RosePetalsOverlayProps {
  burstKey?: number;
}

const AMBIENT_PETALS = [
  { left: "4%", size: 10, delay: "0s", duration: "12s", color: "rgba(136,19,55,0.55)" },
  { left: "11%", size: 8, delay: "2.1s", duration: "14s", color: "rgba(244,169,184,0.48)" },
  { left: "18%", size: 11, delay: "4.2s", duration: "11.5s", color: "rgba(110,20,35,0.52)" },
  { left: "25%", size: 9, delay: "1.3s", duration: "13.5s", color: "rgba(251,207,232,0.45)" },
  { left: "33%", size: 10, delay: "5.4s", duration: "12.5s", color: "rgba(159,18,57,0.5)" },
  { left: "41%", size: 8, delay: "0.7s", duration: "15s", color: "rgba(244,169,184,0.44)" },
  { left: "48%", size: 11, delay: "3.3s", duration: "11.8s", color: "rgba(136,19,55,0.52)" },
  { left: "56%", size: 9, delay: "6.1s", duration: "13.2s", color: "rgba(251,207,232,0.45)" },
  { left: "63%", size: 10, delay: "1.9s", duration: "12.8s", color: "rgba(110,20,35,0.55)" },
  { left: "70%", size: 8, delay: "4.8s", duration: "14.2s", color: "rgba(244,169,184,0.48)" },
  { left: "77%", size: 11, delay: "0.4s", duration: "11.2s", color: "rgba(159,18,57,0.5)" },
  { left: "84%", size: 9, delay: "2.8s", duration: "13.6s", color: "rgba(251,207,232,0.42)" },
  { left: "90%", size: 10, delay: "5.0s", duration: "12.2s", color: "rgba(136,19,55,0.55)" },
  { left: "95%", size: 8, delay: "1.1s", duration: "14.5s", color: "rgba(244,169,184,0.46)" },
  { left: "37%", size: 9, delay: "7.2s", duration: "13.8s", color: "rgba(110,20,35,0.48)" },
  { left: "67%", size: 10, delay: "6.6s", duration: "12.4s", color: "rgba(251,207,232,0.45)" },
];

const BURST_PETALS = Array.from({ length: 24 }, (_, i) => ({
  left: `${4 + ((i * 39) % 92)}%`,
  size: 9 + (i % 4) * 2,
  delay: `${(i % 6) * 0.12}s`,
  driftX: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 9)}px`,
  color:
    i % 3 === 0
      ? "rgba(244,169,184,0.8)"
      : i % 3 === 1
      ? "rgba(159,18,57,0.78)"
      : "rgba(110,20,35,0.8)",
}));

export default function RosePetalsOverlay({
  burstKey = 0,
}: RosePetalsOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden print:hidden"
    >
      {AMBIENT_PETALS.map((p, idx) => (
        <span
          key={`amb-${idx}`}
          className="velvet-petal-sway absolute -top-6 rounded-tl-full rounded-br-full"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size * 1.3}px`,
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}

      {burstKey > 0 &&
        BURST_PETALS.map((b, idx) => (
          <span
            key={`burst-${burstKey}-${idx}`}
            className="velvet-petal-burst absolute -top-6 rounded-tl-full rounded-br-full"
            style={
              {
                left: b.left,
                width: `${b.size}px`,
                height: `${b.size * 1.3}px`,
                backgroundColor: b.color,
                animationDelay: b.delay,
                "--burst-x": b.driftX,
              } as CSSProperties
            }
          />
        ))}
    </div>
  );
}
