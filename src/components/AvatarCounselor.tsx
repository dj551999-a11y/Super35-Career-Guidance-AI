/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { 
  Volume2, VolumeX, Sparkles, Languages, Radio, Globe, 
  Cpu, Zap, RefreshCw, Laugh, Heart, HelpCircle, Activity 
} from "lucide-react";

interface AvatarCounselorProps {
  currentMood: string;
  isSpeaking: boolean;
  textToSpeak: string;
  selectedLanguage: "en" | "hi" | "mr";
  onLanguageChange: (lang: "en" | "hi" | "mr") => void;
  onFinishSpeaking: () => void;
}

export default function AvatarCounselor({
  currentMood,
  isSpeaking,
  textToSpeak,
  selectedLanguage,
  onLanguageChange,
  onFinishSpeaking,
}: AvatarCounselorProps) {
  const [muted, setMuted] = useState(false);
  const [activeVoice, setActiveVoice] = useState<SpeechSynthesisVoice | null>(null);
  
  // Animation states for CSS/SVG rendering
  const [blink, setBlink] = useState(false);
  const [mouthOpenAmount, setMouthOpenAmount] = useState(0);
  const [ambientOffset, setAmbientOffset] = useState({ x: 0, y: 0 });
  const [waveHeights, setWaveHeights] = useState<number[]>([10, 20, 15, 30, 25, 40, 20, 10]);

  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  // Blinking animation trigger
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  // Ambient breathing motion trigger
  useEffect(() => {
    let frameId: number;
    let angle = 0;
    const animateBreath = () => {
      angle += 0.03;
      setAmbientOffset({
        x: Math.sin(angle * 0.7) * 4,
        y: Math.cos(angle * 1.1) * 3,
      });
      
      // If speaking, cycle mouth open amounts and voice waveforms
      if (isSpeaking && !muted) {
        setMouthOpenAmount(3 + Math.abs(Math.sin(angle * 5) * 12));
        setWaveHeights(prev => prev.map(() => 5 + Math.random() * 45));
      } else {
        setMouthOpenAmount(1); // Standard resting mouth
        setWaveHeights(prev => prev.map((h) => h * 0.85 < 5 ? 5 : h * 0.85)); // Slowly decay waves
      }

      frameId = requestAnimationFrame(animateBreath);
    };
    frameId = requestAnimationFrame(animateBreath);
    return () => cancelAnimationFrame(frameId);
  }, [isSpeaking, muted]);

  // Handle Speech Synthesis
  useEffect(() => {
    if (!isSpeaking || !textToSpeak || muted) {
      if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
      }
      return;
    }

    try {
      speechSynthesis.cancel(); // Reset active Speech

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      speechUtteranceRef.current = utterance;

      // Select localized Indian voices based on language selection
      const allVoices = speechSynthesis.getVoices();
      let matchedVoice: SpeechSynthesisVoice | null = null;

      if (selectedLanguage === "hi") {
        // Preferred Hindi voices
        matchedVoice = allVoices.find(v => v.lang.startsWith("hi-IN") || v.name.includes("Hindi") || v.name.includes("Kalpana")) || null;
      } else if (selectedLanguage === "mr") {
        // Preferred Marathi voices
        matchedVoice = allVoices.find(v => v.lang.startsWith("mr-IN") || v.name.includes("Marathi") || v.name.includes("Valluvar")) || null;
      } else {
        // Preferred Indian-accent or general friendly English voices
        matchedVoice = allVoices.find(v => v.lang.startsWith("en-IN") || v.name.includes("Rishi") || v.name.includes("Google US English") || v.name.includes("Samantha")) || null;
      }

      if (matchedVoice) {
        utterance.voice = matchedVoice;
        setActiveVoice(matchedVoice);
      } else {
        // Fallback to find any voice starting with lang
        const langCode = selectedLanguage === "hi" ? "hi" : selectedLanguage === "mr" ? "mr" : "en";
        matchedVoice = allVoices.find(v => v.lang.startsWith(langCode)) || null;
        if (matchedVoice) {
          utterance.voice = matchedVoice;
          setActiveVoice(matchedVoice);
        }
      }

      // Adjust metrics for futuristic AI avatar feel
      utterance.pitch = 1.05; // Slightly optimistic pitch
      utterance.rate = 0.95; // Clear, professional pacing for students

      utterance.onend = () => {
        setMouthOpenAmount(1);
        onFinishSpeaking();
      };

      utterance.onerror = () => {
        setMouthOpenAmount(1);
        onFinishSpeaking();
      };

      // Word boundary trigger for mouth synchronization
      utterance.onboundary = (event) => {
        if (event.name === "word") {
          // Bounce mouth extra wide on new words
          setMouthOpenAmount(12 + Math.random() * 8);
        }
      };

      speechSynthesis.speak(utterance);

    } catch (err) {
      console.error("SpeechSynthesis issue:", err);
      onFinishSpeaking();
    }

    return () => {
      if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
      }
    };
  }, [textToSpeak, isSpeaking, selectedLanguage, muted]);

  // Keep vocal options loaded
  useEffect(() => {
    const handleVoicesLoaded = () => {
      // Warm up
      speechSynthesis.getVoices();
    };
    speechSynthesis.addEventListener("voiceschanged", handleVoicesLoaded);
    return () => speechSynthesis.removeEventListener("voiceschanged", handleVoicesLoaded);
  }, []);

  const getMoodConfig = () => {
    switch (currentMood.toLowerCase()) {
      case "encouraging":
        return {
          bg: "from-teal-950/40 to-cyan-950/30",
          glow: "border-teal-500/30",
          aura: "rgba(0, 240, 255, 0.2)",
          eyeColor: "#00f0ff",
          facialExpression: "cheerful"
        };
      case "thoughtful":
        return {
          bg: "from-blue-950/40 to-indigo-950/30",
          glow: "border-blue-500/30",
          aura: "rgba(59, 130, 246, 0.2)",
          eyeColor: "#2563eb",
          facialExpression: "analytical"
        };
      case "serious":
        return {
          bg: "from-pink-950/40 to-purple-950/30",
          glow: "border-pink-500/30",
          aura: "rgba(255, 0, 127, 0.2)",
          eyeColor: "#ff007f",
          facialExpression: "concentrated"
        };
      default:
        return {
          bg: "from-slate-900/60 to-slate-900/40",
          glow: "border-cyan-500/20",
          aura: "rgba(0, 240, 255, 0.15)",
          eyeColor: "#00f0ff",
          facialExpression: "neutral"
        };
    }
  };

  const currentTheme = getMoodConfig();

  return (
    <div id="avatar_booth" className={`glass-panel rounded-2xl p-5 select-none relative overflow-hidden transition-all duration-500 ${isSpeaking ? "border-neon-blue/40" : "border-slate-800"}`}>
      {/* Absolute Hologram Overlay Aesthetics */}
      <div className="absolute inset-0 scanlines-overlay opacity-12 pointer-events-none"></div>
      
      {/* Background neon dynamic grid element */}
      <div className="absolute inset-0 bg-radial from-transparent via-transparent to-slate-950/80 pointer-events-none z-[1]"></div>
      
      {/* Card Header Panel */}
      <div className="flex items-center justify-between z-10 relative mb-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-neon-blue opacity-75 animate-ping"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-neon-blue"></span>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neon-blue font-mono flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
              Super35 Core
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">MODEL v3.5-HYPERION // ONLINE</span>
          </div>
        </div>

        {/* Mute and Status */}
        <div className="flex items-center gap-2">
          <button 
            id="toggle_avatar_mute"
            onClick={() => setMuted(!muted)} 
            className={`p-1.5 rounded-lg border text-xs gap-1 flex items-center font-mono transition-all ${
              muted 
                ? "bg-red-950/30 border-red-500/30 text-red-400 hover:bg-red-900/30" 
                : isSpeaking 
                  ? "bg-neon-blue/10 border-neon-blue/30 text-neon-blue hover:bg-neon-blue/20" 
                  : "bg-slate-900/35 border-slate-700 text-slate-300 hover:bg-slate-800"
            }`}
            title={muted ? "Unmute Speech" : "Mute Speech"}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline text-[9px] uppercase">{muted ? "Muted" : "Speaker"}</span>
          </button>
        </div>
      </div>

      {/* Main Avatar View Container */}
      <div id="avatar_viewport" className={`relative rounded-xl aspect-[4/3] bg-gradient-to-b ${currentTheme.bg} border ${currentTheme.glow} flex items-center justify-center p-2 overflow-hidden shadow-inner`}>
        {/* Holographic glowing backlighting flare */}
        <div 
          className="absolute w-44 h-44 rounded-full filter blur-[40px] opacity-25 z-0 transition-all duration-1000"
          style={{ 
            backgroundColor: currentTheme.eyeColor,
            top: '25%',
            left: 'calc(50% - 88px)'
          }}
        ></div>

        {/* Ambient floating technological rings */}
        <div className="absolute w-[280px] h-[280px] border border-dashed border-cyan-500/5 rounded-full animate-spin z-0 pointer-events-none" style={{ animationDuration: '30s' }}></div>
        <div className="absolute w-[200px] h-[200px] border border-dotted border-neon-pink/5 rounded-full animate-spin z-0 pointer-events-none" style={{ animationDuration: '20s', animationDirection: 'reverse' }}></div>

        {/* Holographic Horizontal Matrix Scan Bar */}
        {isSpeaking && (
          <div className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent shadow-[0_0_8px_rgba(0,240,255,0.4)] z-[2] animate-[scan_2.5s_ease-in-out_infinite]"></div>
        )}

        <style>
          {`
            @keyframes scan {
              0% { top: 10%; }
              50% { top: 90%; }
              100% { top: 10%; }
            }
          `}
        </style>

        {/* The Vector Avatar Character Body (Highly polished holographic SVG) */}
        <svg 
          id="hologram_svg"
          className="w-full max-w-[230px] h-auto z-10 transition-transform duration-300 hologram-flicker"
          viewBox="0 0 200 200"
          style={{
            transform: `translate(${ambientOffset.x}px, ${ambientOffset.y}px)`,
          }}
        >
          {/* Subtle Hologram Scan Lines Grid overlaid on base */}
          <defs>
            <pattern id="hologramGrid" width="4" height="4" patternUnits="userSpaceOnUse">
              <path d="M 4 0 L 0 0 0 4" fill="none" stroke="rgba(0, 240, 255, 0.1)" strokeWidth="0.5"/>
            </pattern>
            <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={currentTheme.eyeColor} stopOpacity="0.8" />
              <stop offset="100%" stopColor="#9d00ff" stopOpacity="0.2" />
            </linearGradient>
            <radialGradient id="faceGrad" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#030712" stopOpacity="0.95" />
            </radialGradient>
          </defs>

          {/* Holographic Aura Glow Behind Avatar */}
          <circle cx="100" cy="100" r="70" fill="url(#hologramGrid)" opacity="0.6"/>

          {/* Shoulders / Upper torso collar */}
          <g id="torso" stroke="rgba(0, 240, 255, 0.4)" strokeWidth="1.5" fill="rgba(15, 23, 42, 0.65)">
            <path d="M 40 180 C 40 160, 60 145, 100 145 C 140 145, 160 160, 160 180" />
            {/* Tech details on shoulders */}
            <circle cx="70" cy="155" r="3" fill="#ff007f" opacity="0.8" />
            <circle cx="130" cy="155" r="3" fill="#00f0ff" opacity="0.8" />
            <line x1="100" y1="145" x2="100" y2="160" stroke="rgba(0, 240, 255, 0.6)" strokeWidth="1" />
            {/* National emblem mini badge representing BVPY (pure stylized vector) */}
            <polygon points="97,148 103,148 100,154" fill="#ffaa00" opacity="0.75" />
            <path d="M 96,155 Q 100,152 104,155" stroke="#10b981" strokeWidth="1" fill="none" opacity="0.75" />
          </g>

          {/* Neck */}
          <rect id="neck" x="88" y="115" width="24" height="32" rx="4" fill="rgba(8, 14, 44, 0.8)" stroke="rgba(0, 240, 255, 0.45)" strokeWidth="1.5" />
          {/* Cybernetic neck ports */}
          <line x1="94" y1="123" x2="106" y2="123" stroke="rgba(255, 0, 127, 0.6)" strokeWidth="1" />
          <line x1="94" y1="129" x2="106" y2="129" stroke="rgba(0, 240, 255, 0.6)" strokeWidth="1" />

          {/* Head Shape */}
          <g id="head">
            {/* Outer protective holographic helmet ring */}
            <circle cx="100" cy="80" r="50" fill="none" stroke="rgba(0, 240, 255, 0.15)" strokeWidth="1" strokeDasharray="3 3"/>
            
            {/* Human head model */}
            <path d="M 65 75 C 65 42, 135 42, 135 75 C 135 105, 120 122, 100 122 C 80 122, 65 105, 65 75 Z" fill="url(#faceGrad)" stroke={isSpeaking ? "rgba(0, 240, 255, 0.8)" : "rgba(0, 240, 255, 0.45)"} strokeWidth="1.8" />
            
            {/* Cyber circuit ear plates */}
            <rect x="58" y="70" width="8" height="20" rx="3" fill="#131034" stroke="rgba(0, 240, 255, 0.6)" strokeWidth="1.2" />
            <rect x="134" y="70" width="8" height="20" rx="3" fill="#131034" stroke="rgba(0, 240, 255, 0.6)" strokeWidth="1.2" />
          </g>

          {/* Facial Features */}
          <g id="face_features">
            {/* Futuristic Brow lines */}
            <path d="M 75 62 Q 85 58 92 62" fill="none" stroke="rgba(0, 240, 255, 0.45)" strokeWidth="1.5" />
            <path d="M 125 62 Q 115 58 108 62" fill="none" stroke="rgba(0, 240, 255, 0.45)" strokeWidth="1.5" />

            {/* Left Eye */}
            <g transform="translate(82, 68)">
              {blink ? (
                // Closed Eye (Blinking)
                <line x1="-10" y1="0" x2="10" y2="0" stroke={currentTheme.eyeColor} strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                // Open Cybernetic Eye
                <>
                  <ellipse cx="0" cy="0" rx="9" ry="5.5" fill="none" stroke={currentTheme.eyeColor} strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="3.5" fill={currentTheme.eyeColor} className="animate-pulse" />
                  {/* Scope targeting overlay lines */}
                  <circle cx="0" cy="0" r="6" fill="none" stroke="rgba(0, 240, 255, 0.25)" strokeWidth="0.8" />
                </>
              )}
            </g>

            {/* Right Eye */}
            <g transform="translate(118, 68)">
              {blink ? (
                // Closed Eye (Blinking)
                <line x1="-10" y1="0" x2="10" y2="0" stroke={currentTheme.eyeColor} strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                // Open Cybernetic Eye
                <>
                  <ellipse cx="0" cy="0" rx="9" ry="5.5" fill="none" stroke={currentTheme.eyeColor} strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="3.5" fill={currentTheme.eyeColor} className="animate-pulse" />
                  {/* Scope targeting overlay lines */}
                  <circle cx="0" cy="0" r="6" fill="none" stroke="rgba(0, 240, 255, 0.25)" strokeWidth="0.8" />
                </>
              )}
            </g>

            {/* Nose line */}
            <path d="M 100 68 L 100 88 L 104 88" fill="none" stroke="rgba(0, 240, 255, 0.55)" strokeWidth="1.2" strokeLinecap="round" />

            {/* Animated Talking Mouth */}
            <g transform="translate(100, 102)">
              {isSpeaking ? (
                <rect 
                  x="-12" 
                  y={-(mouthOpenAmount / 2)} 
                  width="24" 
                  height={mouthOpenAmount} 
                  rx={mouthOpenAmount > 4 ? "6" : "2"} 
                  fill="url(#glowGrad)" 
                  stroke={currentTheme.eyeColor} 
                  strokeWidth="1.5" 
                />
              ) : (
                // Standard friendly smiling closed line
                <path d="M -12 -2 Q 0 4 12 -2" fill="none" stroke={currentTheme.eyeColor} strokeWidth="2" strokeLinecap="round" />
              )}
            </g>

            {/* Tech cheek data nodes representing live simulation */}
            <path d="M 72 88 Q 78 95 72 101" fill="none" stroke="rgba(0, 240, 255, 0.25)" strokeWidth="1" strokeDasharray="2 1" />
            <path d="M 128 88 Q 122 95 128 101" fill="none" stroke="rgba(0, 240, 255, 0.25)" strokeWidth="1" strokeDasharray="2 1" />
          </g>

          {/* Futuristic Head Up Display elements in SVG */}
          <g id="hud_overlays" opacity="0.75" className="font-mono">
            {/* Circular scanning scope widget */}
            <circle cx="10% " cy="15%" r="7" fill="none" stroke="rgba(255, 0, 127, 0.4)" strokeWidth="1"/>
            <path d="M 5,30 Q 15,30 20,35" fill="none" stroke="rgba(0, 240, 255, 0.3)" strokeWidth="0.5"/>
            
            {/* Target telemetry markers */}
            <line x1="30" y1="20" x2="45" y2="20" stroke="rgba(0, 240, 255, 0.3)" strokeWidth="1" />
            <line x1="45" y1="20" x2="52" y2="27" stroke="rgba(0, 240, 255, 0.3)" strokeWidth="1" />
            
            {/* Mode text display in visual */}
            <text x="30" y="15" fill="rgba(0, 240, 255, 0.6)" fontSize="3.5" letterSpacing="0.2">SYS.STATE: CALIBRATED</text>
            <text x="145" y="22" fill="rgba(255, 0, 127, 0.6)" fontSize="3.5" letterSpacing="0.2">BVPY: AUTH_OK</text>
          </g>
        </svg>

        {/* Dynamic speech waveform around avatar base footer */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between px-2 bg-slate-950/60 py-1.5 rounded-lg border border-slate-800/60 backdrop-blur z-20">
          <div className="flex items-center gap-1.5 select-none font-mono text-[9px] text-slate-400">
            <Radio className={`w-3 h-3 text-neon-blue ${isSpeaking ? "animate-pulse" : ""}`} />
            <span>{isSpeaking ? "VOCALIZING..." : "SPEECH ANALYZER READY"}</span>
          </div>

          {/* Audio waveform equalizerbars */}
          <div className="flex items-end gap-[3px] h-4">
            {waveHeights.map((h, i) => (
              <div 
                key={i} 
                className="w-[3px] rounded-t-sm transition-all duration-75"
                style={{ 
                  height: `${h}%`, 
                  maxHeight: '100%',
                  backgroundColor: i % 2 === 0 ? '#00f0ff' : '#ff007f'
                }}
              ></div>
            ))}
          </div>
        </div>
      </div>

      {/* Select Language Controls panel footer */}
      <div id="language_control_dashboard" className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 relative z-10">
        <span className="text-[11px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
          <Languages className="w-3.5 h-3.5 text-neon-pink" />
          Counseling Language
        </span>

        <div className="flex bg-slate-950/60 p-1 rounded-lg border border-slate-800 gap-1">
          <button
            id="lang_en_trigger"
            onClick={() => onLanguageChange("en")}
            className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-all flex items-center gap-1 ${
              selectedLanguage === "en" 
                ? "bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 border border-neon-blue/40 text-neon-blue" 
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <Globe className="w-3 h-3" />
            EN
          </button>
          <button
            id="lang_hi_trigger"
            onClick={() => onLanguageChange("hi")}
            className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-all ${
              selectedLanguage === "hi" 
                ? "bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 border border-neon-blue/40 text-neon-blue" 
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            हिंदी
          </button>
          <button
            id="lang_mr_trigger"
            onClick={() => onLanguageChange("mr")}
            className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-all ${
              selectedLanguage === "mr" 
                ? "bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 border border-neon-blue/40 text-neon-blue" 
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            मराठी
          </button>
        </div>
      </div>

      {/* State details debug telemetry lines */}
      <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-slate-500">
        <span className="flex items-center gap-1">
          <Activity className="w-3 h-3" />
          Mood: <strong className="text-slate-300 uppercase">{currentMood || "Curious"}</strong>
        </span>
        <span>
          Voice: <strong className="text-slate-300 truncate inline-block max-w-[110px]" title={activeVoice?.name || "Web Fallback"}>{activeVoice?.name || "Web Voice Sync"}</strong>
        </span>
      </div>
    </div>
  );
}
