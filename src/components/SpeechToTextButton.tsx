import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Info } from "lucide-react";

interface SpeechToTextButtonProps {
  onTranscript: (text: string) => void;
  language: "en" | "hi" | "mr";
  size?: "sm" | "md";
  className?: string;
  tooltipAlign?: "left" | "right" | "top" | "bottom";
}

export default function SpeechToTextButton({
  onTranscript,
  language,
  size = "sm",
  className = "",
  tooltipAlign = "top"
}: SpeechToTextButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  
  // Ref for speech recognition instance
  const recognitionRef = useRef<any>(null);

  // Map app language strictly to BCP-47 locale standards
  const getLocale = (lang: "en" | "hi" | "mr") => {
    switch (lang) {
      case "hi":
        return "hi-IN";
      case "mr":
        return "mr-IN";
      case "en":
      default:
        return "en-IN"; // Default to Indian English context for Super35 alignment
    }
  };

  // Human descriptive states per selected language
  const getStatusMessage = (lang: "en" | "hi" | "mr") => {
    switch (lang) {
      case "hi":
        return "सुन रहे हैं (हिंदी)... कृपया बोलें";
      case "mr":
        return "ऐकत आहे (मराठी)... कृपया बोला";
      case "en":
      default:
        return "Listening (English)... Speak now";
    }
  };

  useEffect(() => {
    // Check Speech Recognition Web API browser support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false; // Capture standalone sentences/phrases
      recognition.interimResults = false; // Retrieve only fully modeled transcripts
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setErrorText(null);
        (window as any).__speechRecognitionStarting = false;

        // Automatically close/switch off other active button styles if they exist
        if ((window as any).__activeSpeechRecognitionSetter && (window as any).__activeSpeechRecognitionSetter !== setIsListening) {
          try {
            (window as any).__activeSpeechRecognitionSetter(false);
          } catch (e) {}
        }

        (window as any).__activeSpeechRecognitionInstance = recognition;
        (window as any).__activeSpeechRecognitionSetter = setIsListening;
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript && transcript.trim()) {
          onTranscript(transcript.trim());
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setErrorText(
            language === "hi"
              ? "माइक्रोफ़ोन अनुमति अस्वीकृत।"
              : language === "mr"
                ? "मायक्रोफोन परवानगी नाकारली."
                : "Microphone permission denied."
          );
        } else if (event.error === "no-speech") {
          setErrorText(
            language === "hi"
              ? "कोई आवाज़ नहीं मिली।"
              : language === "mr"
                ? "आवाज आढळला नाही."
                : "No speech detected."
          );
        } else if (event.error === "aborted") {
          // Silent catch for programmatically aborted events
        } else {
          setErrorText(`Error: ${event.error}`);
        }
        setIsListening(false);
        (window as any).__speechRecognitionStarting = false;
        if ((window as any).__activeSpeechRecognitionInstance === recognition) {
          (window as any).__activeSpeechRecognitionInstance = null;
          (window as any).__activeSpeechRecognitionSetter = null;
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        (window as any).__speechRecognitionStarting = false;
        if ((window as any).__activeSpeechRecognitionInstance === recognition) {
          (window as any).__activeSpeechRecognitionInstance = null;
          (window as any).__activeSpeechRecognitionSetter = null;
        }
      };

      recognitionRef.current = recognition;
    } catch (e) {
      console.error("Speech recognition initialization failed:", e);
      setIsSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
        if ((window as any).__activeSpeechRecognitionInstance === recognitionRef.current) {
          (window as any).__activeSpeechRecognitionInstance = null;
          (window as any).__activeSpeechRecognitionSetter = null;
        }
      }
    };
  }, [onTranscript, language]);

  // Adjust language parameter dynamically upon change
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = getLocale(language);
    }
  }, [language]);

  const toggleListening = () => {
    if (!isSupported) {
      setErrorText(
        language === "hi"
          ? "आपका ब्राउज़र स्पीच रिकग्निशन का समर्थन नहीं करता है।"
          : language === "mr"
            ? "तुमचा ब्राउझर स्पीच रेकग्निशनला सपोर्ट करत नाही."
            : "Your browser doesn't support Voice Speech Recognition."
      );
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 5000);
      return;
    }

    // Double-click/fast toggle guard
    if ((window as any).__speechRecognitionStarting) {
      console.log("Speech recognition boot sequence is currently locked.");
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    } else {
      try {
        setErrorText(null);
        
        // Stop/Abort any active speech recognition instances on the page first
        if ((window as any).__activeSpeechRecognitionInstance) {
          try {
            (window as any).__activeSpeechRecognitionInstance.abort();
          } catch (e) {}
          if ((window as any).__activeSpeechRecognitionSetter) {
            try {
              (window as any).__activeSpeechRecognitionSetter(false);
            } catch (e) {}
          }
        }

        // Lock with state variables to prevent overlapping activation requests
        (window as any).__speechRecognitionStarting = true;
        recognitionRef.current.lang = getLocale(language);
        recognitionRef.current.start();
        setShowTooltip(true);
      } catch (e) {
        console.error("Failed to start speech recognition:", e);
        (window as any).__speechRecognitionStarting = false;
      }
    }
  };

  // Close tooltip helper
  useEffect(() => {
    if (isListening) {
      const timer = setTimeout(() => {
        setShowTooltip(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isListening]);

  // Tooltip positioning templates
  const tooltipPositionStyles = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2"
  };

  const currentStatusMsg = errorText || getStatusMessage(language);

  return (
    <div className="relative inline-block" onMouseLeave={() => !isListening && setShowTooltip(false)}>
      <button
        type="button"
        onClick={toggleListening}
        onMouseEnter={() => setShowTooltip(true)}
        className={`group relative flex items-center justify-center rounded-xl transition-all duration-300 outline-none cursor-pointer border ${
          !isSupported
            ? "bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed opacity-50"
            : isListening
              ? "bg-neon-pink/25 border-neon-pink text-neon-pink shadow-[0_0_15px_rgba(255,20,147,0.4)] animate-pulse"
              : errorText
                ? "bg-amber-950/20 border-amber-500/40 text-amber-400 hover:bg-amber-950/40 hover:border-amber-500 hover:text-amber-300"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:border-neon-blue/40 hover:text-neon-blue hover:shadow-[0_0_10px_rgba(0,240,255,0.15)]"
        } ${
          size === "sm" ? "p-2 w-9 h-9" : "p-3 w-12 h-12"
        } ${className}`}
        title={isSupported ? (isListening ? "Stop listening" : "Click to speak") : "Speech input not supported"}
      >
        {isListening ? (
          <div className="relative flex items-center justify-center">
            <MicOff className={`${size === "sm" ? "w-4 h-4" : "w-5 h-5"} animate-bounce shrink-0`} />
            <span className="absolute -inset-1 rounded-xl bg-neon-pink/20 animate-ping opacity-75 pointer-events-none"></span>
          </div>
        ) : (
          <Mic className={`${size === "sm" ? "w-4 h-4" : "w-5 h-5"} group-hover:scale-110 transition-transform shrink-0`} />
        )}
      </button>

      {/* Elegant Hover/Active Status Tooltip floating overlay */}
      {showTooltip && (
        <div 
          className={`absolute z-50 pointer-events-none ${tooltipPositionStyles[tooltipAlign]} flex flex-col items-center min-w-[200px] max-w-[260px] animate-[fade-in_0.15s_ease-out]`}
        >
          <div className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono leading-tight shadow-xl flex items-center gap-1.5 border text-center ${
            errorText 
              ? "bg-amber-950 border-amber-500/40 text-amber-300" 
              : !isSupported 
                ? "bg-slate-900 border-slate-800 text-slate-500"
                : isListening 
                  ? "bg-neon-pink/90 border-neon-pink text-neutral-950 font-bold" 
                  : "bg-slate-950/95 border-slate-850 text-slate-300"
          }`}>
            {errorText ? (
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : isListening ? (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-neutral-950 rounded-full animate-ping shrink-0"></span>
                <span>{currentStatusMsg}</span>
              </span>
            ) : (
              <span>{isSupported ? (language === "hi" ? "आवाज़ से लिखें" : language === "mr" ? "आवाजाने प्रविष्ट करा" : "Speak to input") : "Unsupported"}</span>
            )}
          </div>
          
          {/* Subtle triangle indicator pointing back */}
          <div className={`w-2 h-2 rotate-45 border-r border-b ${
            errorText 
              ? "bg-amber-950 border-amber-500/40" 
              : !isSupported 
                ? "bg-slate-900 border-slate-800"
                : isListening 
                  ? "bg-neon-pink/90 border-neon-pink" 
                  : "bg-slate-950/95 border-slate-850"
          } ${
            tooltipAlign === "top" ? "-mt-1 border-t-0 border-l-0" : ""
          }`} />
        </div>
      )}
    </div>
  );
}
