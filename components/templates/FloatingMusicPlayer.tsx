"use client";

import { useEffect, useRef, useState } from "react";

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

  useEffect(() => {
    if (!musicUrl || autoStartTrigger === 0) return;
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.05;
    audio
      .play()
      .then(() => {
        setPlaying(true);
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
      });
  }, [musicUrl, autoStartTrigger]);

  if (!musicUrl) return null;

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.volume = 0.45;
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }

  return (
    <>
      <audio ref={audioRef} src={musicUrl} loop preload="none" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause wedding music" : "Play wedding music"}
        title={playing ? "Pause music" : "Play music"}
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 sm:bottom-6 sm:right-6 z-40 w-11 h-11 rounded-full bg-[#2B080F]/95 border border-[#C8A563] shadow-lg shadow-black/50 flex items-center justify-center gap-[3px] cursor-pointer hover:bg-[#3A0C16] transition-colors print:hidden"
      >
        <span
          className={`w-[2.5px] rounded-full bg-[#DFC487] ${
            playing ? "h-4 eq-bar" : "h-2"
          }`}
          style={{ animationDelay: "0ms" }}
        />
        <span
          className={`w-[2.5px] rounded-full bg-[#DFC487] ${
            playing ? "h-5 eq-bar" : "h-3.5"
          }`}
          style={{ animationDelay: "220ms" }}
        />
        <span
          className={`w-[2.5px] rounded-full bg-[#DFC487] ${
            playing ? "h-3.5 eq-bar" : "h-2.5"
          }`}
          style={{ animationDelay: "420ms" }}
        />
      </button>
    </>
  );
}
