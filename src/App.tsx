/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import AvatarCounselor from "./components/AvatarCounselor";
import MarksheetScanner from "./components/MarksheetScanner";
import AptitudeTest from "./components/AptitudeTest";
import Dashboard from "./components/Dashboard";
import SpeechToTextButton from "./components/SpeechToTextButton";
import { 
  StudentProfile, CareerReport, ChatMessage, SubjectMark 
} from "./types";
import { 
  Sparkles, GraduationCap, ArrowRight, UserPlus, FileCheck, 
  BrainCircuit, MessageSquare, Layout, Send, RefreshCw, 
  HelpCircle, AlertCircle, BookOpen, Layers, CheckSquare, Compass, Info, Plus,
  Zap, Hourglass
} from "lucide-react";

export default function App() {
  // Wizard Navigation Step
  // 1: Intro/Registration, 2: Academic entry & Marksheet Scanning, 3: Interactive Aptitude & Live Counselor Chat, 4: Report Dashboard
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [aptitudeChoice, setAptitudeChoice] = useState<"pending" | "now" | "later">("pending");

  // Core Student state
  const [profile, setProfile] = useState<StudentProfile>({
    name: "",
    classType: "10th",
    board: "CBSE",
    school: "",
    manualMarks: [],
    interests: ["AI & Space Science Research", "Robotic Engineering & Drones"],
    personalityTraits: ["Analytical", "Inquisitive"],
    language: "en"
  });

  // Generated Report state
  const [report, setReport] = useState<CareerReport | null>(null);
  
  // Custom temporary manuals
  const [tempSubject, setTempSubject] = useState("");
  const [tempMarks, setTempMarks] = useState("");
  const [tempMax, setTempMax] = useState("100");

  // Counseling Live chat state
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  const [userInputMessage, setUserInputMessage] = useState("");
  const [chatWorking, setChatWorking] = useState(false);
  const [compileWorking, setCompileWorking] = useState(false);
  
  // Avatar states
  const [avatarMood, setAvatarMood] = useState<string>("encouraging");
  const [avatarSpeaking, setAvatarSpeaking] = useState<boolean>(false);
  const [avatarTextToSpeak, setAvatarTextToSpeak] = useState<string>("");

  // Error handling
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Demo speedrun triggers loaded trigger
  const [demoLoaded, setDemoLoaded] = useState(false);

  // Prompt stage after speech completion
  const [showNextStepPrompt, setShowNextStepPrompt] = useState<boolean>(false);

  // Welcome Speech and Form Sequence for Step 1
  const [welcomeCompleted, setWelcomeCompleted] = useState<boolean>(false);
  const [showRegistrationForm, setShowRegistrationForm] = useState<boolean>(false);

  // Standard predefined interactive counselor prompts representing Indian student queries
  const counselorPrompts = [
    { text: "What is the scope of AI in space research in India?", lang: "en" },
    { text: "क्या मैं 12वीं के बाद सीधे डीआरडीओ (DRDO) जॉइन कर सकता हूँ?", lang: "hi" },
    { text: "मला विज्ञानात रस आहे, पण घरातून कॉमर्स घेण्यास सांगत आहेत, मी काय करू?", lang: "mr" },
    { text: "Recommend scholarships for top engineering students.", lang: "en" },
  ];

  // Introductory speaking trigger on step change
  useEffect(() => {
    setShowNextStepPrompt(false); // Hide standard recommendation prompt on step change
    if (step === 1) {
      triggerVocalResponse(
        profile.language === "hi" 
          ? "नमस्ते! सुपर पैंतीस एआई करियर मार्गदर्शन प्रणाली में अफवाहों से दूर आपका स्वागत है। भारतीय वैज्ञानिक प्रोत्साहन योजना के तहत, मैं आपका मार्गदर्शन करूँगी। कृपया अपना पंजीकरण विवरण भरें।"
          : profile.language === "mr"
            ? "नमस्कार! सुपर पस्तीस एआय करिअर मार्गदर्शन प्रणालीमध्ये तुमचे स्वागत आहे. भारतीय वैज्ञानिक प्रोत्साहन योजनेअंतर्गत, मी तुम्हाला योग्य दिशा दाखवण्यास मदत करेन."
            : "Welcome to the Super35 AI Career Guidance System. Operating under the Bhartiya Vaigyanik Protsahan Yojana, I am here to help you select your ideal scientific, technology, or academic future. Register to begin!"
      );
    } else if (step === 2) {
      triggerVocalResponse(
        profile.language === "hi"
          ? "बहुत बढ़िया! अब आप अपनी गुणपत्रिका यानी मार्कशीट अपलोड कर सकते हैं, या मैन्युअली अंक दर्ज कर सकते हैं। हमारी ओसीआर मशीन स्वतः विवरण निकाल लेगी।"
          : profile.language === "mr"
            ? "छान! आता तुम्ही तुमची गुणपत्रिका थेट स्कॅन करू शकता किंवा मॅन्युअली गुण भरू शकता. आमचे एआय सिस्टिम तुमचे गुण आपोआप शोधेल."
            : "Excellent. Let's gather your academic credentials. You can upload an image of your score card, scan it via the booth camera, or input subjects manually."
      );
    } else if (step === 3) {
      triggerVocalResponse(
        profile.language === "hi"
          ? "अब हम आपकी तार्किक क्षमता का परीक्षण करेंगे। इस छोटे एप्टीट्यूड टेस्ट को पूरा करें, और फिर सीधे मुझसे किसी भी करियर प्रश्न पर खुलकर बात करें।"
          : profile.language === "mr"
            ? "आता आपण तुमची बुद्धिमत्ता चाचणी घेऊयात. हा एप्टीट्यूड टेस्ट पूर्ण करा आणि त्यानंतर थेट माझ्याशी करिअरच्या कोणत्याच विषयांवर बोला."
            : "Next up, our cognitive aptitude grid and interactive discussion. Complete this brief challenge quiz, and feel free to ask me any educational query!"
      );
    }
  }, [step, profile.language]);

  // Assist voice speaking
  const triggerVocalResponse = (txt: string, mood: string = "encouraging") => {
    setAvatarTextToSpeak(txt);
    setAvatarSpeaking(true);
    setAvatarMood(mood);
  };

  const handleFinishSpeaking = () => {
    setAvatarSpeaking(false);
    if (step === 1 && !showRegistrationForm) {
      setWelcomeCompleted(true);
    }
    // Suggest the next step since Super35 finished her speech guidance!
    if (step < 4) {
      setShowNextStepPrompt(true);
    }
  };

  const handleApplyLanguage = (lang: "en" | "hi" | "mr") => {
    setProfile(p => ({ ...p, language: lang }));
  };

  const handleProceedToRegistration = () => {
    setWelcomeCompleted(true);
    setShowRegistrationForm(true);
    triggerVocalResponse(
      profile.language === "hi"
        ? "उत्कृष्ट! कृपया अपना नाम, विद्यालय और रुचियाँ दर्ज करें ताकि हम सटीक मिलान कर सकें।"
        : profile.language === "mr"
          ? "छान! कृपया तुमचे नाव, शाळा आणि करिअरमधील आवडी निवडा जेणेकरून आम्ही अचूक माहिती जोडू शकू."
          : "Splendid! Please configure your student credentials, school, class benchmark level, and specialized interests."
    );
  };

  // Speedrun Prepopulating Demo Core
  const loadSpeedrunDemo = () => {
    setDemoLoaded(true);
    setAptitudeChoice("now");
    setWelcomeCompleted(true);
    setShowRegistrationForm(true);
    const mockMarks: SubjectMark[] = [
      { subject: "Mathematics", marks: 95, maxMarks: 100 },
      { subject: "Science (Physics/Chem)", marks: 91, maxMarks: 100 },
      { subject: "English Literature", marks: 84, maxMarks: 100 },
      { subject: "Social Sciences", marks: 78, maxMarks: 100 },
      { subject: "Computer Science", marks: 98, maxMarks: 100 },
    ];
    setProfile({
      name: "Pranav Deshmukh",
      classType: "12th",
      board: "MSBSHSE MS-Board",
      school: "Bal Mohan Vidyamandir Shivajipark",
      manualMarks: mockMarks,
      interests: ["AI & Space Science Research", "Computational Finance & Mathematics", "Robotic Engineering & Drones"],
      personalityTraits: ["Analytical", "Inquisitive", "Creative"],
      aptitudeScore: 90,
      aptitudeSummary: "Excellent analytical scaling in numerical spatial matrices.",
      language: profile.language
    });

    triggerVocalResponse(
      profile.language === "hi" 
        ? "डेमो डेटा सफलतापूर्वक लोड हो गया है! प्रणव देशमुख के रूप में। चलिए आगे के चरणों को देखते हैं।"
        : profile.language === "mr"
          ? "डेमो माहिती यशस्वीरित्या लोड केली! प्रणव देशमुख नावाने. चला पुढील टप्पे पाहूयात."
          : "Highly efficient! Loaded prototype profile for student Pranav Deshmukh. Let's advance steps."
    );
  };

  // Manual Subject adder
  const addSubjectRow = () => {
    if (!tempSubject.trim() || !tempMarks.trim()) return;
    const nm = {
      subject: tempSubject,
      marks: Number(tempMarks) || 0,
      maxMarks: Number(tempMax) || 100
    };
    setProfile(p => ({
      ...p,
      manualMarks: [...p.manualMarks, nm]
    }));
    setTempSubject("");
    setTempMarks("");
  };

  const removeSubjectRow = (idx: number) => {
    setProfile(p => ({
      ...p,
      manualMarks: p.manualMarks.filter((_, i) => i !== idx)
    }));
  };

  // Marksheet Scanner completed hook
  const handleScanFinalized = (data: any) => {
    setProfile(p => ({
      ...p,
      name: data.studentName || p.name || "Aarav Sharma",
      board: data.board || p.board || "CBSE",
      school: data.schoolName || p.school || "National School of Excellence",
      manualMarks: data.subjectMarks || [],
      classType: data.detectedClass || p.classType,
    }));

    triggerVocalResponse(
      profile.language === "hi"
        ? "शानदार! आपकी मार्कशीट दर्ज हो गई है। मैंने आपके सभी संकायों और अंकों को सूचीबद्ध कर लिया है।"
        : profile.language === "mr"
          ? "यशस्वी! तुमची गुणपत्रिका अचूक स्कॅन झाली असून, सर्व नोंदी साठवून घेतल्या आहेत."
          : "Fantastic. Scanned subjects have been mapped. Validate the entries and proceed."
    );
  };

  // Aptitude results complete handle
  const handleAptitudeCompleted = (score: number, sumText: string) => {
    setProfile(p => ({
      ...p,
      aptitudeScore: score,
      aptitudeSummary: sumText
    }));

    triggerVocalResponse(
      profile.language === "hi"
        ? "एप्टीट्यूड टेस्ट समाप्त हुआ। अब आप मुझसे आपके मनपसंद करियर पर संवाद कर सकते हैं।"
        : profile.language === "mr"
          ? "चाचणी पूर्ण झाली आहे. आता तुम्ही विनासंकोच माझ्याशी करिअरच्या संधींवर चर्चा करू शकता."
          : "Aptitude quiz integrated. Ask me anything about engineering lanes, BVPY research, or future degrees."
    );
  };

  // Trigger conversational agent interaction with server
  const handleSendChatMessage = async (presetText?: string) => {
    const textToSend = presetText || userInputMessage;
    if (!textToSend.trim() || chatWorking) return;

    setUserInputMessage("");
    setChatWorking(true);
    setGlobalError(null);

    // Render user message to list
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: "student",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updatedChats = [...chatLog, userMsg];
    setChatLog(updatedChats);

    try {
      const response = await fetch("/api/counseling-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: updatedChats.slice(-8), // Send sliding historical window
          userMessage: textToSend,
          currentProfile: profile
        })
      });

      if (!response.ok) {
        throw new Error("Chat connection server issue.");
      }

      const botPayload = await response.json();
      
      const botMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "counselor",
        text: botPayload.displayText || botPayload.speechText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        translation: botPayload.translationSummary
      };

      setChatLog(prev => [...prev, botMsg]);
      triggerVocalResponse(botPayload.speechText, botPayload.detectedMood || "curious");

    } catch (err: any) {
      console.error("Chat failure:", err);
      // Fallback response inside client if offline
      const genericResponse = "I apologize, the Super35 neuro-link is calibrating. Please verify connection and let's explore science, space physics, and deep tech roadmaps!";
      const botMsgFallback: ChatMessage = {
        id: Math.random().toString(),
        sender: "counselor",
        text: genericResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatLog(prev => [...prev, botMsgFallback]);
    } finally {
      setChatWorking(false);
    }
  };

  // Trigger main analysis compile
  const handleFinalCompilation = async () => {
    if (profile.manualMarks.length === 0) {
      setGlobalError("Please input or scan academic marks before compilation.");
      return;
    }

    setCompileWorking(true);
    setGlobalError(null);

    try {
      const response = await fetch("/api/analyze-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile)
      });

      if (!response.ok) {
        throw new Error("Analysis failed. Check backend console logs.");
      }

      const reportResult = await response.json();
      setReport(reportResult);
      setStep(4); // Advance to dashboard!

      triggerVocalResponse(
        profile.language === "hi"
          ? "शानदार! भारतीय वैज्ञानिक प्रोत्साहन योजना के तहत आपका विस्तृत कैरियर रोडमैप तैयार हो गया है।"
          : profile.language === "mr"
            ? "यशस्वीपणे विश्लेषण झाले आहे! तुमचा तपशीलवार राष्ट्रीय शैक्षणिक रोडमॅप तयार केला आहे."
            : "Splendid! Your comprehensive educational blueprint is fully formulated. Check your analytical dashboards."
      );

    } catch (err: any) {
      console.error(err);
      setGlobalError(err.message || "An unexpected error occurred during report generation.");
    } finally {
      setCompileWorking(false);
    }
  };

  const handleWhatsAppTrigger = () => {
    const text = `Hi, I just generated my Career Alignment Report using Super35 AI Counselor under the Bhartiya Vaigyanik Protsahan Yojana! Here is my profile analysis and recommended pathway. Check out Super35 AI Counselor!`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    try {
      window.open(url, "_blank");
    } catch (e) {
      console.warn("Iframe blocked window.open, copying text to clipboard as fallback.");
      navigator.clipboard.writeText(text);
      setGlobalError("Sharing Link copied to clipboard! (Please paste it in your WhatsApp chat)");
      setTimeout(() => setGlobalError(null), 8000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-neon-blue selection:text-slate-900 border-t-2 border-neon-blue relative overflow-x-hidden">
      {/* Visual Ambient BG Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[50%] bg-neon-blue/5 rounded-full blur-[120px] pointer-events-none no-print"></div>
      <div className="absolute bottom-[-10%] right-[-15%] w-[50%] h-[50%] bg-neon-purple/5 rounded-full blur-[140px] pointer-events-none no-print"></div>

      {/* Main App Bar Header */}
      <header className="z-20 relative bg-slate-950/60 backdrop-blur-md border-b border-slate-900/80 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-neon-blue/10 to-neon-purple/10 border border-neon-blue/40 rounded-xl text-neon-blue shadow-[0_0_15px_rgba(0,240,255,0.15)]">
            <GraduationCap className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-wider font-mono">SUPER35 AI COUNSELOR</h1>
              <span className="text-[9px] bg-neon-blue/10 border border-neon-blue/30 text-neon-blue font-mono px-1.5 py-0.5 rounded font-bold">V1.3</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono tracking-tight mt-0.5">NATIONAL APTITUDE ENGINE & STUDENT BVPY CAREER PORTAL</p>
          </div>
        </div>

        {/* Wizard Progress steps */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-900 px-3 py-2 rounded-xl text-[10px] font-mono tracking-tight">
            <span className="text-slate-500 font-bold">STEPS:</span>
            <div className="flex items-center gap-1.5">
              <div id="nav_step_1" className={`flex items-center gap-1 ${step >= 1 ? "text-neon-blue font-bold" : "text-slate-600"}`}>
                <UserPlus className="w-4 h-4" />
                <span>1. PORTAL</span>
              </div>
              <span className="text-slate-700">➔</span>
              <div id="nav_step_2" className={`flex items-center gap-1.5 ${step >= 2 ? "text-neon-blue font-bold" : "text-slate-600"}`}>
                <FileCheck className="w-4 h-4" />
                <span>2. ACADEMIC</span>
              </div>
              <span className="text-slate-700">➔</span>
              <div className={`flex items-center gap-1.5 ${step >= 3 ? "text-neon-blue font-bold" : "text-slate-600"}`}>
                <BrainCircuit className="w-4 h-4" />
                <span>3. COGNITIVE</span>
              </div>
              <span className="text-slate-700">➔</span>
              <div className={`flex items-center gap-1.5 ${step >= 4 ? "text-neon-pink font-bold" : "text-slate-600"}`}>
                <Layout className="w-4 h-4" />
                <span>4. DASHBOARD</span>
              </div>
            </div>

            {/* Quick Speedrun Demo Button */}
            {step < 4 && (
              <button 
                id="load_demo_profile"
                onClick={loadSpeedrunDemo}
                className={`py-1.5 px-3 border rounded text-[10px] font-mono tracking-wider font-bold transition-all ${
                  demoLoaded 
                    ? "bg-slate-900 border-slate-800 text-slate-500" 
                    : "bg-neon-gold/10 hover:bg-neon-gold/20 border-neon-gold/40 text-neon-gold"
                }`}
              >
                {demoLoaded ? "DEMO ACTIVE" : "LOAD SAMPLE PCM"}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Core View Area */}
      <main className="z-10 relative flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: The Holographic Virtual Human Avatar counselor (Always visible on steps 1, 2, 3 as conversational companion) */}
        {step < 4 ? (
          <div className="lg:col-span-4 flex flex-col justify-start space-y-4 no-print">
            <AvatarCounselor 
              currentMood={avatarMood}
              isSpeaking={avatarSpeaking}
              textToSpeak={avatarTextToSpeak}
              selectedLanguage={profile.language}
              onLanguageChange={handleApplyLanguage}
              onFinishSpeaking={handleFinishSpeaking}
            />

            {/* Smart Helper panel */}
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 text-xs text-slate-400 space-y-2.5">
              <span className="text-neon-blue font-mono uppercase text-[10px] block">BVPY Mentor Guide</span>
              <p className="leading-relaxed">
                Super35 AI helps students identify careers that match their biological neural capacities and academic track records. Talk to her in high-comfort Indian dialects.
              </p>
              <div className="flex items-center gap-1.5 text-neon-pink font-semibold">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>Microphone permission available in upper settings.</span>
              </div>
            </div>
          </div>
        ) : null}

        {/* RIGHT COLUMN: Step Content (Takes full width on Dashboard step 4) */}
        <div className={step === 4 ? "lg:col-span-12" : "lg:col-span-8 flex flex-col h-full"}>
          
          {globalError && (
            <div className="mb-4 bg-red-950/30 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-start gap-3 text-xs sm:text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 animate-pulse" />
              <span>{globalError}</span>
            </div>
          )}







          {showNextStepPrompt && step < 4 && (
            <div id="next_section_assistant_prompt" className="mb-4 bg-gradient-to-r from-neon-blue/15 to-neon-purple/15 border border-neon-blue/45 rounded-xl p-4 shadow-[0_0_15px_rgba(0,240,255,0.1)] flex flex-col sm:flex-row items-center justify-between gap-4 animate-[fade-in_0.3s_ease-out]">
              <div className="flex items-center gap-3 text-left">
                <div className="p-2.5 bg-neon-blue/10 border border-neon-blue/30 rounded-xl text-neon-blue animate-pulse shrink-0">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-neon-blue px-2 py-0.5 bg-neon-blue/10 rounded-full border border-neon-blue/20">
                    {profile.language === "hi" ? "सुपर35 सहायता निर्देश" : profile.language === "mr" ? "सुपर35 मार्गदर्शन" : "SUPER35 GUIDED PROMPT"}
                  </span>
                  <h4 className="text-xs font-bold text-white mt-1 leading-relaxed">
                    {step === 1 ? (
                      !showRegistrationForm ? (
                        profile.language === "hi" 
                          ? "स्वागत भाषण पूर्ण! अपनी छात्र पहचान और करियर आकांक्षाओं को कॉन्फ़िगर करने के लिए आगे बढ़ें।" 
                          : profile.language === "mr"
                            ? "स्वागत भाषण पूर्ण! आपली माहिती आणि करिअरची क्षेत्रे कॉन्फिगर करण्यासाठी पुढे चला."
                            : "Welcome speech completed! Let's configure your student profile and career interests."
                      ) : (
                        profile.language === "hi" 
                          ? "पंजीकरण विवरण पूर्ण! शैक्षणिक अंक पत्र दर्ज करने के लिए अगले चरण पर चलें।" 
                          : profile.language === "mr"
                            ? "नोंदणी पूर्ण झाली! शैक्षणिक गुणपत्रिका दाखल करण्यासाठी पुढील टप्प्यावर जा."
                            : "Identity configured! Let's advance to Section 2 to enter your academic marks."
                      )
                    ) : step === 2 ? (
                      profile.language === "hi" 
                        ? "अंक पत्र सफलतापूर्वक दर्ज! संज्ञानात्मक बुद्धिमत्ता परीक्षण शुरू करें।" 
                        : profile.language === "mr"
                          ? "गुण रेकॉर्ड केले! आता कॉग्निटिव्ह टेस्ट सुरू करा."
                          : "Marks submitted successfully! It's time to begin your Cognitive Aptitude profiling."
                    ) : (
                      profile.language === "hi" 
                        ? "संज्ञानात्मक विश्लेषण पूर्ण! अपना व्यापक बीवीपीवाई करियर रिपोर्ट जनरेट करें!" 
                        : profile.language === "mr"
                          ? "चाचणी पूर्ण! आता तुमचा बीवीपीवाई करिअर रिपोर्ट मिळवा."
                          : "Cognitive assessment complete! Let's finalize and process your deep counselor ledger."
                    )}
                  </h4>
                </div>
              </div>

              <button
                id="next_step_action_trigger"
                onClick={() => {
                  setShowNextStepPrompt(false);
                  if (step === 1) {
                    if (!showRegistrationForm) {
                      handleProceedToRegistration();
                    } else {
                      setStep(2);
                    }
                  } else if (step === 2) {
                    setStep(3);
                  } else if (step === 3) {
                    handleFinalCompilation();
                  }
                }}
                className="px-4 py-2.5 bg-neon-blue text-neutral-950 font-mono text-xs font-bold rounded-xl flex items-center gap-1.5 shrink-0 shadow-[0_0_15px_rgba(0,240,255,0.4)] hover:scale-[1.03] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>
                  {step === 1 ? (
                    !showRegistrationForm ? (
                      profile.language === "hi" ? "प्रोफ़ाइल भरें ➔" : profile.language === "mr" ? "माहिती भरा ➔" : "SETUP PROFILE ➔"
                    ) : (
                      profile.language === "hi" ? "अंक दर्ज करें ➔" : profile.language === "mr" ? "गुण टाका ➔" : "ENTER MARKS ➔"
                    )
                  ) : step === 2 ? (
                    profile.language === "hi" ? "चाचणी शुरू करें ➔" : profile.language === "mr" ? "चाचणी सुरू करा ➔" : "START TEST ➔"
                  ) : (
                    profile.language === "hi" ? "REPORT GENERATE करें ➔" : profile.language === "mr" ? "REPORT मिळवा ➔" : "GENERATE REPORT ➔"
                  )}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 1: Welcome or Registration Entry */}
          {step === 1 && (
            !showRegistrationForm ? (
              <div id="step_welcome_portal" className="glass-panel rounded-2xl p-6 border border-slate-800 flex-1 flex flex-col justify-between space-y-8 animate-[fade-in_0.3s_ease-out]">
                <div className="space-y-6">
                  {/* Header */}
                  <div className="border-b border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <span className="text-neon-pink text-[10px] font-mono tracking-widest uppercase font-bold py-0.5 px-2 bg-neon-pink/15 rounded-full border border-neon-pink/30 inline-block mb-1.5 font-mono">BVPY INITIATIVE</span>
                      <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                        <Compass className="w-5 h-5 text-neon-blue animate-pulse" />
                        Welcome to Super35 AI Career Guidance
                      </h2>
                      <p className="text-xs text-slate-400 mt-1 font-mono font-normal normal-case">Operating under the Bhartiya Vaigyanik Protsahan Yojana</p>
                    </div>
                    
                    {/* Status Indicator */}
                    <div className="flex items-center gap-2 text-[10px] font-mono shrink-0">
                      <span className="text-slate-500 uppercase">Live Guide Status:</span>
                      {avatarSpeaking ? (
                        <span className="bg-neon-blue/10 border border-neon-blue/40 text-neon-blue px-2.5 py-1 rounded inline-flex items-center gap-1.5 animate-pulse">
                          <span className="w-1.5 h-1.5 bg-neon-blue rounded-full"></span>
                          SUPER35 IS SPEAKING
                        </span>
                      ) : (
                        <span className="bg-slate-900 border border-slate-850 text-slate-400 px-2.5 py-1 rounded inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-slate-500 rounded-full"></span>
                          STANDBY READY
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Main Welcome Body card */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                    <div className="space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold font-mono uppercase tracking-tight text-slate-200">
                          Select Your Regional Discussion Dialect
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Before we initialize your personalized career matchmaking, please choose your preferred language. Super35 will model and speak using optimized local schemas.
                        </p>

                        {/* Language selections inside Welcome Screen */}
                        <div className="grid grid-cols-3 gap-2 py-1">
                          {(["en", "hi", "mr"] as const).map((lang) => {
                            const labels = { en: "English", hi: "हिंदी", mr: "मराठी" };
                            const subs = { en: "Global standard", hi: "उत्तर भारत", mr: "महाराष्ट्र" };
                            const isSelected = profile.language === lang;
                            return (
                              <button
                                id={`welcome_lang_${lang}`}
                                key={lang}
                                onClick={() => {
                                  handleApplyLanguage(lang);
                                }}
                                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                                  isSelected
                                    ? "bg-neon-blue/10 border-neon-blue/40 text-neon-blue font-bold shadow-[0_0_10px_rgba(0,240,255,0.1)] scale-[1.02]"
                                    : "bg-slate-950/70 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-200"
                                }`}
                              >
                                <span className="block text-xs font-mono">{labels[lang]}</span>
                                <span className="block text-[8px] text-slate-500 font-sans normal-case font-normal mt-0.5">{subs[lang]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Speech active visualization bubble */}
                      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-905/75 space-y-2 mt-auto">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono text-slate-500">MESSAGE FROM MENTOR:</span>
                          {avatarSpeaking && (
                            <div className="flex gap-0.5 items-end h-3">
                              <span className="w-0.5 bg-neon-blue h-1 animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                              <span className="w-0.5 bg-neon-blue h-3 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                              <span className="w-0.5 bg-neon-blue h-2 animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                              <span className="w-0.5 bg-neon-blue h-1.5 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 italic leading-relaxed">
                          "{profile.language === "hi" 
                            ? "नमस्ते! सुपर पैंतीस एआई करियर मार्गदर्शन प्रणाली में अफवाहों से दूर आपका स्वागत है। भारतीय वैज्ञानिक प्रोत्साहन योजना के तहत, मैं आपका मार्गदर्शन करूँगी। कृपया अपना पंजीकरण विवरण भरें।"
                            : profile.language === "mr"
                              ? "नमस्कार! सुपर पस्तीस एआय करिअर मार्गदर्शन प्रणालीमध्ये तुमचे स्वागत आहे। मी तुम्हाला योग्य दिशा दाखवण्यास मदत करेन।"
                              : "Welcome to the Super35 AI Career Guidance System. Operating under the Bhartiya Vaigyanik Protsahan Yojana, I am here to help you select your ideal scientific, technology, or academic future. Register to begin!"
                          }"
                        </p>
                      </div>
                    </div>

                    {/* Highlights block */}
                    <div className="space-y-4 bg-slate-950/60 p-5 rounded-2xl border border-slate-900 flex flex-col justify-center">
                      <span className="text-[10px] font-mono text-neon-purple uppercase tracking-widest block font-bold">Key Guidance Objectives</span>
                      <div className="space-y-3.5">
                        <div className="flex items-start gap-2.5">
                          <span className="text-base text-neon-blue mt-0.5 shrink-0">🔬</span>
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">Space & Aerospace Pathfinders</h4>
                            <p className="text-[10px] text-slate-400 leading-snug mt-0.5 font-sans">Explore Indian space academies, IISER research, and technical design roads.</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="text-base text-neon-purple mt-0.5 shrink-0">🤖</span>
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">AI & Deep Tech Specialization</h4>
                            <p className="text-[10px] text-slate-400 leading-snug mt-0.5 font-sans">Map cognitive strengths with robotics, computational physics, and cyber defense grids.</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="text-base text-neon-pink mt-0.5 shrink-0">🎓</span>
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">IIT JEE & Undergrad Mentorship</h4>
                            <p className="text-[10px] text-slate-400 leading-snug mt-0.5 font-sans">Compare regional boards, PCM/PCB stream entries, and strategic preparation checklists.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Call to action */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-900">
                  <p className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5 justify-center sm:justify-start">
                    <Sparkles className={`w-3.5 h-3.5 ${welcomeCompleted ? "text-neon-gold animate-bounce" : "text-slate-600"}`} />
                    <span>
                      {welcomeCompleted 
                        ? "Guidance speech completed! Ready to set up." 
                        : "Listen close or proceed anytime to configure profile."}
                    </span>
                  </p>

                  <button
                    id="proceed_to_registration"
                    onClick={handleProceedToRegistration}
                    className={`px-5 py-3 text-sm font-mono font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 select-none ${
                      welcomeCompleted
                        ? "bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink text-slate-950 animate-pulse font-black shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:scale-105 active:scale-95"
                        : "bg-teal-950/20 text-neon-blue border border-neon-blue/35 hover:bg-neon-blue/20 hover:text-white"
                    }`}
                  >
                    CONFIGURE STUDENT PROFILE & PATH
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div id="step_registration" className="glass-panel rounded-2xl p-6 border border-slate-800 flex-1 flex flex-col justify-between space-y-8 animate-[fade-in_0.3s_ease-out]">
                <div className="space-y-6">
                  
                  {/* Main Header */}
                  <div className="border-b border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-neon-blue" />
                        Configure Student Identity & Path
                      </h2>
                      <p className="text-xs text-slate-400 mt-1 font-sans">Setup personal intellectual markers to target matching aerospace, engineering & technology tracks.</p>
                    </div>
                    
                    {/* Realtime section completeness tracker */}
                    <div className="flex items-center gap-2 text-[10px] font-mono shrink-0">
                      <span className="text-slate-500 uppercase">Step Progress:</span>
                      <div className="flex gap-1">
                        <span className={`px-2 py-0.5 rounded ${profile.name.trim() && profile.school.trim() ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-400" : "bg-slate-950 border border-slate-850 text-slate-600"}`} title="Personal & School Identity">
                          01
                        </span>
                        <span className={`px-2 py-0.5 rounded ${profile.board.trim() ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-400" : "bg-slate-950 border border-slate-850 text-slate-600"}`} title="Academic Level & Board">
                          02
                        </span>
                        <span className={`px-2 py-0.5 rounded ${profile.interests.length > 0 ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-400" : "bg-slate-950 border border-slate-850 text-slate-600"}`} title="Specialization Vectors">
                          03
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Section [01]: Personal Demographics */}
                  <div className="space-y-4 border-l-2 border-slate-900 focus-within:border-neon-blue pl-4 transition-colors">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neon-blue/10 border border-neon-blue/20 text-neon-blue rounded font-bold font-mono">SEC 01</span>
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300">Personal Demographics & School Identity</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">Full Student Name</label>
                        <div className="flex gap-2">
                          <input 
                            id="input_student_name"
                            type="text" 
                            placeholder="e.g. Aarav Sharma"
                            value={profile.name}
                            onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))}
                            className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-neon-blue focus:outline-none transition-all focus:bg-slate-900/45"
                          />
                          <SpeechToTextButton 
                            onTranscript={(text) => setProfile(p => ({ ...p, name: text }))}
                            language={profile.language}
                            tooltipAlign="top"
                          />
                        </div>
                      </div>

                      {/* School */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">School Academy / Institution</label>
                        <div className="flex gap-2">
                          <input 
                            id="input_school"
                            type="text" 
                            placeholder="e.g. Modern School, New Delhi"
                            value={profile.school}
                            onChange={(e) => setProfile(p => ({ ...p, school: e.target.value }))}
                            className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-neon-blue focus:outline-none transition-all focus:bg-slate-900/45"
                          />
                          <SpeechToTextButton 
                            onTranscript={(text) => setProfile(p => ({ ...p, school: text }))}
                            language={profile.language}
                            tooltipAlign="top"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section [02]: Academic Benchmark Target */}
                  <div className="space-y-4 border-l-2 border-slate-900 focus-within:border-neon-purple pl-4 transition-colors">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neon-purple/10 border border-neon-purple/20 text-neon-purple rounded font-bold font-mono">SEC 02</span>
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-355">Target Stream & Affiliation Board</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Class Selection */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">Counseling Horizon Target</label>
                        <div className="flex bg-slate-950 border border-slate-850 rounded-xl p-1 gap-1">
                          <button
                            id="class_10_trigger"
                            onClick={() => setProfile(p => ({ ...p, classType: "10th" }))}
                            className={`flex-1 py-2 text-xs font-mono rounded-lg transition-all cursor-pointer ${
                              profile.classType === "10th" 
                                ? "bg-slate-900 text-neon-blue border border-neon-blue/20 font-bold" 
                                : "text-slate-500 hover:text-slate-400"
                            }`}
                          >
                            AFTER 10th (SSLC)
                          </button>
                          <button
                            id="class_12_trigger"
                            onClick={() => setProfile(p => ({ ...p, classType: "12th" }))}
                            className={`flex-1 py-2 text-xs font-mono rounded-lg transition-all cursor-pointer ${
                              profile.classType === "12th" 
                                ? "bg-slate-900 text-neon-blue border border-neon-blue/20 font-bold" 
                                : "text-slate-500 hover:text-slate-400"
                            }`}
                          >
                            AFTER 12th (HSC)
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-500 italic block mt-1 leading-relaxed">
                          {profile.classType === "10th" 
                            ? "Maps standard Class 10 subjects towards Junior stream guidance (PCM/PCB/Commerce/Arts)."
                            : "Maps Class 12 PCM/PCB subjects towards Undergraduate engineering & IIT J.E.E./NEET/IISER options."}
                        </span>
                      </div>

                      {/* Board */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">Academic Affiliation Board</label>
                        <div className="flex gap-2">
                          <input 
                            id="input_board"
                            type="text" 
                            placeholder="e.g. CBSE, ICSE, MSBSHSE"
                            value={profile.board}
                            onChange={(e) => setProfile(p => ({ ...p, board: e.target.value }))}
                            className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-neon-blue focus:outline-none transition-all focus:bg-slate-900/45"
                          />
                          <SpeechToTextButton 
                            onTranscript={(text) => setProfile(p => ({ ...p, board: text }))}
                            language={profile.language}
                            tooltipAlign="top"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section [03]: Specialization Vectors */}
                  <div className="space-y-4 border-l-2 border-slate-900 focus-within:border-neon-pink pl-4 transition-colors">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neon-pink/10 border border-neon-pink/20 text-neon-pink rounded font-bold font-mono">SEC 03</span>
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-350 font-mono">Intellectual Specialization Interests</h3>
                    </div>

                    <p className="text-xs text-slate-400">Select the cognitive fields that capture your deepest curiosity. We will align career trajectories with these areas.</p>
                    
                    <div className="flex flex-wrap gap-2 pt-1">
                      {[
                        "AI & Space Science Research", "Robotic Engineering & Drones", 
                        "Bio-informatics & Genetic Mapping", "Environmental Geophysics", 
                        "Computational Physics & Math", "Medical & Neuro-Tech", 
                        "Defense Cyber Operations", "Product Design & Architecture"
                      ].map((interest) => (
                        <button
                          key={interest}
                          id={`interest_${interest.replace(/\s+/g, '_')}`}
                          onClick={() => {
                            const isSel = profile.interests.includes(interest);
                            setProfile(p => ({
                              ...p,
                              interests: isSel 
                                ? p.interests.filter(i => i !== interest)
                                : [...p.interests, interest]
                            }));
                          }}
                          className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                            profile.interests.includes(interest)
                              ? "bg-neon-pink/10 border-neon-pink/50 text-neon-pink shadow-[0_0_10px_rgba(255,20,147,0.1)] font-semibold scale-[1.02]"
                              : "bg-slate-950 border-slate-850 text-slate-405 hover:border-slate-800 hover:text-slate-200"
                          }`}
                        >
                          {interest}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Progress Forward button */}
                <div className="flex justify-between items-center pt-5 border-t border-slate-900">
                  <button
                    id="prev_to_welcome"
                    onClick={() => {
                      setShowRegistrationForm(false);
                      setWelcomeCompleted(true);
                    }}
                    className="px-4 py-2 bg-slate-950 border border-slate-850 hover:border-slate-800 text-xs font-mono text-slate-350 hover:text-white rounded-lg transition-colors cursor-pointer"
                  >
                    ⬅ BACK TO WELCOME
                  </button>

                  <button
                    id="submit_registration_stage"
                    onClick={() => {
                      if (!profile.name.trim()) {
                        setGlobalError("Please input student name to build custom profile records.");
                        return;
                      }
                      setGlobalError(null);
                      setStep(2);
                    }}
                    className="px-5 py-3 bg-gradient-to-r from-neon-blue to-neon-purple text-neutral-950 text-sm font-mono font-bold rounded-xl shadow-neon-blue flex items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    NEXT: ACADEMIC SCANNING
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          )}

          {/* STEP 2: Academic entry & AI OCR scanner */}
          {step === 2 && (
            <div id="step_scorecards" className="glass-panel rounded-2xl p-6 border border-slate-800 flex-1 flex flex-col justify-between space-y-8 animate-[fade-in_0.3s_ease-out]">
              <div className="space-y-6">
                
                {/* Main Header */}
                <div className="border-b border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                      <FileCheck className="w-5 h-5 text-neon-pink" />
                      Academic Qualifications & Marks Entries
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">Configure your primary score metrics using the automated AI scanner or the manual subject ledger.</p>
                  </div>

                  {/* Section progress tracker */}
                  <div className="flex items-center gap-2 text-[10px] font-mono shrink-0">
                    <span className="text-slate-500 uppercase">Registered Subjects:</span>
                    <span className={`px-2 py-0.5 rounded-lg border font-bold ${profile.manualMarks.length > 0 ? "bg-neon-blue/10 border-neon-blue/30 text-neon-blue" : "bg-slate-950 border-slate-850 text-slate-600"}`}>
                      {profile.manualMarks.length} SUBJECTS
                    </span>
                  </div>
                </div>

                {/* Section [01]: Automated AI Marksheet Scanner */}
                <div className="space-y-4 border-l-2 border-slate-900 focus-within:border-neon-pink pl-4 transition-colors">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neon-pink/10 border border-neon-pink/20 text-neon-pink rounded font-bold">SEC 01</span>
                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300">Computer Vision Document Reader</h3>
                  </div>
                  
                  <div className="p-1 bg-gradient-to-b from-slate-900/40 to-slate-950 rounded-2xl border border-slate-850">
                    <MarksheetScanner 
                      selectedLanguage={profile.language}
                      onScanCompleted={handleScanFinalized}
                    />
                  </div>
                </div>

                {/* Section [02]: Ledger Reconciliation & Manual entries */}
                <div className="space-y-4 border-l-2 border-slate-900 focus-within:border-neon-blue pl-4 transition-colors pt-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neon-blue/10 border border-neon-blue/20 text-neon-blue rounded font-bold">SEC 02</span>
                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-350">Manual Subject Review Ledger</h3>
                  </div>

                  <p className="text-xs text-slate-400">Review results read by AI, or manually append additional academic results and marks vectors below.</p>
                  
                  {/* Ledger Form */}
                  <div className="flex flex-wrap gap-2 items-center bg-slate-950/80 p-3 rounded-xl border border-slate-900">
                    <div className="flex-1 min-w-[140px] flex gap-2">
                      <input 
                        id="input_manual_subject"
                        type="text" 
                        placeholder="Subject (e.g. Physics)"
                        value={tempSubject}
                        onChange={(e) => setTempSubject(e.target.value)}
                        className="bg-slate-900 text-xs text-white border border-slate-800 px-3 py-2.5 rounded-lg placeholder-slate-600 focus:outline-none flex-1"
                      />
                      <SpeechToTextButton 
                        onTranscript={(text) => setTempSubject(text)}
                        language={profile.language}
                        tooltipAlign="top"
                      />
                    </div>
                    <input 
                      id="input_manual_marks"
                      type="number" 
                      placeholder="Marks (e.g. 92)"
                      value={tempMarks}
                      onChange={(e) => setTempMarks(e.target.value)}
                      className="bg-slate-900 text-xs text-white border border-slate-800 px-3 py-2.5 rounded-lg placeholder-slate-600 focus:outline-none w-24"
                    />
                    <input 
                      id="input_manual_max"
                      type="number" 
                      placeholder="Max"
                      value={tempMax}
                      onChange={(e) => setTempMax(e.target.value)}
                      className="bg-slate-900 text-xs text-white border border-slate-800 px-3 py-2.5 rounded-lg placeholder-slate-600 focus:outline-none w-20"
                    />
                    <button 
                      id="add_manual_row"
                      onClick={addSubjectRow}
                      className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-mono rounded-lg transition-all text-neon-blue border border-slate-700 flex items-center gap-1 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add row
                    </button>
                  </div>

                  {/* Registered Subject Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                    {profile.manualMarks.map((m, idx) => {
                      const percentage = Math.round((m.marks / m.maxMarks) * 100);
                      const isHigh = percentage >= 85;
                      return (
                        <div key={idx} className="bg-slate-950/40 py-2.5 px-3.5 rounded-xl border border-slate-850 flex items-center justify-between hover:bg-slate-900/30 transition-all">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${isHigh ? "bg-neon-blue shadow-[0_0_6px_rgba(0,240,255,0.8)]" : "bg-neon-pink shadow-[0_0_6px_rgba(255,20,147,0.8)]"}`}></span>
                            <div>
                              <span className="text-xs font-medium text-slate-200 block">{m.subject}</span>
                              <span className="text-[9px] font-mono text-slate-550 uppercase">{isHigh ? "High Competence" : "Standard Class Rating"}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono font-bold text-white bg-slate-900 px-2 py-1 rounded border border-slate-850">{m.marks}/{m.maxMarks}</span>
                            <button 
                              id={`del_row_${idx}`}
                              onClick={() => removeSubjectRow(idx)}
                              className="text-slate-500 hover:text-red-400 font-mono text-[9px] uppercase cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {profile.manualMarks.length === 0 && (
                      <div className="col-span-1 sm:col-span-2 text-center py-6 border border-dashed border-slate-900 rounded-xl text-slate-600 text-xs font-mono">
                        No subject records compiled. Use the multimodal computer vision scanner, or type manually in Section 2 above to begin.
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Progress Panel buttons */}
              <div className="flex justify-between items-center pt-5 border-t border-slate-900 flex-wrap gap-4">
                <button 
                  id="prev_to_register"
                  onClick={() => setStep(1)} 
                  className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
                >
                  ◀ BACK: IDENTIFY
                </button>
                <button
                  id="submit_marks_stage"
                  onClick={() => {
                    if (profile.manualMarks.length === 0) {
                      setGlobalError("Please enroll academic marks records before proceeding.");
                      return;
                    }
                    setGlobalError(null);
                    setStep(3);
                  }}
                  className="px-5 py-3 bg-gradient-to-r from-neon-blue to-neon-purple text-neutral-950 text-sm font-mono font-bold rounded-xl shadow-neon-blue flex items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
                >
                  NEXT: COGNITIVE DISCUSSION
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Aptitude test & Live counselor Conversation dialogue */}
          {step === 3 && (
            <div id="step_aptitude_discuss" className="space-y-6 flex-1 flex flex-col justify-between">
              
              {aptitudeChoice === "pending" ? (
                /* Decision Diagnostic Gate */
                <div id="aptitude_test_gate" className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-6 animate-[fade-in_0.3s_ease-out] flex-1 flex flex-col justify-between">
                  <div className="space-y-6">
                    <div className="text-center space-y-2">
                      <div className="w-16 h-16 bg-neon-blue/10 border-2 border-neon-blue/30 rounded-full flex items-center justify-center mx-auto shadow-neon-blue mb-4">
                        <BrainCircuit className="w-8 h-8 text-neon-blue animate-pulse" />
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold font-mono text-white tracking-tight flex justify-center items-center gap-2">
                        {profile.language === "hi" 
                          ? "संज्ञानात्मक क्षमता मापन प्रणाली" 
                          : profile.language === "mr"
                            ? "बौद्धिक क्षमता मापन प्रणाली"
                            : "Cognitive Aptitude Diagnostic Grid"}
                        <span className="text-[9px] font-sans font-normal py-0.5 px-2 bg-neon-pink text-white rounded-full uppercase tracking-wider">BVPY v2.0</span>
                      </h3>
                      <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
                        {profile.language === "hi"
                          ? "भारतीय वैज्ञानिक प्रोत्साहन योजना आपके विश्लेषणात्मक, गणितीय और तार्किक कौशल को जानने के लिए एक लघु 5-प्रश्नों के ग्रिड का उपयोग करती है।"
                          : profile.language === "mr"
                            ? "भारतीय वैज्ञानिक प्रोत्साहन योजना अंतर्गत तुमची विश्लेषण क्षमता आणि गणितीय कौशल्य तपासण्यासाठी ५ सोप्या प्रश्नांची निवड केली आहे."
                            : "The Bhartiya Vaigyanik Protsahan Yojana framework maps key logical, quantitative, and spatial dimensions to formulate premium national recommendations."}
                      </p>
                    </div>

                    {/* Section [01]: Choosing diagnostic mode */}
                    <div className="border-t border-slate-900 pt-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neon-blue/10 border border-neon-blue/20 text-neon-blue rounded font-bold">SEC 01</span>
                        <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">Select Assessment Pathway</h4>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto pt-2">
                        <button
                          id="choice_conduct_now"
                          onClick={() => {
                            setAptitudeChoice("now");
                            triggerVocalResponse(
                              profile.language === "hi"
                                ? "उत्कृष्ट निर्णय! चलिए आपका संज्ञानात्मक परीक्षण शुरू करते हैं। प्रथम प्रश्न स्क्रीन पर है।"
                                : profile.language === "mr"
                                  ? "छान! चला चाचणीला सुरुवात करूया. पहिला प्रश्न स्क्रीनवर आहे."
                                  : "Excellent choice! Starting the BVPY Cognitive Assessment. First question is updated on your interface."
                            );
                          }}
                          className="bg-slate-950/80 hover:bg-slate-900 border-2 border-neon-blue/40 hover:border-neon-blue rounded-xl p-5 text-left transition-all hover:scale-[1.02] uppercase font-mono group cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.05)] hover:shadow-[0_0_20px_rgba(0,240,255,0.15)] bg-slate-950"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <span className="p-2 bg-neon-blue/10 rounded-lg text-neon-blue animate-pulse">
                              <Zap className="w-5 h-5" />
                            </span>
                            <span className="text-[10px] text-neon-blue py-0.5 px-2 bg-neon-blue/20 rounded-full font-sans tracking-normal font-bold">HIGH PREDICTION</span>
                          </div>
                          <h4 className="text-xs font-bold text-white mb-1 tracking-tight group-hover:text-neon-blue font-mono">
                            {profile.language === "hi" ? "⚡ अभी परीक्षा दें" : profile.language === "mr" ? "⚡ आता चाचणी द्या" : "⚡ Conduct Live Assessment"}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-sans normal-case font-normal leading-relaxed">
                            {profile.language === "hi"
                              ? "लघु 5-प्रश्नों की पहेली को हल करें ताकि सटीक और व्यक्तिगत विश्लेषण प्राप्त हो सके (समय: ~2 मिनट)."
                              : profile.language === "mr"
                                ? "५ साधे प्रश्न सोडवून तुमच्या आवडीनुसार अचूक आणि वैयक्तिक अहवाल तयार करा. फक्त २ मिनिटे लागतील."
                                : "Solve 5 quick adaptive speed puzzles to align logic mapping with high aerospace & science capabilities."}
                          </p>
                        </button>

                        <button
                          id="choice_conduct_later"
                          onClick={() => {
                            setAptitudeChoice("later");
                            // Prepopulate with a default/baseline score
                            setProfile(p => ({
                              ...p,
                              aptitudeScore: 70,
                              aptitudeSummary: "Aptitude profile initialized with standard Class peers model average."
                            }));
                            triggerVocalResponse(
                              profile.language === "hi"
                                ? "कोई बात नहीं! हमने सामान्य छात्र औसत एकीकृत कर लिया है। आप सीधे मुझसे करियर पर चर्चा कर सकते हैं।"
                                : profile.language === "mr"
                                  ? "काही हरकत नाही! आम्ही तुमचा सरासरी अहवाल घेतला आहे. तुम्ही आता आमच्याशी थेट संवाद करू शकता."
                                  : "Understood. A standard regional student average profile is integrated. Let's begin our scientific counseling discussion straight away!"
                            );
                          }}
                          className="bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 text-left transition-all hover:scale-[1.02] uppercase font-mono group cursor-pointer bg-slate-950"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <span className="p-2 bg-slate-900 rounded-lg text-slate-400 group-hover:text-amber-400">
                              <Hourglass className="w-5 h-5" />
                            </span>
                            <span className="text-[10px] text-slate-500 py-0.5 px-2 bg-slate-900 rounded-full font-sans tracking-normal">PEER AVERAGE</span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-300 mb-1 tracking-tight group-hover:text-white font-mono">
                            {profile.language === "hi" ? "🕒 बाद में तय करें" : profile.language === "mr" ? "🕒 नंतर द्या" : "🕒 Skip test / Talk first"}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-sans normal-case font-normal leading-relaxed">
                            {profile.language === "hi"
                              ? "एक संतुलित आधारभूत औसत के साथ आगे बढ़ें। आप चैट बॉक्स के ठीक ऊपर से कभी भी इस परीक्षा को फिर से शुरू कर सकते हैं।"
                              : profile.language === "mr"
                                ? "सरासरी गुण घेऊन पुढे जा आणि हवा तेव्हा डाव्या बाजूने चाचणी पुन्हा सुरू करण्याचा पूर्ण पर्याय मिळवा."
                                : "Advance straight to Counselor chatbot using national-level standard regional academic constants."}
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Back button */}
                  <div className="flex justify-start pt-4 border-t border-slate-900/60 font-mono">
                    <button 
                      id="back_to_marks"
                      onClick={() => setStep(2)} 
                      className="px-4 py-2 text-xs text-slate-400 hover:text-white transition-colors"
                    >
                      ◀ BACK: SUBJECT EXAMS
                    </button>
                  </div>
                </div>
              ) : (
                /* Interactive Conversation + Chosen Aptitude View */
                <>
                  {/* SECTION [01] — Cognitive Assessment Grid */}
                  <div className="space-y-4 border-l-2 border-slate-900 focus-within:border-neon-pink pl-4 transition-colors">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neon-pink/10 border border-neon-pink/20 text-neon-pink rounded font-bold">SEC 01</span>
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300">Cognitive Aptitude Assessment</h3>
                    </div>

                    {aptitudeChoice === "now" ? (
                      <AptitudeTest 
                        selectedLanguage={profile.language}
                        onCompleted={handleAptitudeCompleted}
                        onPostpone={() => {
                          setAptitudeChoice("later");
                          // Prepopulate with a default/baseline score if they haven't finished anyway
                          if (profile.aptitudeScore === undefined) {
                            setProfile(p => ({
                              ...p,
                              aptitudeScore: 70,
                              aptitudeSummary: "Aptitude profile initialized with standard Class peers model average."
                            }));
                          }
                          triggerVocalResponse(
                            profile.language === "hi"
                              ? "कोई बात नहीं, संज्ञानात्मक परीक्षण सुरक्षित रूप से स्थगित कर दिया गया है। चलिए आपकी शैक्षिक चर्चा जारी रखते हैं।"
                              : profile.language === "mr"
                                ? "चाचणी स्थगित केली आहे. आपण येथे थेट संवाद सुरू ठेवू शकता."
                                : "No problem, the quiz is preserved in postponed state. Let's continue our educational discussion!"
                          );
                        }}
                      />
                    ) : (
                      <div className="glass-panel rounded-2xl p-5 border border-slate-800 bg-slate-950/40 flex flex-col md:flex-row items-center justify-between gap-4 animate-[fade-in_0.3s_ease-out]">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
                            <Hourglass className="w-5 h-5 animate-pulse" />
                          </div>
                          <div>
                            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                              {profile.language === "hi" 
                                ? "🕒 एप्टीट्यूड टेस्ट स्थगित है" 
                                : profile.language === "mr"
                                  ? "🕒 बौद्धिक चाचणी स्थगित केली आहे"
                                  : "🕒 Cognitive Aptitude Postponed"}
                            </h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {profile.language === "hi"
                                ? "सटीक वैयक्तिक रिपोर्ट सिफारिशें पाने के लिए आप कभी भी २ मिनट का टेस्ट शुरू कर सकते हैं।"
                                : profile.language === "mr"
                                  ? "तुम्ही कधीही २ मिनिटांची चाचणी देऊन अचूक राष्ट्रीय शिफारसी मिळवू शकता."
                                  : "A default baseline peer average is active. Kickstart the 2-minute diagnostic for direct accuracy mapping."}
                            </p>
                          </div>
                        </div>
                        <button
                          id="resume_quiz_btn"
                          onClick={() => {
                            setAptitudeChoice("now");
                            triggerVocalResponse(
                              profile.language === "hi"
                                ? "अद्भुत निर्णय! चलिए आपका योग्यता परीक्षण शुरू करते हैं।"
                                : profile.language === "mr"
                                  ? "छान! चला चाचणीला सुरुवात करूया."
                                  : "Fabulous! Let's initialize the cognitive diagnostic puzzle set."
                            );
                          }}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg shadow-[0_0_15px_rgba(245,158,11,0.2)] transition-all cursor-pointer whitespace-nowrap text-xs font-mono font-bold cursor-pointer hover:scale-105 active:scale-95"
                        >
                          {profile.language === "hi" ? "⚡ अभी टेस्ट शुरू करें" : profile.language === "mr" ? "⚡ आता चाचणी द्या" : "⚡ Start Quiz Now"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Part B: Full Live holographic Counseling Chat */}
                  {/* SECTION [02] — Dialogue & Interaction */}
                  <div className="space-y-4 border-l-2 border-slate-900 focus-within:border-neon-blue pl-4 transition-colors pt-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neon-blue/10 border border-neon-blue/20 text-neon-blue rounded font-bold">SEC 02</span>
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-350">Holographic Direct Counselor Interaction</h3>
                    </div>

                    <div className="glass-panel rounded-2xl p-5 border border-slate-800 flex-1 flex flex-col justify-between space-y-4 bg-slate-950/60">
                      <div className="border-b border-slate-900 pb-2.5 flex justify-between items-center flex-wrap gap-2">
                        <div>
                          <h3 className="text-xs font-mono uppercase text-neon-blue font-bold tracking-widest flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 animate-bounce" />
                            LIVE TELE-COUNSELING DISCOURSE
                          </h3>
                          <span className="text-[10px] text-slate-400 font-mono uppercase mt-0.5 block">Direct prompt-synced holographic mentor Super35</span>
                        </div>
                        <span className="text-[9px] font-mono px-2 py-0.5 bg-neon-blue/10 border border-neon-blue/20 text-neon-blue rounded-full animate-pulse">AVATAR STREAMING</span>
                      </div>

                      {/* Prepopulated Student help prompt templates */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] text-slate-500 font-mono uppercase block tracking-wider font-semibold">Quick inquiries:</span>
                        <div className="flex flex-wrap gap-2">
                          {counselorPrompts
                            .filter((p) => p.lang === profile.language)
                            .map((pr, idx) => (
                              <button
                                key={idx}
                                id={`chat_preset_${idx}`}
                                disabled={chatWorking}
                                onClick={() => handleSendChatMessage(pr.text)}
                                className="text-[10px] font-mono px-2.5 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 hover:text-neon-blue rounded transition-all select-none cursor-pointer"
                              >
                                {pr.text}
                              </button>
                            ))}
                        </div>
                      </div>

                      {/* Chat feed history window */}
                      <div id="chat_messages_window" className="bg-slate-950 p-4 rounded-xl border border-slate-900/60 h-48 overflow-y-auto space-y-3 scroll-smooth">
                        {chatLog.map((chat) => (
                          <div 
                            key={chat.id} 
                            className={`flex flex-col max-w-[85%] ${
                              chat.sender === "student" ? "self-end ml-auto items-end" : "self-start mr-auto items-start"
                            }`}
                          >
                            <span className="text-[9px] font-mono text-slate-500 mb-1">
                              {chat.sender === "student" ? "YOU" : "SUPER35 AI COUNSELOR"} ({chat.timestamp})
                            </span>
                            <div className={`p-3 rounded-lg text-xs leading-relaxed ${
                              chat.sender === "student" 
                                ? "bg-neon-blue/10 border border-neon-blue/20 text-white rounded-br-none" 
                                : "bg-slate-900 border border-slate-850 text-slate-200 rounded-bl-none"
                            }`}>
                              {chat.text}
                            </div>
                            
                            {/* Subtitle translation text if multi-lingual */}
                            {chat.sender === "counselor" && chat.translation && (
                              <span className="text-[10px] text-slate-500 italic mt-1 font-sans block">{chat.translation}</span>
                            )}
                          </div>
                        ))}
                        {chatLog.length === 0 && (
                          <div className="h-full flex items-center justify-center font-mono text-slate-500 text-[11px] gap-1.5 uppercase select-none text-center">
                            Speak with Super35 Avatar. Type query or select a shortcut above.
                          </div>
                        )}
                        {chatWorking && (
                          <div className="text-[10px] font-mono text-neon-blue flex items-center gap-1.5 animate-pulse">
                            <RefreshCw className="w-3 h-3 animate-spin animate-infinite" />
                            Counselor is processing analysis...
                          </div>
                        )}
                      </div>

                      {/* Core chat input handle */}
                      <div className="flex gap-2.5 items-center">
                        <input 
                          id="chat_input_text"
                          type="text" 
                          placeholder={
                            profile.language === "hi" 
                              ? "करियर प्रश्न टाइप करें (जैसे- आईएएस कैसे बनें?)..." 
                              : profile.language === "mr"
                                ? "करिअर प्रश्न येथे टाईप करा..." 
                                : "Type career interest, exam, or career doubt here..."
                          }
                          value={userInputMessage}
                          onChange={(e) => setUserInputMessage(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleSendChatMessage()}
                          className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs sm:text-sm placeholder:text-slate-600 focus:outline-none focus:border-neon-blue text-white"
                        />
                        <SpeechToTextButton 
                          onTranscript={(text) => setUserInputMessage(text)}
                          language={profile.language}
                          size="md"
                          tooltipAlign="top"
                        />
                        <button 
                          id="submit_chat_msg"
                          onClick={() => handleSendChatMessage()}
                          disabled={chatWorking || !userInputMessage.trim()}
                          className="p-3 bg-neon-blue hover:bg-cyan-400 text-slate-950 rounded-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Progress Wizard control compile button */}
                  <div className="flex justify-between items-center pt-5 border-t border-slate-900 flex-wrap gap-4">
                    <button 
                      id="prev_to_scorecards"
                      onClick={() => setStep(2)} 
                      className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-white transition-colors animate-[fade-in_0.3s_ease-out]"
                    >
                      ◀ BACK: SUBJECT EXAMS
                    </button>
                    <button
                      id="trigger_master_compile"
                      onClick={handleFinalCompilation}
                      disabled={compileWorking}
                      className="px-5 py-3 bg-gradient-to-r from-neon-pink to-neon-purple text-white text-xs sm:text-sm font-mono font-bold rounded-xl shadow-neon-pink flex items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-transform select-none cursor-pointer"
                    >
                      {compileWorking ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          COMPILING DEEP RESEARCH REPORT...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 animate-bounce" />
                          COMPILE FINAL CAREER BLUEPRINT
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}

            </div>
          )}

        </div>
      </main>

      {/* DASHBOARD RENDER STEP 4: Full Dashboard screen rendering */}
      {step === 4 && report && (
        <div id="master_report_viewer" className="max-w-7xl w-full mx-auto p-4 sm:p-6 mt-4 relative z-10 animate-[fade-in_0.5s_ease-out]">
          <Dashboard 
            profile={profile}
            report={report}
            selectedLanguage={profile.language}
            onShareWhatsApp={handleWhatsAppTrigger}
          />

          <div className="mt-8 pt-4 border-t border-slate-900 flex justify-between flex-wrap gap-4 no-print text-center">
            <button 
              id="restart_counseling_booth"
              onClick={() => {
                setStep(1);
                setReport(null);
                setChatLog([]);
                setDemoLoaded(false);
                setAptitudeChoice("pending");
              }}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-mono text-xs rounded-xl hover:text-neon-blue transition-all"
            >
              ◀ Restart Counseling Booth
            </button>
            <p className="text-[10px] font-mono text-slate-600 mt-2">
              Super35 AI guidance system compiles telemetry analysis based on the ISRO, IISc, IISER national recruitment methodologies.
            </p>
          </div>
        </div>
      )}

      {/* Futuristic Branding Educational Footer */}
      <footer className="z-10 relative bg-slate-950 border-t border-slate-900 py-6 mt-12 text-center text-[10px] text-slate-500 font-mono no-print">
        <p className="tracking-widest uppercase">SUPER35 ARCHITECTURE // BHARTIYA VAIGYANIK PROTSAHAN YOJANA </p>
        <p className="mt-1 text-slate-600 font-sans">Developed in alignment with space science & defense technology excellence frameworks. © 2026. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
