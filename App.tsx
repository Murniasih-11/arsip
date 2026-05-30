import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Trash2, 
  History, 
  BookOpen, 
  Calendar, 
  ArrowRight, 
  Share2, 
  Plus, 
  Info, 
  Compass, 
  Eye, 
  Heart,
  RefreshCw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Download,
  Sun,
  Moon
} from "lucide-react";
import { ArchiveEntry, CanvasSettings } from "./types";
import AbstractPainting from "./components/AbstractPainting";
import AmbientSoundToggle from "./components/AmbientSoundToggle";
import AestheticLoading from "./components/AestheticLoading";
import { generateProceduralAbstractSvg } from "./utils/painting";

// Import pre-generated genuine hand-painted high-quality textured masterpieces
import seed1Img from "../assets/seed-1.png";
import seed2Img from "../assets/seed-2.png";

// Pre-loaded premium historical seed entries, styled beautifully reflecting the updated schema
const SEED_ARCHIVES: ArchiveEntry[] = [
  {
    id: "seed-1",
    timestamp: "2026-05-28T07:20:00Z",
    authorName: "Murniasih",
    curhat: "Aku berdiri di stasiun kereta yang sepi malam ini, memandangi hujan gerimis jatuh membasahi aspal. Ada perasaan rindu yang tidak beralamat, ingin pulang tapi tidak tahu kemana.",
    emotionName: "Pualam Retak",
    colorHex: "#3c4a60",
    palette: ["#141a24", "#303d52", "#8B7E9F", "#d0d5dd"],
    poem: "Kereta membawa pergi bayang-bayang,\nmeninggalkan gerimis pada jalan basah.\nKita adalah dua arah tanpa rumah,\nsaling mencari jalan pulang.",
    explanation: "Ungkapan rasa Anda mencerminkan duka kontemplatif yang mendalam. Kesunyian menjadi ruang bagi jiwa untuk memproses perasaan secara mandiri.",
    colorExplanation: "Biru kelam melambangkan kerinduan, abu-abu melambangkan kesunyian, dan lavender mengekspresikan harapan pemulihan.",
    paintingDescription: "Sapuan kuas vertikal dengan gradasi biru-abu dan kabut ungu tipis.",
    canvasSettings: {
      style: "liquid",
      animationSpeed: 0.8,
      particlesCount: 15,
      shapes: [
        { type: "blob", color: "#3c4a60", size: 65, x: 25, y: 35, blur: 40, opacity: 0.6 },
        { type: "orb", color: "#141a24", size: 50, x: 75, y: 65, blur: 30, opacity: 0.5 },
        { type: "wave", color: "#8B7E9F", size: 40, x: 50, y: 50, blur: 10, opacity: 0.4 }
      ]
    },
    imageUrl: "/emotions/painting_8.png",
    isUserCreated: false,
    primaryEmotion: "sedih",
    secondaryEmotion: "kesepian",
    intensity: 85,
    tone: "melankolis sepi",
    textureExplanation: "Sapuan kuas vertikal yang melambangkan rintik air gerimis di stasiun sepi.",
    shapeExplanation: "Pusaran kabut ungu and bentuk organik melambangkan selimut kehangatan bagi jiwa yang sepi.",
    isFavorite: false
  },
  {
    id: "seed-2",
    timestamp: "2026-05-28T04:15:00Z",
    authorName: "Bayu Temaram",
    curhat: "Kadang rasanya semua terlalu cepat berlalu. Aku takut kehilangan waktu untuk bicara secara jujur dengan diriku sendiri. Terlalu sibuk menyenangkan ekspektasi orang lain.",
    emotionName: "Deru Terpenjara",
    colorHex: "#e68a00",
    palette: ["#18120b", "#3d2b1f", "#e68a00", "#FDFBF7"],
    poem: "Kebisingan di luar menuntut kepatuhan,\nsedangkan suaramu sendiri hampir lumat.\nBiarkan hening meretas batas,\nmengembalian jiwamu yang bebas.",
    explanation: "Ada ketegangan psikologis yang kuat antara ekspektasi luar dan integritas diri Anda. Warna oranye melambangkan dorongan otentik untuk membebaskan batin.",
    colorExplanation: "Oranye hangat melambangkan energi keberanian, dan charcoal melambangkan tekanan ekspektasi yang ingin dilepaskan.",
    paintingDescription: "Gesekan warna tebal berlawanan arah dengan aksen kontras oranye menyala.",
    canvasSettings: {
      style: "orbit",
      animationSpeed: 1.5,
      particlesCount: 22,
      shapes: [
        { type: "orb", color: "#e68a00", size: 55, x: 50, y: 50, blur: 25, opacity: 0.55 },
        { type: "streak", color: "#FDFBF7", size: 70, x: 45, y: 60, blur: 12, opacity: 0.4 },
        { type: "blob", color: "#3d2b1f", size: 40, x: 30, y: 25, blur: 30, opacity: 0.7 }
      ]
    },
    imageUrl: "/emotions/painting_15.png",
    isUserCreated: false,
    primaryEmotion: "cemas",
    secondaryEmotion: "overthinking",
    intensity: 90,
    tone: "agresif tertekan",
    textureExplanation: "Gesekan palette knife tebal horizontal yang melambangkan tumpukan ekspektasi luar.",
    shapeExplanation: "Letupan melingkar oranye terang melambangkan letupan keberanian orisinil untuk merdeka.",
    isFavorite: false
  }
];

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [authorName, setAuthorName] = useState("");
  const [curhatText, setCurhatText] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeEntry, setActiveEntry] = useState<ArchiveEntry | null>(null);
  const [archives, setArchives] = useState<ArchiveEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const [showAbout, setShowAbout] = useState(false);
  const [showIntro, setShowIntro] = useState(true); // Smooth intro landing page
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);

  // Speech to text states
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Read out loud assistant states (Voice Mode)
  const [isReadingSpeaker, setIsReadingSpeaker] = useState(false);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Suggested writing prompts to inspire users
  const writingPrompts = [
    "Ada rindu yang tak tahu harus tertuju ke mana...",
    "Lelah mengejar mimpi yang selalu saja menjauh...",
    "Gemuruh malam yang sunyi diredam senyuman palsu...",
    "Ada luka lama yang mendadak perih kembali malam ini...",
    "Ketakutan akan hari esok yang tak pasti menghadang..."
  ];

  // Cursor particle trail canvas ref and implementation
  const introCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!showIntro) return;
    const canvas = introCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      alpha: number;
      decay: number;
      sparkle: boolean;
      sparkleSpeed: number;
    }

    const particles: Particle[] = [];
    const idleParticles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number; maxAlpha: number; rate: number }[] = [];
    const maxIdleParticles = 40;

    // Initialize idle background stardust
    for (let i = 0; i < maxIdleParticles; i++) {
      idleParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.35 - 0.1, // Float upwards slowly
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.4,
        maxAlpha: Math.random() * 0.5 + 0.15,
        rate: Math.random() * 0.004 + 0.002
      });
    }

    const colors = [
      "rgba(139, 126, 159, ", // Indigo-gray
      "rgba(163, 141, 184, ", // Lavender
      "rgba(230, 139, 94, ",  // Warm peach/orange
      "rgba(253, 245, 230, ", // Cozy ivory
      "rgba(43, 194, 161, ",  // Sage/mint
      "rgba(147, 197, 253, ", // Soft blue
      "rgba(255, 255, 255, "  // White
    ];

    let lastX = 0;
    let lastY = 0;
    let hasMoved = false;

    const spawnParticles = (x: number, y: number, count = 2) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.4 + 0.4;
        const colorBase = colors[Math.floor(Math.random() * colors.length)];
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed * 0.75 + (Math.random() - 0.5) * 0.3,
          vy: Math.sin(angle) * speed * 0.75 - Math.random() * 0.5 - 0.3, // float up
          size: Math.random() * 3.5 + 1.2,
          color: colorBase,
          alpha: 1.0,
          decay: Math.random() * 0.012 + 0.008,
          sparkle: Math.random() > 0.4,
          sparkleSpeed: Math.random() * 0.15 + 0.05
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      if (!hasMoved) {
        lastX = x;
        lastY = y;
        hasMoved = true;
        return;
      }

      const dist = Math.hypot(x - lastX, y - lastY);
      if (dist > 3) {
        // Spawn more particles when moving faster
        const count = Math.min(8, Math.floor(dist / 4) + 1);
        spawnParticles(x, y, count);
        lastX = x;
        lastY = y;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const x = e.touches[0].clientX;
        const y = e.touches[0].clientY;
        spawnParticles(x, y, 2);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw and update idle particles (background stardust)
      for (let i = 0; i < idleParticles.length; i++) {
        const p = idleParticles[i];
        p.x += p.vx;
        p.y += p.vy;

        // Pulse alpha
        p.alpha += p.rate;
        if (p.alpha > p.maxAlpha || p.alpha < 0.02) {
          p.rate = -p.rate;
        }

        // Keep inside boundaries
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) {
          p.y = height;
          p.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.02, p.alpha).toFixed(3)})`;
        ctx.fill();
      }

      // 2. Draw and update interactive cursor trail particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        let drawAlpha = p.alpha;
        if (p.sparkle) {
          drawAlpha = p.alpha * (0.3 + Math.abs(Math.sin(Date.now() * p.sparkleSpeed)) * 0.7);
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.alpha, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${drawAlpha.toFixed(3)})`;

        // Glowing effect
        if (p.size > 2.5) {
          ctx.shadowBlur = p.size * 2.5;
          ctx.shadowColor = `${p.color}0.8)`;
        }

        ctx.fill();
        ctx.restore();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
      cancelAnimationFrame(animationId);
    };
  }, [showIntro]);

  // Load saved archive entries from LocalStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("arsipai_emotions_v2");
      let dataList: ArchiveEntry[] = [];
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          dataList = parsed;
        } else {
          dataList = SEED_ARCHIVES;
        }
      } else {
        dataList = SEED_ARCHIVES;
      }
      
      // Enriched to ensure that every loaded or seed archive entry has a valid, beautiful, framed abstract canvas image
      const enriched = dataList.map(item => {
        if (!item.imageUrl) {
          return {
            ...item,
            imageUrl: generateProceduralAbstractSvg(item.palette, item.canvasSettings.style, item.emotionName, item.curhat)
          };
        }
        return item;
      });

      setArchives(enriched);
      localStorage.setItem("arsipai_emotions_v2", JSON.stringify(enriched));
    } catch (e) {
      console.error("Gagal memuat arsip lokal:", e);
      const enrichedSeed = SEED_ARCHIVES.map(item => ({
        ...item,
        imageUrl: generateProceduralAbstractSvg(item.palette, item.canvasSettings.style, item.emotionName, item.curhat)
      }));
      setArchives(enrichedSeed);
    }
  }, []);

  // Set up speech recognition on mount if supported
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = "id-ID";

      rec.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setCurhatText((prev) => (prev ? prev + " " + transcript : transcript));
        triggerNotification("Suara Anda berhasil diterjemahkan.");
      };

      rec.onerror = (event: any) => {
        console.error("Kesalahan Speech Recognition:", event);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Save updates to localStorage
  const saveToLocalStorage = (updated: ArchiveEntry[]) => {
    localStorage.setItem("arsipai_emotions_v2", JSON.stringify(updated));
    setArchives(updated);
  };

  const handleApplyPrompt = (promptText: string) => {
    setCurhatText(promptText);
  };

  // Toggle Microphone / Speech-to-Text translation
  const toggleRecording = () => {
    if (!recognitionRef.current) {
      // Manual simulation of voice for browsers without standard speech recognition (like in some iframe containers)
      if (!isRecording) {
        setIsRecording(true);
        triggerNotification("Mendengarkan suara Anda... (Mode Simulasi)");
        const simulatedSpokes = [
          "Aku merasa sangat sunyi akhir-akhir ini, seolah dunia berjalan begitu cepat dan aku tertinggal di belakang sendirian.",
          "Malam ini begitu dingin, teringat kembali senyuman hangat seseorang yang kini sudah melangkah jauh dari sisiku.",
          "Aku hanya ingin beristirahat sejenak, melepas lelah dari segala tuntutan orang lain yang begitu berat menindih pundakku."
        ];
        setTimeout(() => {
          const speakText = simulatedSpokes[Math.floor(Math.random() * simulatedSpokes.length)];
          setCurhatText((prev) => (prev ? prev + " " + speakText : speakText));
          setIsRecording(false);
          triggerNotification("Suara tersaring menjadi baris teks.");
        }, 3200);
      } else {
        setIsRecording(false);
      }
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      try {
        recognitionRef.current.start();
        triggerNotification("Silakan bicarakan keluh kesah Anda secara langsung...");
      } catch (err) {
        setIsRecording(false);
      }
    }
  };

  // Speaks aloud the generated content using browser premium TTS
  const speakActivePoem = () => {
    if (!activeEntry) return;

    const synth = window.speechSynthesis;
    if (!synth) {
      triggerNotification("Fitur pembacaan suara tidak didukung browser ini.");
      return;
    }

    if (isReadingSpeaker) {
      synth.cancel();
      setIsReadingSpeaker(false);
      return;
    }

    // Curate peaceful voice reading
    const introText = `Lukisan emosi bertajuk: ${activeEntry.emotionName}, dirajut oleh ${activeEntry.authorName || "anonim"}.`;
    const explanationText = `${activeEntry.explanation}`;
    const poemText = `Puisi untukmu: ${activeEntry.poem.replace(/\n/g, ". ")}`;
    const colorMeaningText = `Makna warna: ${activeEntry.colorExplanation}`;

    const speechText = `${introText}. ${explanationText}. ${poemText}. ${colorMeaningText}`;
    
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = "id-ID";
    // Calming low pitch slow voice setting
    utterance.pitch = 0.95;
    utterance.rate = 0.82;

    utterance.onend = () => {
      setIsReadingSpeaker(false);
    };

    utterance.onerror = () => {
      setIsReadingSpeaker(false);
    };

    speechUtteranceRef.current = utterance;
    setIsReadingSpeaker(true);
    synth.speak(utterance);
    triggerNotification("Mendengarkan pembacaan emosional Kurator...");
  };

  // Stop reading when changing entry
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (synth) {
      synth.cancel();
      setIsReadingSpeaker(false);
    }
  }, [activeEntry]);

  const validateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!curhatText.trim() || !authorName.trim()) {
      setShowValidationModal(true);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const penName = authorName.trim() || "Jiwa Merdeka";

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ curhat: curhatText })
      });

      if (!response.ok) {
        throw new Error("Gagal terhubung dengan kuil batin AI.");
      }

      const analyzedData = await response.json();

      const newEntry: ArchiveEntry = {
        id: `entry-${Date.now()}`,
        timestamp: new Date().toISOString(),
        authorName: penName,
        curhat: curhatText,
        emotionName: analyzedData.emotionName,
        colorHex: analyzedData.colorHex,
        palette: analyzedData.palette,
        poem: analyzedData.poem,
        explanation: analyzedData.explanation,
        colorExplanation: analyzedData.colorExplanation || "Palet warna yang merepresentasikan perpaduan kontras kepedihan dan harapan.",
        paintingDescription: analyzedData.paintingDescription || "Komposisi kuas ekspresif abstrak yang meraba rona jiwamu.",
        canvasSettings: analyzedData.canvasSettings,
        imageUrl: analyzedData.imageUrl,
        imagePrompt: analyzedData.imagePrompt,
        isUserCreated: true,
        primaryEmotion: analyzedData.primaryEmotion,
        secondaryEmotion: analyzedData.secondaryEmotion,
        intensity: analyzedData.intensity,
        tone: analyzedData.tone,
        textureExplanation: analyzedData.textureExplanation,
        shapeExplanation: analyzedData.shapeExplanation,
        isFavorite: false
      };

      const updated = [newEntry, ...archives];
      saveToLocalStorage(updated);
      setActiveEntry(newEntry);
      
      // Keep name for next entry, clear text
      setCurhatText("");
      triggerNotification("Emosi Anda berhasil ditransformasi menjadi lukisan museum.");

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Gagal menyerap curahan rasa Anda. Coba beberapa saat lagi.");
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const entryToDelete = archives.find(item => item.id === id);
    if (entryToDelete && !entryToDelete.isUserCreated) {
      triggerNotification("Karya milik orang lain tidak dapat dilebur.");
      return;
    }
    
    const updated = archives.filter(item => item.id !== id);
    saveToLocalStorage(updated);
    
    if (activeEntry?.id === id) {
      setActiveEntry(updated.length > 0 ? updated[0] : null);
    }
    triggerNotification("Lukisan emosi telah dilebur kembali ke hampa.");
  };

  const triggerNotification = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => {
      setShowNotification(null);
    }, 4000);
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = archives.map((item) => {
      if (item.id === id) {
        const nextFav = !item.isFavorite;
        triggerNotification(nextFav ? "Karya ditambahkan ke favorit." : "Karya dihapus dari favorit.");
        return { ...item, isFavorite: nextFav };
      }
      return item;
    });
    saveToLocalStorage(updated);
    if (activeEntry?.id === id) {
      const activeObj = updated.find(item => item.id === id);
      setActiveEntry(activeObj || null);
    }
  };

  const downloadArtwork = (entry: ArchiveEntry) => {
    if (!entry.imageUrl) return;
    const link = document.createElement("a");
    link.href = entry.imageUrl;
    link.download = `${entry.emotionName.replace(/\s+/g, "_")}_ArsipAi.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerNotification("Lukisan emosi berhasil diunduh.");
  };

  const formatTimestamp = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    } catch {
      return "Hari Bahagia";
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    triggerNotification(`${label} berhasil disalin ke papan klip.`);
  };

  return (
    <div 
      className={`min-h-screen ${isDarkMode ? "text-neutral-100" : "text-neutral-900"} flex flex-col font-sans relative overflow-x-hidden antialiased transition-colors duration-700`}
      style={{
        background: isDarkMode 
          ? "linear-gradient(135deg, #07040d 0%, #0d061c 35%, #15092a 70%, #030205 100%)"
          : "linear-gradient(135deg, #f7f6f9 0%, #edeaf2 35%, #e1dceb 70%, #faf9fc 100%)"
      }}
    >
      {/* Futuristic slow-floating, breathing dynamic color orbs for mesh gradient */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Orb 1: Subtle Violet/Purple floating blob */}
        <div className={`absolute -top-[10%] -left-[10%] w-[55vw] h-[55vw] rounded-full ${isDarkMode ? "bg-violet-600/6" : "bg-violet-400/8"} blur-[120px] animate-float1 transition-all duration-700`} />
        
        {/* Orb 2: Subtle Warm Amber/Peach floating blob */}
        <div className={`absolute -bottom-[10%] -right-[10%] w-[50vw] h-[50vw] rounded-full ${isDarkMode ? "bg-amber-500/4" : "bg-amber-400/8"} blur-[130px] animate-float2 transition-all duration-700`} />
        
        {/* Orb 3: Subtle Royal Blue/Indigo floating blob */}
        <div className={`absolute top-[30%] right-[10%] w-[45vw] h-[45vw] rounded-full ${isDarkMode ? "bg-blue-600/5" : "bg-blue-400/8"} blur-[120px] animate-float3 transition-all duration-700`} />
      </div>

      {/* Dynamic ambient colored glow behind active artwork */}
      {activeEntry && (
        <div 
          id="dynamic-ambient-plasma"
          className={`absolute -top-[10%] left-[50%] -translate-x-[50%] w-[100vw] h-[60vh] rounded-full ${isDarkMode ? "opacity-[0.12]" : "opacity-[0.06]"} blur-[150px] pointer-events-none transition-all duration-[4000ms] ease-in-out z-0`}
          style={{ backgroundColor: activeEntry.colorHex }}
        />
      )}

      {/* Floating particles background detail mimicking starry dust in a gallery */}
      <div className={`absolute inset-0 pointer-events-none bg-[radial-gradient(${isDarkMode ? "#ffffff04" : "#00000005"}_1px,transparent_1px)] [background-size:24px_24px] z-0 opacity-80 transition-all duration-700`} />

      {/* Hidden YouTube Iframe Audio Player for "Kembang Perawan Instrumental" */}
      {isAmbientPlaying && (
        <iframe
          width="1"
          height="1"
          src="https://www.youtube.com/embed/Yt-PbyFY6ts?autoplay=1&loop=1&playlist=Yt-PbyFY6ts"
          title="Kembang Perawan Instrumental"
          frameBorder="0"
          allow="autoplay; encrypted-media"
          className="absolute pointer-events-none opacity-0 w-0 h-0"
        />
      )}

      {/* LANDING PAGE HERO SCREEN (Mulai Mengarsipkan Cinematic Transition) */}
      {showIntro && (
        <div 
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center select-none animate-fadeIn overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #07040d 0%, #0d061c 35%, #15092a 70%, #030205 100%)",
          }}
        >
          {/* Futuristic glowing mesh background with slow-floating, breathing dynamic color orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {/* Orb 1: Violet/Purple floating blob */}
            <div className="absolute -top-[10%] -left-[10%] w-[55vw] h-[55vw] rounded-full bg-violet-600/12 blur-[100px] animate-float1" />
            
            {/* Orb 2: Warm Amber/Peach floating blob */}
            <div className="absolute -bottom-[10%] -right-[10%] w-[50vw] h-[50vw] rounded-full bg-amber-500/8 blur-[120px] animate-float2" />
            
            {/* Orb 3: Royal Blue/Indigo floating blob */}
            <div className="absolute top-[30%] right-[10%] w-[45vw] h-[45vw] rounded-full bg-blue-600/10 blur-[110px] animate-float3" />
          </div>

          {/* Film Grain Texture overlay */}
          <div className="absolute inset-0 opacity-[0.035] pointer-events-none mix-blend-overlay bg-[url('data:image/svg+xml;utf8,<svg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22><filter id=%22noise%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%224%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/></svg>')]" />

          {/* High-Performance 60 FPS HTML5 Canvas Particle Trail & Starfield */}
          <canvas 
            ref={introCanvasRef} 
            className="absolute inset-0 pointer-events-none z-10" 
          />

          <div className="max-w-xl z-20 flex flex-col items-center">
            <span className="font-mono text-[10px] tracking-[0.45em] text-indigo-300/80 uppercase mb-5 animate-[pulse_2.5s_infinite]">
              ARSIP EMOSI DIGITAL
            </span>
            
            <h1 className="font-serif text-6xl md:text-8xl font-bold tracking-[0.12em] text-white select-none filter drop-shadow-[0_0_35px_rgba(255,255,255,0.06)] leading-none">
              Arsip<span className="text-indigo-200 font-light italic">Ai</span>
            </h1>
            
            <p className="font-serif text-lg md:text-2xl text-neutral-300/90 italic tracking-widest mt-6">
              “Setiap emosi memiliki bentuk dan warna.”
            </p>
            
            <p className="text-xs md:text-sm text-neutral-400/90 mt-6 leading-relaxed max-w-md font-sans font-light">
              Ubah curahan hati Anda menjadi lukisan abstrak dan puisi kontemporer secara otomatis.
            </p>

            <div className="mt-12 flex flex-col gap-4 w-full max-w-xs">
              <button
                id="enter-museum-btn"
                onClick={() => {
                  setShowIntro(false);
                  setIsAmbientPlaying(true);
                }}
                className="w-full bg-white text-black hover:bg-neutral-100 py-4 px-8 rounded-full font-serif text-sm tracking-[0.25em] uppercase transition-all duration-500 hover:shadow-[0_0_40px_rgba(163,141,184,0.6)] transform hover:scale-[1.03] font-medium cursor-pointer z-30 relative group overflow-hidden"
              >
                Mulai Mengarsipkan
              </button>
              
              <span className="font-mono text-[9px] text-neutral-600 tracking-[0.18em] uppercase mt-2">
                BY ASIH
              </span>
            </div>
          </div>
        </div>
      )}

      {/* CORE HEADER */}
      <header id="arsip-header" className={`relative z-40 border-b ${isDarkMode ? "border-white/[0.04] bg-neutral-950/50" : "border-black/[0.05] bg-white/60"} backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row gap-4 items-center justify-between transition-all duration-700`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full border ${isDarkMode ? "border-indigo-400/20 bg-indigo-950/40" : "border-indigo-600/20 bg-indigo-50/40"} flex items-center justify-center`}>
            <div className={`w-1.5 h-1.5 ${isDarkMode ? "bg-indigo-300" : "bg-indigo-600"} rounded-full animate-ping`}></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className={`font-serif text-2xl tracking-[0.15em] font-semibold ${isDarkMode ? "text-white" : "text-neutral-900"}`}>Arsip<span className={`italic font-light ${isDarkMode ? "text-indigo-300" : "text-indigo-600"}`}>Ai</span></h1>
              <span className={`text-[9px] font-mono border ${isDarkMode ? "border-indigo-500/20 text-indigo-300 bg-indigo-500/5" : "border-indigo-600/20 text-indigo-700 bg-indigo-50/50"} px-1.5 py-0.5 rounded-full uppercase`}>EXHIBIT MODE</span>
            </div>
            <p className="font-mono text-[8px] tracking-[0.2em] text-neutral-500 uppercase">“Setiap emosi memiliki bentuk dan warna.”</p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={() => {
              setIsDarkMode(!isDarkMode);
              triggerNotification(!isDarkMode ? "Beralih ke Galeri Terang." : "Beralih ke Galeri Senyap Kelam.");
            }}
            className={`flex items-center gap-1.5 px-3 py-2 ${
              isDarkMode 
                ? "bg-neutral-900/50 hover:bg-white/5 border-white/10 hover:border-white/20 text-neutral-300" 
                : "bg-white/70 hover:bg-black/5 border-black/10 hover:border-black/20 text-neutral-700"
            } border rounded-full text-[10px] tracking-widest uppercase font-mono transition-all cursor-pointer shadow-sm`}
            title={isDarkMode ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
          >
            {isDarkMode ? <Sun size={11} className="text-yellow-400" /> : <Moon size={11} className="text-indigo-600" />}
            <span>{isDarkMode ? "Terang" : "Kelam"}</span>
          </button>

          <AmbientSoundToggle 
            isPlaying={isAmbientPlaying}
            onToggle={() => setIsAmbientPlaying(!isAmbientPlaying)}
            colorHex={activeEntry?.colorHex} 
          />
          
          <button
            id="about-toggle-btn"
            onClick={() => setShowAbout(!showAbout)}
            className={`flex items-center gap-1.5 px-3 py-2 ${
              isDarkMode 
                ? "bg-neutral-900/50 hover:bg-white/5 border-white/10 hover:border-white/20 text-neutral-300" 
                : "bg-white/70 hover:bg-black/5 border-black/10 hover:border-black/20 text-neutral-700"
            } border rounded-full text-[10px] tracking-widest uppercase font-mono transition-all cursor-pointer`}
          >
            <Info size={11} className={isDarkMode ? "text-neutral-400" : "text-neutral-500"} />
            {showAbout ? "Tutup" : "Tentang"}
          </button>

          <button
            onClick={() => setShowIntro(true)}
            className={`flex items-center gap-1 px-3 py-2 ${
              isDarkMode 
                ? "bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white" 
                : "bg-black/5 hover:bg-black/10 text-neutral-600 hover:text-black"
            } rounded-full text-[9px] tracking-wider uppercase font-mono transition-all`}
            title="Keluar ke halaman pembuka"
          >
            <RotateCcw size={10} />
            Reset Layar
          </button>
        </div>
      </header>

      {/* PHILOSOPHY ABOUT MODAL */}
      {showAbout && (
        <section 
          id="about-philosophy-card"
          className={`relative z-40 max-w-4xl mx-auto mt-6 mx-4 md:mx-6 p-6 ${
            isDarkMode 
              ? "bg-neutral-900/70 border-white/10 shadow-[0_15px_45px_rgba(0,0,0,0.8)]" 
              : "bg-white/85 border-black/10 shadow-[0_10px_30px_rgba(0,0,0,0.06)]"
          } backdrop-blur-2xl border rounded-2xl animate-fadeIn transition-all duration-700`}
        >
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className={`p-3.5 ${isDarkMode ? "bg-indigo-950/40 border-indigo-500/20 text-indigo-300" : "bg-indigo-50/50 border-indigo-200 text-indigo-700"} rounded-full border`}>
              <Compass size={28} className="animate-spin" style={{ animationDuration: '15s' }} />
            </div>
            <div>
              <h3 className={`font-serif text-xl ${isDarkMode ? "text-indigo-200" : "text-indigo-850"} mb-2 italic`}>Mengarsipkan perasaan dalam bentuk visual dan puisi.</h3>
              <p className={`text-xs md:text-sm ${isDarkMode ? "text-neutral-400" : "text-neutral-650"} leading-relaxed font-light`}>
                ArsipAi menerjemahkan curahan hati Anda menjadi visualisasi abstrak dan puisi kontemporer menggunakan model AI secara objektif dan mendalam.
              </p>
              <div className={`mt-4 flex flex-wrap gap-2 text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-neutral-500" : "text-neutral-400"}`}>
                <span className={`${isDarkMode ? "text-neutral-400" : "text-neutral-700"} font-semibold`}>⚡️ Privasi Aman</span>
                <span>•</span>
                <span>🔒 Tersimpan Lokal</span>
                <span>•</span>
                <span>🎨 Visualisasi Abstrak</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CORE WORKSPACE */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* LEFT COLUMN: Input Form and Local Vault Entries */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          {/* CURHAT FORM CARD */}
          <div id="editor-container" className={`backdrop-blur-xl p-6 rounded-3xl flex flex-col relative overflow-hidden group transition-all duration-700 ${isDarkMode ? "bg-neutral-900/20 border-white/[0.04]" : "bg-white/45 border-black/[0.06] shadow-[0_15px_30px_-5px_rgba(0,0,0,0.04)]"}`}>
            {/* Elegant luxury light border top */}
            <div className={`absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent ${isDarkMode ? "via-indigo-400/40" : "via-indigo-500/35"} to-transparent`} />
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isDarkMode ? "bg-indigo-400" : "bg-indigo-600"} animate-pulse`}></span>
                <h2 className={`font-serif text-xs tracking-[0.2em] ${isDarkMode ? "text-indigo-200" : "text-indigo-800"} uppercase`}>Tulis Curahan Hati</h2>
              </div>
              <span className="font-mono text-[9px] text-neutral-500 uppercase tracking-widest">Formulir</span>
            </div>

            <form onSubmit={validateAndSubmit} className="flex flex-col gap-4">
              {/* Name/Pen Name Input */}
              <div className="flex flex-col gap-1.5">
                <label className={`font-mono text-[9.5px] ${isDarkMode ? "text-neutral-400" : "text-neutral-600"} tracking-wider uppercase`}>Nama / Samaran</label>
                <input
                  type="text"
                  placeholder="Nama atau anonim..."
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  maxLength={40}
                  className={`w-full ${isDarkMode ? "bg-black/40 border-white/5 focus:border-indigo-400/30 text-neutral-200" : "bg-white/70 border-black/10 focus:border-indigo-500/30 text-neutral-850"} text-xs placeholder-neutral-600 px-4 py-3 rounded-xl outline-none focus:ring-1 focus:ring-indigo-400/20 transition-all tracking-wide`}
                />
              </div>

              {/* Main Curhat Vent Text Area */}
              <div className="flex flex-col gap-1.5 relative">
                <label className={`font-mono text-[9.5px] ${isDarkMode ? "text-neutral-400" : "text-neutral-600"} tracking-wider uppercase flex items-center justify-between`}>
                  <span>Curahan Hati</span>
                  <span className="text-neutral-500 font-light">{curhatText.length}/1000</span>
                </label>
                
                <div className="relative">
                  <textarea
                    id="curhat-textarea"
                    value={curhatText}
                    onChange={(e) => setCurhatText(e.target.value)}
                    placeholder="Tuliskan apa yang sedang Anda rasakan atau pikirkan..."
                    maxLength={1000}
                    rows={6}
                    className={`w-full ${isDarkMode ? "bg-black/40 border-white/5 focus:border-indigo-400/30 text-neutral-200" : "bg-white/70 border-black/10 focus:border-indigo-500/30 text-neutral-850"} text-xs placeholder-neutral-600 p-4 rounded-xl resize-none outline-none focus:ring-1 focus:ring-indigo-400/20 transition-all leading-relaxed font-sans`}
                  />

                  {/* Microphone Button Trigger STT */}
                  <button
                    type="button"
                    onClick={toggleRecording}
                    title={isRecording ? "Sedang merekam, ketuk lagi untuk berhenti" : "Aktifkan input mikrofon secara langsung"}
                    className={`absolute bottom-3.5 right-3.5 p-2 rounded-full cursor-pointer border transition-all duration-300 hover:scale-105 ${
                      isRecording 
                        ? "bg-red-500/20 border-red-500 text-red-300 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)]" 
                        : isDarkMode
                          ? "bg-neutral-800 border-white/5 text-neutral-400 hover:text-white"
                          : "bg-neutral-100 border-black/5 text-neutral-500 hover:text-black hover:bg-neutral-200"
                    }`}
                  >
                    {isRecording ? <MicOff size={13} /> : <Mic size={13} />}
                  </button>
                </div>
              </div>

              {/* Responsive Waveform indicator during microphone capture */}
              {isRecording && (
                <div className="flex flex-col gap-2 p-3 rounded-xl bg-red-950/10 border border-red-500/10 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[8px] text-red-400 uppercase tracking-widest animate-pulse">Menyaring Frekuensi Suara Anda...</span>
                    <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-ping"></span>
                  </div>
                  {/* Visual equalizer waves */}
                  <div className="flex items-end justify-center gap-[3px] h-6 pt-1">
                    {[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3, 8, 4, 6].map((h, i) => (
                      <span 
                        key={i} 
                        className="w-[3px] bg-red-400/80 rounded-full transition-all"
                        style={{ 
                          height: `${Math.max(15, h * (2.5 + Math.sin(Date.now() / 120 + i) * 1.5))}%`,
                          animation: `pulse 0.4s infinite alternate ${i * 40}ms`
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Instant Writing prompts */}
              <div className="flex flex-col gap-2">
                <span className={`font-mono text-[9px] ${isDarkMode ? "text-neutral-500" : "text-neutral-500"} tracking-wider uppercase flex items-center gap-1.5`}>
                  <Sparkles size={10} className="text-indigo-400/70" /> Pilih topik pemantik jika diperlukan:
                </span>
                <div className="flex flex-col gap-1.5">
                  {writingPrompts.map((promptText, i) => (
                    <button
                      key={`prompt-${i}`}
                      type="button"
                      onClick={() => handleApplyPrompt(promptText)}
                      className={`text-[10px] ${isDarkMode ? "text-neutral-400 bg-neutral-900/40 border-white/5 hover:bg-neutral-800/80 hover:border-indigo-400/10" : "text-neutral-600 bg-white/70 border-black/10 hover:bg-neutral-50 hover:border-indigo-500/25"} px-3 py-1.5 rounded-xl transition-all text-left text-ellipsis overflow-hidden whitespace-nowrap max-w-full cursor-pointer hover:translate-x-1`}
                    >
                      &ldquo;{promptText}&rdquo;
                    </button>
                  ))}
                </div>
              </div>

              {errorMessage && (
                <div className="text-xs text-red-400 bg-red-950/20 border border-red-900/35 p-3 rounded-xl font-mono leading-relaxed">
                  {errorMessage}
                </div>
              )}

              {/* Submission CTA */}
              <button
                id="submit-curhat-btn"
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-4 rounded-xl font-serif text-xs tracking-[0.2em] flex items-center justify-center gap-2 transition-all duration-300 h-11 cursor-pointer ${
                  !loading
                    ? isDarkMode 
                      ? "bg-white text-black hover:bg-neutral-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] font-medium"
                      : "bg-neutral-950 text-white hover:bg-neutral-800 hover:shadow-[0_10px_20px_rgba(0,0,0,0.15)] font-medium"
                    : isDarkMode
                      ? "bg-neutral-900 text-neutral-600 border border-white/5 cursor-not-allowed"
                      : "bg-neutral-200 text-neutral-400 border border-black/5 cursor-not-allowed"
                }`}
              >
                {loading ? (
                  <>
                    <RefreshCw size={13} className="animate-spin text-neutral-400" />
                    <span className="animate-pulse">Menganalisis emosi...</span>
                  </>
                ) : (
                  <>
                    <span>PROSES & ARSIPKAN</span>
                    <ArrowRight size={13} />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* LOCAL MUSEUM VAULT HISTORICAL RETROSPECTIVE */}
          <div id="archives-vault" className={`flex-1 flex flex-col backdrop-blur-md p-5 rounded-3xl min-h-[300px] transition-all duration-700 ${isDarkMode ? "bg-neutral-900/10 border-white/[0.03]" : "bg-white/45 border-black/[0.05] shadow-[0_10px_30px_-5px_rgba(0,0,0,0.03)]"}`}>
            <div className={`flex items-center justify-between mb-4 border-b ${isDarkMode ? "border-white/[0.04]" : "border-black/[0.05]"} pb-3`}>
              <div className="flex items-center gap-2">
                <History size={13} className={isDarkMode ? "text-neutral-400" : "text-neutral-500"} />
                <h3 className={`font-serif text-xs tracking-widest ${isDarkMode ? "text-neutral-300" : "text-neutral-800"} uppercase`}>Daftar Arsip</h3>
              </div>
              <span className={`font-mono text-[9px] ${isDarkMode ? "text-indigo-300 bg-indigo-500/10 border-indigo-500/10" : "text-indigo-800 bg-indigo-50/50 border-indigo-100"} px-2 py-0.5 rounded-full border`}>
                {archives.length} Arsip
              </span>
            </div>

            {/* List Entries */}
            <div className="flex-1 overflow-y-auto max-h-[350px] pr-1.5 space-y-2.5 custom-scrollbar">
              {archives.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center text-neutral-500">
                  <BookOpen size={22} className="opacity-30 mb-2.5" />
                  <p className="font-serif italic text-xs">Belum ada arsip.</p>
                  <p className="text-[9px] uppercase font-mono tracking-widest mt-1 opacity-70">Silakan tulis curahan hati Anda.</p>
                </div>
              ) : (
                archives.map((item) => {
                  const isActive = activeEntry?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      id={`archive-item-${item.id}`}
                      onClick={() => setActiveEntry(item)}
                      className={`relative p-3 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center gap-3.5 group select-none ${
                        isActive 
                          ? isDarkMode 
                            ? "bg-white/[0.08] border-white/20 shadow-[0_5px_15px_rgba(0,0,0,0.6)]" 
                            : "bg-black/[0.03] border-black/15 shadow-[0_4px_12px_rgba(0,0,0,0.03)]"
                          : isDarkMode 
                            ? "bg-black/35 border-white/[0.03] hover:border-white/10 hover:bg-white/[0.02]"
                            : "bg-white/70 border-black/[0.04] hover:border-black/10 hover:bg-black/[0.005]"
                      }`}
                    >
                      {/* Left accent color bar */}
                      <div 
                        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl transition-all"
                        style={{ backgroundColor: item.colorHex }}
                      />

                      {/* Small visual artwork miniature thumbnail container */}
                      <div className={`w-12 h-12 rounded-xl overflow-hidden border ${isDarkMode ? "border-white/10" : "border-black/10"} relative shrink-0 shadow-inner`}>
                        <AbstractPainting settings={item.canvasSettings} interactive={false} imageUrl={item.imageUrl} isDarkMode={isDarkMode} />
                      </div>

                      {/* Info block */}
                      <div className="flex-1 flex flex-col justify-center min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className={`font-serif text-xs font-semibold tracking-wide ${isDarkMode ? "text-neutral-200 group-hover:text-indigo-200" : "text-neutral-800 group-hover:text-indigo-900"} transition-colors truncate`}>
                            🎨 {item.emotionName}
                          </span>
                          <span className="font-mono text-[7px] text-neutral-500 shrink-0">{formatTimestamp(item.timestamp)}</span>
                        </div>
                        
                        <div className="flex items-center justify-between mt-1.5 gap-2">
                          <span className={`font-mono text-[8.5px] ${isDarkMode ? "text-neutral-400" : "text-neutral-500"} tracking-wider truncate`}>
                            oleh <span className={isDarkMode ? "text-zinc-200 font-medium" : "text-zinc-700 font-semibold"}>{item.authorName || "Nia"}</span>
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={(e) => toggleFavorite(item.id, e)}
                              title={item.isFavorite ? "Hapus dari Favorit" : "Favoritkan"}
                              className={`p-0.5 rounded hover:bg-white/5 transition-all cursor-pointer ${
                                item.isFavorite ? "text-red-400" : "text-neutral-500 hover:text-neutral-300"
                              }`}
                            >
                              <Heart size={10} className={item.isFavorite ? "fill-red-400" : ""} />
                            </button>
                            {item.isUserCreated && (
                              <button
                                id={`delete-btn-${item.id}`}
                                onClick={(e) => deleteEntry(item.id, e)}
                                title="Hapus arsip"
                                className="text-neutral-500 hover:text-red-400 p-0.5 hover:bg-white/5 rounded transition-colors cursor-pointer shrink-0"
                              >
                                <Trash2 size={10} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: The Masterpiece Curatorial Exhibit View */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          {loading ? (
            <div className={`flex-1 ${isDarkMode ? "bg-neutral-900/10 border-white/[0.05]" : "bg-white/40 border-black/[0.05] shadow-sm"} rounded-3xl min-h-[500px] flex items-center justify-center backdrop-blur-2xl transition-all duration-700`}>
              <AestheticLoading isDarkMode={isDarkMode} />
            </div>
          ) : activeEntry ? (
            <div id="exhibit-curator-view" className={`flex-1 backdrop-blur-xl p-6 rounded-3xl flex flex-col gap-6 relative overflow-hidden transition-all duration-700 ${isDarkMode ? "bg-neutral-900/10 border-white/[0.03]" : "bg-white/45 border-black/[0.05] shadow-[0_15px_35px_rgba(0,0,0,0.03)]"}`}>
              
              {/* Exhibit Frame Plate */}
              <div className={`flex flex-wrap items-center justify-between border-b ${isDarkMode ? "border-white/[0.04]" : "border-black/[0.05]"} pb-4`}>
                <div className="flex flex-col gap-0.5">
                  <div className={`font-mono text-[9px] tracking-[0.25em] ${isDarkMode ? "text-indigo-300/80" : "text-indigo-800/80"} uppercase flex items-center gap-1.5`}>
                    <Eye size={10} /> ARSIP EMOSI #{(activeEntry.id.split("-")[1] || "SEED").toUpperCase()}
                  </div>
                  <h2 className={`font-serif text-3xl tracking-wide font-semibold ${isDarkMode ? "text-white" : "text-neutral-900"} mt-1.5`}>
                    {activeEntry.emotionName}
                  </h2>
                  <div className="flex flex-wrap gap-2 items-center mt-1.5">
                    <span className="font-mono text-[8px] text-neutral-500 uppercase tracking-widest">
                      Oleh: <span className={isDarkMode ? "text-neutral-300 font-semibold" : "text-neutral-700 font-semibold"}>{activeEntry.authorName || "Jiwa Misterius"}</span>
                    </span>
                    <span className="text-neutral-600">•</span>
                    <span className="font-mono text-[8px] text-neutral-500 uppercase tracking-widest">
                      Tanggal: <span className={isDarkMode ? "text-neutral-300 font-semibold" : "text-neutral-700 font-semibold"}>{formatTimestamp(activeEntry.timestamp)}</span>
                    </span>
                  </div>
                </div>

                {/* Speaker Audio, Favorite, Download & Save to Gallery tools */}
                <div className="flex flex-wrap items-center gap-2 mt-3 sm:mt-0">
                  <button
                    onClick={speakActivePoem}
                    title={isReadingSpeaker ? "Hentikan Suara Kurator" : "Dengarkan Sajak"}
                    className={`p-2.5 rounded-full transition-all border cursor-pointer ${
                      isReadingSpeaker
                        ? isDarkMode
                          ? "bg-indigo-300/15 border-indigo-300 text-indigo-300 animate-pulse"
                          : "bg-indigo-50 border-indigo-400 text-indigo-700 animate-pulse"
                        : isDarkMode
                          ? "bg-white/5 border-white/5 text-neutral-300 hover:text-white hover:bg-white/10"
                          : "bg-black/5 border-black/5 text-neutral-650 hover:text-black hover:bg-black/10"
                    }`}
                  >
                    <Volume2 size={13} className={isReadingSpeaker ? "animate-bounce" : ""} />
                  </button>

                  <button
                    onClick={(e) => toggleFavorite(activeEntry.id, e)}
                    title={activeEntry.isFavorite ? "Hapus dari Favorit" : "Favoritkan"}
                    className={`p-2.5 rounded-full transition-all border cursor-pointer ${
                      activeEntry.isFavorite
                        ? "bg-red-500/10 border-red-500/40 text-red-400"
                        : isDarkMode
                          ? "bg-white/5 border-white/5 text-neutral-300 hover:text-red-400 hover:bg-white/10"
                          : "bg-black/5 border-black/5 text-neutral-650 hover:text-red-600 hover:bg-black/10"
                    }`}
                  >
                    <Heart size={13} className={activeEntry.isFavorite ? "fill-red-400" : ""} />
                  </button>

                  <button
                    onClick={() => downloadArtwork(activeEntry)}
                    title="Simpan Lukisan (Download)"
                    className={`p-2.5 ${isDarkMode ? "bg-white/5 border-white/5 text-neutral-300 hover:text-white hover:bg-white/10" : "bg-black/5 border-black/5 text-neutral-650 hover:text-black hover:bg-black/10"} border rounded-full transition-all cursor-pointer`}
                  >
                    <Download size={13} />
                  </button>

                  <button
                    id="save-to-gallery-btn"
                    onClick={() => {
                      if (!archives.some(item => item.id === activeEntry.id)) {
                        const updated = [activeEntry, ...archives];
                        saveToLocalStorage(updated);
                      }
                      triggerNotification("Karya berhasil disimpan ke Galeri Emosi.");
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 border border-indigo-400/20 rounded-full text-white transition-all cursor-pointer text-xs flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider font-semibold shadow-md active:scale-95"
                  >
                    <Plus size={11} />
                    <span>Simpan ke Galeri</span>
                  </button>
                </div>
              </div>

              {/* Dynamic canvas canvas inside heavy glass framing */}
              <div id="painting-height-wrapper" className={`w-full h-80 md:h-96 relative rounded-2xl group overflow-hidden border ${isDarkMode ? "border-white/[0.05] shadow-[0_20px_50px_rgba(0,0,0,0.8)]" : "border-black/[0.08] shadow-[0_15px_35px_rgba(0,0,0,0.15)]"} transition-all duration-700`}>
                {/* Spot projector light shadow on top center mimicking real gallery lights */}
                <div className={`absolute top-0 left-[50%] -translate-x-[50%] w-48 h-12 ${isDarkMode ? "bg-white/10" : "bg-black/5"} blur-xl pointer-events-none z-30 rounded-full`} />
                
                <AbstractPainting settings={activeEntry.canvasSettings} interactive={true} imageUrl={activeEntry.imageUrl} isDarkMode={isDarkMode} />
              </div>

              {/* EMOTIONAL METRICS (Intensity Bar and Category Badges) */}
              <div className={`border p-4.5 rounded-2xl flex flex-col sm:flex-row items-center gap-5 transition-all duration-700 ${isDarkMode ? "bg-black/35 border-white/[0.02]" : "bg-white/70 border-black/5 shadow-sm"}`}>
                <div className="flex flex-col gap-1 w-full sm:w-1/2">
                  <div className={`flex justify-between items-center text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? "text-neutral-400" : "text-neutral-500"}`}>
                    <span>Intensitas Emosi</span>
                    <span className={isDarkMode ? "font-semibold text-white" : "font-semibold text-neutral-900"}>{activeEntry.intensity ?? 75}%</span>
                  </div>
                  <div className={`w-full h-2 rounded-full overflow-hidden mt-1.5 border relative ${isDarkMode ? "bg-neutral-950 border-white/5" : "bg-neutral-100 border-black/5"}`}>
                    <div 
                      className="absolute top-0 left-0 h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_currentColor]"
                      style={{ 
                        width: `${activeEntry.intensity ?? 75}%`, 
                        backgroundColor: activeEntry.colorHex,
                        color: activeEntry.colorHex
                      }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 items-center w-full sm:w-1/2 sm:justify-end">
                  <div className="flex flex-col items-start sm:items-end">
                    <span className="font-mono text-[8px] text-neutral-500 uppercase tracking-widest">Emosi Utama</span>
                    <span className={`text-[11px] font-mono uppercase font-semibold ${isDarkMode ? "text-indigo-200 bg-indigo-500/10 border-indigo-500/20" : "text-indigo-700 bg-indigo-50/50 border-indigo-200"} tracking-wider mt-0.5 border px-2.5 py-1 rounded-lg`}>
                      {activeEntry.primaryEmotion ?? "Reflektif"}
                    </span>
                  </div>

                  {activeEntry.secondaryEmotion && (
                    <div className="flex flex-col items-start sm:items-end">
                      <span className="font-mono text-[8px] text-neutral-500 uppercase tracking-widest">Emosi Sekunder</span>
                      <span className={`text-[11px] font-mono uppercase font-semibold ${isDarkMode ? "text-amber-200 bg-amber-500/10 border-amber-500/20" : "text-amber-700 bg-amber-50/50 border-amber-200"} tracking-wider mt-0.5 border px-2.5 py-1 rounded-lg`}>
                        {activeEntry.secondaryEmotion}
                      </span>
                    </div>
                  )}

                  {activeEntry.tone && (
                    <div className="flex flex-col items-start sm:items-end">
                      <span className="font-mono text-[8px] text-neutral-500 uppercase tracking-widest">Tone Rasa</span>
                      <span className={`text-[11px] font-mono uppercase font-semibold ${isDarkMode ? "text-neutral-300 bg-neutral-800 border-white/5" : "text-neutral-700 bg-white border-black/10 shadow-sm"} tracking-wider mt-0.5 border px-2.5 py-1 rounded-lg`}>
                        {activeEntry.tone}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Contemporary Poem and Analysis Details Box */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Poetry panel */}
                <div id="museum-poetry-board" className="md:col-span-6 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full"></span>
                    <span className={`font-mono text-[9px] tracking-[0.2em] ${isDarkMode ? "text-neutral-400" : "text-neutral-500"} uppercase`}>Sajak</span>
                  </div>
                  <div className={`border p-5 rounded-2xl relative min-h-[180px] flex items-center shadow-inner transition-all duration-700 ${isDarkMode ? "bg-black/45 border-white/[0.02]" : "bg-white/60 border-black/5 shadow-inner"}`}>
                    <span className={`absolute -top-3 left-1 font-serif text-8xl ${isDarkMode ? "text-indigo-300/[0.02]" : "text-indigo-800/[0.03]"} select-none pointer-events-none`}>&ldquo;</span>
                    
                    <p className={`font-serif italic text-sm md:text-base ${isDarkMode ? "text-indigo-50/90" : "text-indigo-950"} leading-relaxed tracking-wider whitespace-pre-line z-10 w-full`}>
                      {activeEntry.poem}
                    </p>
                  </div>
                </div>

                {/* Curator commentary and color map */}
                <div id="curator-meta-board" className="md:col-span-6 flex flex-col gap-5">
                  {/* Curatorial dialogue */}
                  <div className="flex flex-col gap-2">
                    <span className={`font-mono text-[9px] tracking-[0.2em] ${isDarkMode ? "text-neutral-400" : "text-neutral-500"} uppercase flex items-center gap-1`}>
                      <Heart size={9} className="text-indigo-300" /> Ulasan Emosi
                    </span>
                    <p className={`text-[11px] ${isDarkMode ? "text-neutral-400 bg-indigo-950/10 border-indigo-400/10" : "text-neutral-600 bg-indigo-50/30 border-indigo-200/20"} leading-relaxed font-light p-4 rounded-xl border`}>
                      {activeEntry.explanation}
                    </p>
                  </div>

                  {/* New Visual Plaque analysis elements for Texture and Abstract Shapes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeEntry.textureExplanation && (
                      <div className={`flex flex-col gap-1 p-3 rounded-xl border transition-all duration-700 ${isDarkMode ? "bg-black/20 border-white/[0.02]" : "bg-white/70 border-black/5 shadow-sm"}`}>
                        <span className={`font-mono text-[8px] tracking-[0.2em] ${isDarkMode ? "text-neutral-400" : "text-neutral-500"} uppercase`}>Visualisasi Tekstur</span>
                        <p className={`text-[10px] ${isDarkMode ? "text-zinc-400" : "text-zinc-650"} leading-relaxed font-sans font-light italic`}>
                          {activeEntry.textureExplanation}
                        </p>
                      </div>
                    )}

                    {activeEntry.shapeExplanation && (
                      <div className={`flex flex-col gap-1 p-3 rounded-xl border transition-all duration-700 ${isDarkMode ? "bg-black/20 border-white/[0.02]" : "bg-white/70 border-black/5 shadow-sm"}`}>
                        <span className={`font-mono text-[8px] tracking-[0.2em] ${isDarkMode ? "text-neutral-400" : "text-neutral-500"} uppercase`}>Visualisasi Bentuk</span>
                        <p className={`text-[10px] ${isDarkMode ? "text-zinc-400" : "text-zinc-655"} leading-relaxed font-sans font-light italic`}>
                          {activeEntry.shapeExplanation}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Palette visualizer with semantic definitions */}
                  <div className={`flex flex-col gap-3 border-t ${isDarkMode ? "border-white/[0.03]" : "border-black/[0.05]"} pt-4.5`}>
                    <div className="flex flex-col gap-1">
                      <span className={`font-mono text-[9px] tracking-[0.2em] ${isDarkMode ? "text-neutral-400" : "text-neutral-500"} uppercase`}>Interpretasi Warna</span>
                      <p className={`text-[10px] ${isDarkMode ? "text-zinc-400" : "text-zinc-600"} font-sans leading-relaxed`}>
                        {activeEntry.colorExplanation}
                      </p>
                    </div>

                    <div className="grid grid-cols-4 gap-2 mt-1">
                      {activeEntry.palette.map((color, idx) => (
                        <div 
                          key={`palette-display-${idx}`}
                          onClick={() => copyToClipboard(color, `Warna ${color}`)}
                          className="flex flex-col gap-1 items-center justify-center cursor-pointer group/node"
                          title="Salin kode warna hex curahan"
                        >
                          <div 
                            className={`w-full h-7 rounded-md border ${isDarkMode ? "border-white/5 group-hover/node:border-indigo-400/35" : "border-black/10 group-hover/node:border-indigo-600/30"} transition-all duration-300 shadow-sm`}
                            style={{ backgroundColor: color }}
                          />
                          <span className={`font-mono text-[8px] ${isDarkMode ? "text-neutral-500 group-hover/node:text-neutral-300" : "text-neutral-400 group-hover/node:text-neutral-700"} transition-colors uppercase`}>
                            {color}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Private confidentiality safe reference */}
              <div id="original-story-reference" className={`border-t ${isDarkMode ? "border-white/[0.04]" : "border-black/[0.05]"} pt-4 mt-4`}>
                <span className={`font-mono text-[9px] tracking-[0.2em] ${isDarkMode ? "text-neutral-500" : "text-neutral-500"} uppercase`}>Catatan Asli</span>
                <p className={`text-xs ${isDarkMode ? "text-neutral-400 bg-black/30 border-white/[0.01]" : "text-neutral-600 bg-white/70 border-black/[0.02] shadow-inner"} italic p-3.5 rounded-xl mt-1.5 border line-clamp-3 leading-relaxed`}>
                  &ldquo;{activeEntry.curhat}&rdquo;
                </p>
              </div>

            </div>
          ) : (
            <div className="flex-1 bg-neutral-900/10 border border-white/[0.02] rounded-3xl min-h-[500px] flex flex-col items-center justify-center p-8 text-center text-neutral-500 max-w-lg mx-auto">
              <Compass size={40} className="opacity-20 animate-pulse mb-4" />
              <h3 className="font-serif text-lg italic text-white/80">Belum Ada Arsip Terpilih</h3>
              <p className="text-sm text-neutral-400 mt-2 max-w-md">
                Pilih salah satu arsip di sebelah kiri atau tulis curahan hati baru untuk membuat visualisasi emosi.
              </p>
            </div>
          )}
        </section>

      </main>

      {/* MASONRY PUBLIC HUMAN SOUL EXHIBITION WALL */}
      <section id="public-masonry-gallery" className={`relative z-15 max-w-7xl mx-auto px-4 md:px-6 py-12 border-t ${isDarkMode ? "border-white/[0.04]" : "border-black/[0.05]"} mt-12 w-full`}>
        <div className="flex flex-col items-center justify-center text-center max-w-xl mx-auto mb-10">
          <span className="font-mono text-[9px] tracking-[0.3em] text-indigo-300 uppercase mb-3">
            GALERI UTAMA
          </span>
          <h2 className={`font-serif text-3xl md:text-4xl ${isDarkMode ? "text-white" : "text-neutral-900"} font-medium`}>
            Galeri Emosi
          </h2>
          <p className={`text-xs ${isDarkMode ? "text-neutral-400" : "text-neutral-500"} mt-3 max-w-sm`}>
            Representasi visual dari berbagai curahan hati. Catatan asli tetap terjaga kerahasiaannya.
          </p>
        </div>

        {/* Framing Grid containing luxurious wall hanging paintings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {archives.map((entry, idx) => (
            <div 
              key={`wall-plate-${entry.id}`}
              onClick={() => {
                setActiveEntry(entry);
                window.scrollTo({ top: 300, behavior: "smooth" });
                triggerNotification(`Memuat eksibisi: ${entry.emotionName}`);
              }}
              className={`border p-4 rounded-3xl cursor-pointer transition-all duration-500 group relative flex flex-col gap-4 shadow-lg ${isDarkMode ? "bg-neutral-900/10 border-white/[0.03] hover:border-indigo-400/20 hover:bg-white/[0.01]" : "bg-white/45 border-black/[0.05] hover:border-indigo-600/20 hover:bg-black/[0.005] shadow-[0_15px_30px_rgba(0,0,0,0.03)]"}`}
            >
              <div className={`absolute top-0 left-[50%] -translate-x-[50%] w-10 h-[1.5px] ${isDarkMode ? "bg-indigo-500/30" : "bg-indigo-600/30"} rounded-b mt-0 z-10`} />

              {/* Mini Wall Canvas frame with spotlights shadows */}
              <div className="w-full h-56 relative rounded-2xl overflow-hidden shadow-inner group-hover:shadow-[0_15px_30px_rgba(0,0,0,0.6)] transition-all">
                <div className="absolute top-0 left-[50%] -translate-x-[50%] w-24 h-6 bg-white/5 blur-md pointer-events-none z-20" />
                <AbstractPainting settings={entry.canvasSettings} interactive={false} imageUrl={entry.imageUrl} isDarkMode={isDarkMode} />
                
                <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(entry.id, e);
                    }}
                    title={entry.isFavorite ? "Hapus dari Favorit" : "Favoritkan"}
                    className={`p-2 border rounded-full transition-all duration-300 shadow-lg cursor-pointer hover:scale-110 ${
                      entry.isFavorite
                        ? "bg-neutral-950/85 border-red-500/30 text-red-400"
                        : "bg-neutral-950/85 border-white/10 text-neutral-400 hover:text-red-400"
                    }`}
                  >
                    <Heart size={12} className={entry.isFavorite ? "fill-red-400" : ""} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadArtwork(entry);
                    }}
                    title="Unduh Lukisan"
                    className="p-2 bg-neutral-950/85 hover:bg-neutral-900 border border-white/10 hover:border-indigo-400/30 text-neutral-400 hover:text-white rounded-full transition-all duration-300 shadow-lg cursor-pointer hover:scale-110"
                  >
                    <Download size={12} />
                  </button>
                </div>

                {entry.isUserCreated && (
                  <button
                    id={`gallery-delete-btn-${entry.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteEntry(entry.id, e);
                    }}
                    title="Hapus lukisan ini dari galeri"
                    className="absolute top-3 right-3 z-30 p-2 bg-neutral-950/85 hover:bg-red-950/90 text-neutral-400 hover:text-red-300 border border-white/10 hover:border-red-500/30 rounded-full transition-all duration-300 shadow-lg cursor-pointer hover:scale-110"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>

              {/* Plaque Metadata Card */}
              <div className={`flex flex-col gap-1 p-3.5 rounded-xl border transition-all duration-700 ${isDarkMode ? "bg-black/40 border-white/[0.02]" : "bg-white/70 border-black/5 shadow-inner"}`}>
                <div className="flex items-center justify-between">
                  <span className={`font-serif text-md font-semibold ${isDarkMode ? "text-white group-hover:text-indigo-200" : "text-neutral-900 group-hover:text-indigo-800"} transition-colors`}>
                    {entry.emotionName}
                  </span>
                  <span className={`font-mono text-[7px] ${isDarkMode ? "text-indigo-400/80 border-indigo-400/15" : "text-indigo-700 border-indigo-600/20 bg-indigo-50/50"} tracking-widest uppercase border rounded px-1.5 py-0.5`}>
                    NO #{idx + 1}
                  </span>
                </div>
                
                <p className={`text-[10px] ${isDarkMode ? "text-neutral-400/90" : "text-neutral-500"} font-mono tracking-wider uppercase mt-1`}>
                  Oleh: <span className={isDarkMode ? "text-zinc-200" : "text-zinc-700 font-semibold"}>{entry.authorName || "Jiwa Misterius"}</span>
                </p>

                <div className="flex items-center gap-1.5 mt-2">
                  {entry.palette.map((color, cIdx) => (
                    <span 
                      key={cIdx} 
                      className={`w-2 h-2 rounded-full border ${isDarkMode ? "border-black/80" : "border-black/20"}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <span className="font-mono text-[8px] text-neutral-500 ml-auto">{formatTimestamp(entry.timestamp)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer id="arsip-footer" className={`relative z-40 border-t ${isDarkMode ? "border-white/[0.04] bg-black/40" : "border-black/[0.05] bg-white/60"} py-8 px-6 mt-16 transition-all duration-700`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6 font-mono text-[10px] text-neutral-500">
          <div className="flex flex-col gap-1">
            <span className={`font-semibold ${isDarkMode ? "text-neutral-300" : "text-neutral-700"}`}>ArsipAi © {new Date().getFullYear()}</span>
            <span className="text-[8px] opacity-70">Platform visualisasi emosi dan sastra kontemporer.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className={`hover:text-neutral-300 ${isDarkMode ? "text-neutral-500" : "text-neutral-600"} transition-colors cursor-help`} onClick={() => triggerNotification("Semua karya seni disimpan secara lokal di browser Anda.")}>
              🔒 Tersimpan lokal di browser Anda
            </span>
            <span>•</span>
            <span className="text-neutral-400 flex items-center gap-1 text-[9px]">
              <Heart size={9} className="text-indigo-300 fill-indigo-300 animate-pulse" /> Kurasi Emosi
            </span>
          </div>
        </div>
      </footer>

      {/* Sleek Glassmorphic Validation Modal */}
      {showValidationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
          <div className={`relative w-full max-w-md ${isDarkMode ? "bg-neutral-900/80 border-indigo-500/25 shadow-[0_20px_50px_rgba(0,0,0,0.9)]" : "bg-white border-indigo-600/30 shadow-[0_15px_30px_rgba(0,0,0,0.1)]"} p-6 rounded-3xl overflow-hidden group transition-all duration-700`}>
            {/* Elegant glowing top border */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent" />
            
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-ping" />
                <h3 className={`font-serif text-lg font-semibold ${isDarkMode ? "text-white" : "text-neutral-900"}`}>Lengkapi Kelengkapan Kurasi</h3>
              </div>
              
              <p className={`text-xs ${isDarkMode ? "text-neutral-400" : "text-neutral-600"} leading-relaxed font-light font-sans`}>
                Mohon maaf, demi menjaga keindahan dan kedalaman kurasi di galeri <span className={`font-serif italic ${isDarkMode ? "text-indigo-300" : "text-indigo-700"}`}>ArsipAi</span>, pastikan Anda telah mengisi <span className={`font-semibold ${isDarkMode ? "text-neutral-200" : "text-neutral-800"}`}>Nama/Samaran</span> serta <span className={`font-semibold ${isDarkMode ? "text-neutral-200" : "text-neutral-800"}`}>Curahan Hati</span> Anda sebelum melakukan pengarsipan.
              </p>
              
              <div className="flex flex-col gap-2 mt-2">
                {!authorName.trim() && (
                  <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300/80 bg-amber-500/5 border border-amber-500/10 px-3 py-2 rounded-xl flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-amber-400" /> Nama / Samaran masih kosong
                  </div>
                )}
                {!curhatText.trim() && (
                  <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300/80 bg-amber-500/5 border border-amber-500/10 px-3 py-2 rounded-xl flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-amber-400" /> Curahan Hati masih kosong
                  </div>
                )}
              </div>
              
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => setShowValidationModal(false)}
                  className={`px-5 py-2.5 rounded-full font-serif text-[11px] uppercase tracking-widest font-semibold transition-all duration-300 cursor-pointer shadow-md active:scale-95 ${isDarkMode ? "bg-white text-black hover:bg-neutral-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]" : "bg-neutral-950 text-white hover:bg-neutral-800 hover:shadow-[0_10px_20px_rgba(0,0,0,0.15)]"}`}
                >
                  Mengerti & Lengkapi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AESTHETIC INTEGRATED NOTIFICATIONS */}
      {showNotification && (
        <div id="toast-notif" className={`fixed bottom-6 right-6 z-50 ${isDarkMode ? "bg-neutral-950/95 border-indigo-400/30 text-neutral-200" : "bg-white/95 border-indigo-600/30 text-neutral-850 shadow-md"} text-xs font-mono tracking-wide px-4 py-3 rounded-xl shadow-[0_10px_35px_rgba(0,0,0,0.9)] animate-pulse flex items-center gap-2.5`}>
          <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-ping"></div>
          {showNotification}
        </div>
      )}
    </div>
  );
}
