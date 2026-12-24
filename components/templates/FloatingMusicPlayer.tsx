"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface FloatingMusicPlayerProps {
  musicUrl: string | null;
  autoStartTrigger?: number;
}

export default function FloatingMusicPlayer({
  musicUrl,
  autoStartTrigger = 0,
}: FloatingMusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    if (!hint) return;
    const timer = window.setTimeout(() => setHint(null), 4000);
    return () => window.clearTimeout(timer);
  }, [hint]);

  useEffect(() => {
    if (!musicUrl || autoStartTrigger === 0) return;
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.05;
    audio
      .play()
      .then(() => {
        setHint(null);
        let v = 0.05;
        const fade = window.setInterval(() => {
          v = Math.min(0.45, v + 0.05);
          if (audioRef.current) {
            audioRef.current.volume = v;
          }
          if (v >= 0.45) {
            window.clearInterval(fade);
          }
        }, 120);
      })
      .catch(() => {
        setPlaying(false);
        setHint("Tap for sound");
      });
  }, [musicUrl, autoStartTrigger]);

  if (!musicUrl) return null;

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setHint(null);
    } else {
      audio.volume = 0.45;
      audio
        .play()
        .then(() => setHint(null))
        .catch(() => {
          setPlaying(false);
          setHint("Audio unavailable");
        });
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={musicUrl}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setHint("Audio unavailable");
        }}
      />
      <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 print:hidden">
        {hint && (
          <span className="px-2.5 py-1 rounded-full bg-[#2B080F]/90 border border-[#C8A563]/50 text-[#EBD7AC] text-[10px] font-medium tracking-wide shadow-md backdrop-blur-sm">
            {hint}
          </span>
        )}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Sound On — tap to mute" : "Muted — tap to play"}
          title={playing ? "Sound On" : "Muted"}
          className="h-10 px-3.5 rounded-full bg-[#2B080F]/95 border border-[#C8A563]/80 shadow-lg shadow-black/50 inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-[#3A0C16] transition-colors"
        >
          {playing ? (
            <Volume2 className="w-3.5 h-3.5 text-[#DFC487]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-[#EBD7AC]/75" />
          )}
          <span className="text-[11px] font-medium tracking-wide text-[#F6E9C8]">
            {playing ? "Sound On" : "Muted"}
          </span>
        </button>
      </div>
    </>
  );
}
