import React from "react";
import { Volume2, VolumeX } from "lucide-react";

interface AmbientSoundToggleProps {
  colorHex?: string;
  isPlaying: boolean;
  onToggle: () => void;
}

export default function AmbientSoundToggle({
  isPlaying,
  onToggle,
}: AmbientSoundToggleProps) {
  return (
    <button
      id="ambient-sound-toggle-btn"
      onClick={onToggle}
      title={isPlaying ? "Senyapkan Musik Museum" : "Putar Musik Museum"}
      className={`group flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 font-mono text-xs cursor-pointer select-none transition-all duration-500 hover:border-white/30 ${
        isPlaying
          ? "bg-white/10 text-white font-medium shadow-[0_0_20px_rgba(214,202,221,0.15)] scale-[1.02]"
          : "bg-black/50 text-neutral-400 hover:text-white"
      }`}
    >
      <span className="relative flex h-2 w-2">
        {isPlaying && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-300 opacity-75" />
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${
            isPlaying ? "bg-indigo-300" : "bg-neutral-600"
          }`}
        />
      </span>

      {isPlaying ? (
        <>
          <Volume2 size={13} className="animate-pulse text-indigo-300" />
          <span className="tracking-wide">MUSIK: ON</span>
        </>
      ) : (
        <>
          <VolumeX size={13} className="group-hover:translate-x-[-1px] transition-transform" />
          <span className="tracking-wide text-neutral-400 group-hover:text-neutral-300">
            MUSIK: OFF
          </span>
        </>
      )}
    </button>
  );
}
