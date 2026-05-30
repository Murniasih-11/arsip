import React, { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";

interface AestheticLoadingProps {
  isDarkMode?: boolean;
}

export default function AestheticLoading({ isDarkMode = true }: AestheticLoadingProps) {
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [fadeState, setFadeState] = useState<"in" | "out">("in");

  const quotes = [
    "Menganalisis curahan hati...",
    "Mengekstrak nuansa emosi...",
    "Menyusun skema warna...",
    "Menerjemahkan pesan sastra...",
    "Membentuk sapuan kuas...",
    "Menyiapkan lukisan abstrak..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setFadeState("out");
      setTimeout(() => {
        setCurrentQuoteIndex((prev) => (prev + 1) % quotes.length);
        setFadeState("in");
      }, 800); // Wait for fade-out to complete
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div id="aesthetic-loading" className="flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto min-h-[300px]">
      {/* Immersive animated central aperture icon representing the "ARSIP" lens */}
      <div className="relative mb-12 flex items-center justify-center">
        <div className={`absolute w-24 h-24 rounded-full border ${isDarkMode ? "border-white/5" : "border-black/5"} animate-ping duration-[3500ms]`}></div>
        <div className={`absolute w-16 h-16 rounded-full border ${isDarkMode ? "border-white/10" : "border-black/10"} animate-pulse duration-[2000ms]`}></div>
        <div className={`w-10 h-10 rounded-full border ${isDarkMode ? "border-white/30 bg-neutral-950/40" : "border-black/20 bg-white/40"} flex items-center justify-center backdrop-blur`}>
          <div className={`w-1.5 h-1.5 ${isDarkMode ? "bg-white" : "bg-neutral-900"} rounded-full animate-pulse`}></div>
        </div>
      </div>

      {/* Narrative Loading poetry subtitles */}
      <div className="h-16 flex items-center justify-center">
        <p
          id="loading-poetic-quote"
          className={`font-serif text-lg italic ${isDarkMode ? "text-neutral-300" : "text-neutral-700"} transition-all duration-1000 ${
            fadeState === "in" ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          &ldquo;{quotes[currentQuoteIndex]}&rdquo;
        </p>
      </div>

      <div className="mt-8 flex flex-col items-center gap-1.5">
        <span className="font-mono text-[9px] tracking-[0.25em] text-neutral-500 uppercase animate-pulse">
          Mengarsipkan Emosi...
        </span>
        <div className={`w-24 h-[1px] ${isDarkMode ? "bg-neutral-900" : "bg-neutral-200"} overflow-hidden relative rounded-full`}>
          <div className={`absolute top-0 left-0 h-full w-12 ${isDarkMode ? "bg-white/40" : "bg-black/20"} rounded-full animate-[loading-bar_1.8s_infinite] origin-left`}></div>
        </div>
      </div>

      {/* Styled inline animation for loading bar loop to prevent excessive external styles */}
      <style>{`
        @keyframes loading-bar {
          0% {
            transform: translateX(-100%) scaleX(0.5);
          }
          50% {
            transform: translateX(50%) scaleX(1.5);
          }
          100% {
            transform: translateX(200%) scaleX(0.5);
          }
        }
      `}</style>
    </div>
  );
}
