import React, { useState, useEffect, useRef } from "react";
import { CanvasSettings } from "../types";

interface AbstractPaintingProps {
  settings: CanvasSettings;
  interactive?: boolean;
  imageUrl?: string;
  isDarkMode?: boolean;
}

export default function AbstractPainting({ settings, interactive = true, imageUrl, isDarkMode = true }: AbstractPaintingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  const imgRef = useRef<HTMLImageElement>(null);

  // Determine the final realistic painting URL
  let finalImageUrl = imageUrl;
  let isValid = false;
  if (finalImageUrl) {
    const match = finalImageUrl.match(/painting_(\d+)\.png/);
    if (match) {
      const pNum = parseInt(match[1]);
      if (pNum >= 1 && pNum <= 15) {
        isValid = true;
      }
    }
  }

  if (!isValid) {
    let hash = 0;
    const key = (imageUrl || "") + (settings?.shapes?.map((s) => s.color).join("") || "ArsipAi");
    for (let i = 0; i < key.length; i++) {
      hash = (hash << 5) - hash + key.charCodeAt(i);
      hash |= 0;
    }
    const idx = (Math.abs(hash) % 15) + 1;
    finalImageUrl = `/emotions/painting_${idx}.png`;
  }

  // Reset image loaded on imageUrl change to re-trigger the cinematic fade-in
  useEffect(() => {
    if (finalImageUrl) {
      if (imgRef.current && imgRef.current.complete) {
        setIsImageLoaded(true);
      } else {
        setIsImageLoaded(false);
      }
    } else {
      setIsImageLoaded(false);
    }
  }, [finalImageUrl]);

  // Smooth mouse movement for parallax depth layers
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!interactive || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 50;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 50;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const factor = 0.45;
  const offsetX = mousePos.x * factor;
  const offsetY = mousePos.y * factor;

  return (
    <div
      id="abstract-painting-container"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full h-full overflow-hidden rounded-2xl select-none transition-all duration-[1200ms] ${isDarkMode ? "bg-neutral-950 border-white/5" : "bg-neutral-100 border-black/10"} border flex items-center justify-center group/artwork`}
      style={{
        boxShadow: isImageLoaded 
          ? isDarkMode
            ? "inset 0 0 120px rgba(0,0,0,0.95), 0 30px 60px -15px rgba(0,0,0,0.8), 0 0 60px rgba(139, 126, 159, 0.15)"
            : "inset 0 0 80px rgba(0,0,0,0.15), 0 20px 40px -15px rgba(0,0,0,0.15), 0 0 40px rgba(139, 126, 159, 0.05)"
          : isDarkMode
            ? "inset 0 0 120px rgba(0,0,0,0.95), 0 30px 60px -15px rgba(0,0,0,0.8)"
            : "inset 0 0 80px rgba(0,0,0,0.15), 0 20px 40px -15px rgba(0,0,0,0.15)"
      }}
    >
      {/* The actual generated artwork rendered image with state-driven fade-in animation */}
      <img
        ref={imgRef}
        src={finalImageUrl}
        alt="Lukisan Emosi Abstrak Modern ArsipAi"
        referrerPolicy="no-referrer"
        onLoad={() => setIsImageLoaded(true)}
        onError={() => setIsImageLoaded(true)}
        className={`w-full h-full object-cover transition-all duration-[1200ms] ease-out group-hover/artwork:scale-[1.04] ${
          isImageLoaded ? "opacity-100 scale-100 filter blur-0" : "opacity-0 scale-95 filter blur-lg"
        }`}
        style={{
          transform: `${interactive && mousePos.x ? `translate(${offsetX}px, ${offsetY}px)` : ""} ${settings?.imageFilter?.flipX ? "scaleX(-1)" : ""}`.trim() || "none",
          filter: settings?.imageFilter 
            ? `hue-rotate(${settings.imageFilter.hueRotate}deg) saturate(${settings.imageFilter.saturate}%) contrast(${settings.imageFilter.contrast}%) brightness(${settings.imageFilter.brightness}%)`
            : "none",
          zIndex: 1
        }}
      />

      {/* Dynamic Background Noise Overlay for Aesthetic Film Grain & Material Canvas feel */}
      <div 
        id="film-grain"
        className="absolute inset-0 opacity-[0.06] pointer-events-none mix-blend-overlay bg-[url('data:image/svg+xml;utf8,<svg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22><filter id=%22noise%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%224%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/></svg>')]"
        style={{ zIndex: 12 }}
      />

      {/* Luxury Frame Vignette */}
      <div 
        id="vignette" 
        className="absolute inset-0 pointer-events-none z-10" 
        style={{
          background: isDarkMode
            ? "radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0.85) 100%)"
            : "radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.1) 70%, rgba(0,0,0,0.4) 100%)"
        }}
      />

      {/* Subtle reflection shine */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-transparent pointer-events-none z-10" />

      {/* Gallery plaque badge detail */}
      {interactive && (
        <div 
          id="painting-minimalist-metadata"
          className={`absolute bottom-6 left-6 z-30 font-mono tracking-widest text-[9px] uppercase max-w-[80%] flex flex-col gap-1 items-start ${isDarkMode ? "bg-black/75 text-zinc-300 border-white/10" : "bg-white/90 text-zinc-700 border-black/10 shadow-sm"} backdrop-blur-md px-3.5 py-2 rounded-xl border opacity-90 group-hover/artwork:opacity-100 transition-all duration-500`}
          style={{
            transform: isImageLoaded ? "translateY(0)" : "translateY(10px)",
            opacity: isImageLoaded ? 1 : 0
          }}
        >
          <span className={`font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-700"} flex items-center gap-1.5`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isDarkMode ? "bg-indigo-400" : "bg-indigo-600"} animate-pulse`}></span>
            ACTUAL ARTWORK GENERATED
          </span>
          <span className="opacity-60">{settings?.style?.toUpperCase()} CONTEMPORARY · ARTWORK ART</span>
        </div>
      )}

      {/* Aesthetic Soft Museum Loading text inside the card when image is preparing to show */}
      {!isImageLoaded && interactive && (
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-3 ${isDarkMode ? "bg-neutral-950" : "bg-neutral-50"} z-20 transition-all duration-[600ms]`}>
          <div className={`w-6 h-6 rounded-full border-2 ${isDarkMode ? "border-white/10 border-t-indigo-400/80" : "border-black/10 border-t-indigo-600/80"} animate-spin`}></div>
          <span className={`font-serif text-xs italic ${isDarkMode ? "text-neutral-400" : "text-neutral-500"} animate-pulse`}>menyajikan lukisan emosi...</span>
        </div>
      )}
    </div>
  );
}
