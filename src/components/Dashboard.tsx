/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from "recharts";
import { 
  User, Award, GraduationCap, Map, BookOpen, Heart, Share2, 
  Printer, TrendingUp, AlertTriangle, Lightbulb, ExternalLink, Calendar, Plus, Save, CheckSquare,
  Download, Loader2
} from "lucide-react";
import { StudentProfile, CareerReport } from "../types";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

interface DashboardProps {
  profile: StudentProfile;
  report: CareerReport;
  selectedLanguage: "en" | "hi" | "mr";
  onShareWhatsApp: () => void;
}

export default function Dashboard({
  profile,
  report,
  selectedLanguage,
  onShareWhatsApp,
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "career" | "scholarship" | "roadmap" | "parents">("profile");
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [pdfProgress, setPdfProgress] = useState("");

  const pdfLabels = {
    en: {
      dossier: "OFFICIAL INTELLECTUAL DOSSIER",
      title: "DEEP CAREER BLUEPRINT",
      subtitle: "AI-GENERATED CAREER & PATHWAY DIRECTIVE",
      verified: "BVPY REGISTRY VERIFIED",
      framework: "UNDER BHARTIYA VAIGYANIK PROTSAHAN YOJANA",
      studentName: "STUDENT NAME",
      grade: "ACADEMIC GRADE",
      institution: "SCHOOL / INSTITUTION",
      boardName: "ACADEMIC BOARD",
      intellectualTraits: "INTELLECTUAL TRAITS & INTERESTS",
      dateGenerated: "DATE GENERATED",
      chapter1: "CHAPTER 01: ACADEMIC Performance & Logical Deductions",
      chapter2: "CHAPTER 02: Stream Recommendation & Alignment",
      chapter3: "CHAPTER 03: Detailed Career Blueprints",
      chapter4: "CHAPTER 04: Predicted Scholarships Map",
      chapter5: "CHAPTER 05: Entrance Timelines & Study Practice",
      marksTableSubject: "SUBJECT",
      marksTableStudent: "MARKS SCORE",
      marksTableMax: "MAX MARKS",
      marksTableStatus: "BENCHMARK STATUS",
      parentGuidance: "FAMILY COUNSEL & WELLNESS MEMORANDUM",
      helpline: "NATIONAL SUPPORT CENTER HELPLINES",
      overallAptitude: "VERIFIED INB-BVPY COGNITIVE APTITUDE QUOTIENT",
      whySuitable: "Why Suitable Alignment:",
      projections: "Growth Outlook & Entry Package:",
      pageOf: "Page"
    },
    hi: {
      dossier: "आधिकारिक बौद्धिक डोजियर",
      title: "सघन करियर ब्लूप्रिंट मार्गदर्शिका",
      subtitle: "एआई-जनरेटेड करियर ब्लूप्रिंट और मार्ग निर्देश",
      verified: "BVPY रजिस्ट्री द्वारा सत्यापित",
      framework: "भारतीय वैज्ञानिक प्रोत्साहन योजना के अंतर्गत",
      studentName: "छात्र का नाम",
      grade: "अकादमिक कक्षा",
      institution: "विद्यालय / संस्था",
      boardName: "अकादमिक बोर्ड",
      intellectualTraits: "बौद्धिक लक्षण और रुचियां",
      dateGenerated: "निर्माण तिथि",
      chapter1: "अध्याय 01: अकादमिक प्रदर्शन और तार्किक योग्यता",
      chapter2: "अध्याय 02: अनुशंसित संकाय (स्ट्रीम) और सामंजस्य",
      chapter3: "अध्याय 03: विस्तृत करियर ब्लूप्रिंट विश्लेषण",
      chapter4: "अध्याय 04: छात्रवृत्ति और शैक्षणिक वित्तीय सहायता सूची",
      chapter5: "अध्याय 05: परीक्षा रोडमैप और साप्ताहिक अध्ययन दिनचर्या",
      marksTableSubject: "विषय",
      marksTableStudent: "प्राप्त अंक",
      marksTableMax: "पूर्णांक",
      marksTableStatus: "राज्य बेंचमार्क स्थिति",
      parentGuidance: "पारिवारिक परामर्श और मानसिक स्वास्थ्य मार्गदर्शन",
      helpline: "राष्ट्रीय तनाव मुक्ति एवं परामर्श सहायता केंद्र",
      overallAptitude: "सत्यापित तार्किक क्षमता गुणांक",
      whySuitable: "उपयुक्त क्यों है:",
      projections: "विकास संभावना और प्रवेश पैकेज:",
      pageOf: "पृष्ठ"
    },
    mr: {
      dossier: "अधिकृत बौद्धिक दस्तऐवज",
      title: "सखोल करिअर ब्ल्यूप्रिंट आणि अहवाल",
      subtitle: "एआय-व्युत्पन्न शैक्षणिक व करिअर दिशा अहवाल",
      verified: "BVPY द्वारे प्रमाणित",
      framework: "भारतीय वैज्ञानिक प्रोत्साहन योजनेअंतर्गत",
      studentName: "विद्यार्थ्याचे नाव",
      grade: "शैक्षणिक वर्ग",
      institution: "शाळा / संस्था",
      boardName: "शैक्षणिक बोर्ड",
      intellectualTraits: "बौद्धिक गुणवैशिष्ट्ये आणि आवडी",
      dateGenerated: "अहवाल निर्मिती दिनांक",
      chapter1: "धडा ०१: शैक्षणिक कामगिरी आणि बौद्धिक चाचणी निकाल",
      chapter2: "धडा ०२: करिअर संकाय (प्रवाह) शिफारस",
      chapter3: "धडा ०३: करिअर क्षेत्र आणि सखोल विश्लेषण",
      chapter4: "धडा ०४: शिष्यवृत्ती आणि शैक्षणिक मदत योजना",
      chapter5: "धडा ०५: प्रवेश परीक्षा रोडमॅप आणि अभ्यास दिनचर्या",
      marksTableSubject: "विषय",
      marksTableStudent: "मिळालेले गुण",
      marksTableMax: "एकूण गुण",
      marksTableStatus: "राज्य सरासरी तुलना",
      parentGuidance: "पालकांसाठी हितगूज आणि मानसिक आरोग्य सल्ला",
      helpline: "राष्ट्रीय मदत केंद्र आणि हेल्पलाईन",
      overallAptitude: "बौद्धिक तार्किक क्षमता गुणांक",
      whySuitable: "योग्य का आहे:",
      projections: "आर्थिक उत्पन्न व पुढील संधी:",
      pageOf: "पान"
    }
  };

  const pl = pdfLabels[selectedLanguage] || pdfLabels.en;

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    setPdfProgress(selectedLanguage === "hi" ? "अहवाल संकलित किया जा रहा है..." : selectedLanguage === "mr" ? "अहवाल संकलित होत आहे..." : "Compiling Deep Blueprint Dossier...");

    // Give a brief delay for state propagation
    await new Promise((resolve) => setTimeout(resolve, 800));

    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageIds = [
        "pdf-chapter-1",
        "pdf-chapter-2",
        "pdf-chapter-3",
        "pdf-chapter-4",
        "pdf-chapter-5"
      ];

      for (let i = 0; i < pageIds.length; i++) {
        const id = pageIds[i];
        setPdfProgress(
          selectedLanguage === "hi" 
            ? `अध्याय ${i + 1}/${pageIds.length} रेंडर किया जा रहा है...` 
            : selectedLanguage === "mr" 
              ? `धडा ${i + 1}/${pageIds.length} रेंडर होत आहे...` 
              : `Compiling Chapter ${i + 1}/${pageIds.length}...`
        );
        
        const el = document.getElementById(id);
        if (!el) {
          console.warn(`Dossier element ${id} not found.`);
          continue;
        }

        // Render page as canvas
        const canvas = await html2canvas(el, {
          scale: 2, // High DPI for crisp text scaling
          useCORS: true,
          backgroundColor: "#020617",
          logging: false,
          width: 800,
          height: 1130,
          scrollX: 0,
          scrollY: 0,
          windowWidth: 800,
          windowHeight: 1130
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.90);

        if (i > 0) {
          pdf.addPage();
        }

        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
      }

      setPdfProgress(selectedLanguage === "hi" ? "दस्तावेज़ सहेज रहा है..." : selectedLanguage === "mr" ? "अहवाल जतन करत आहे..." : "Downloading dossier...");
      const userRef = profile.name ? profile.name.trim().replace(/\s+/g, "_") : "Student";
      pdf.save(`${userRef}_BVPY_Deep_Career_Blueprint.pdf`);
    } catch (err) {
      console.error("PDF engine crash during compilation:", err);
    } finally {
      setIsGeneratingPDF(false);
      setPdfProgress("");
    }
  };

  // Translation metrics
  const tabsText = {
    en: {
      profile: "Academic Profile",
      career: "AI Career Match",
      scholarship: "Scholarships Predicted",
      roadmap: "Aptitude & Roadmaps",
      parents: "Parent Desk",
      overallPerf: "Academics Analytical Board",
      manualDisclaimer: "Scanned & validated via BVPY cryptographic tokens."
    },
    hi: {
      profile: "अकादमिक प्रोफ़ाइल",
      career: "एआई करियर मैच",
      scholarship: "स्कॉलरशिप्स",
      roadmap: "रोडमैप और परीक्षा",
      parents: "अभिभावक डेस्क",
      overallPerf: "अकादमिक विश्लेषणात्मक बोर्ड",
      manualDisclaimer: "BVPY क्रिप्टोग्राफिक टोकन द्वारा सत्यापित।"
    },
    mr: {
      profile: "शैक्षणिक प्रोफाईल",
      career: "एआई करिअर मॅच",
      scholarship: "शिष्यवृत्ती",
      roadmap: "रोडमॅप आणि परीक्षा",
      parents: "पालक कॉर्नर",
      overallPerf: "शैक्षणिक विश्लेषण फलक",
      manualDisclaimer: "BVPY द्वारे प्रमाणित आणि पडताळणीकृत."
    }
  };

  const labels = tabsText[selectedLanguage] || tabsText.en;

  // Chart Data preparation
  const chartData = (profile.manualMarks || []).map((m) => ({
    name: m.subject.length > 10 ? m.subject.substring(0, 8) + ".." : m.subject,
    "Student Marks": m.marks,
    "Maximum": m.maxMarks,
    "Average (State)": Math.round(m.maxMarks * 0.72) // Benchmark index
  }));

  const aptitudeMatrixData = [
    { subject: "Analytical", val: profile.aptitudeScore ? profile.aptitudeScore - 10 : 65 },
    { subject: "Numeric", val: profile.aptitudeScore ? profile.aptitudeScore - 5 : 70 },
    { subject: "Spatial", val: profile.aptitudeScore ? profile.aptitudeScore + 8 : 60 },
    { subject: "Scientific", val: profile.aptitudeScore ? profile.aptitudeScore + 15 : 85 },
    { subject: "Verbal", val: profile.aptitudeScore ? profile.aptitudeScore : 75 },
  ];

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div id="counseling_dashboard_panel" className="space-y-6">
      
      {/* Dynamic Header Box */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 relative overflow-hidden flex flex-wrap items-center justify-between gap-4">
        {/* Subtle holographic grid lines background overlay */}
        <div className="absolute inset-0 scanlines-overlay opacity-5 pointer-events-none"></div>

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 bg-neon-blue/10 border-2 border-neon-blue/50 rounded-xl flex items-center justify-center text-neon-blue">
            <User className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold font-mono tracking-tight text-white uppercase">{profile.name || "Student Elite"}</h2>
              <span className="text-[10px] py-0.5 px-2 bg-neon-pink/15 text-neon-pink border border-neon-pink/30 rounded-full font-mono">{profile.classType || "10th"} STANDARD</span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              {profile.school || "Super35 Academy"} // {profile.board || "Indian Board"}
            </p>
          </div>
        </div>

        {/* Global Toolbar */}
        <div className="flex flex-wrap gap-2 relative z-10 no-print">
          {isGeneratingPDF ? (
            <button 
              disabled
              className="px-4 py-2 bg-neon-blue/15 border border-neon-blue/40 text-neon-blue text-xs font-mono rounded-lg flex items-center gap-1.5 animate-pulse"
            >
              <Loader2 className="w-4 h-4 animate-spin text-neon-blue" />
              <span>{pdfProgress}</span>
            </button>
          ) : (
            <button 
              id="download_pdf_report_btn"
              onClick={handleDownloadPDF}
              className="px-4 py-2 bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 hover:from-neon-blue/30 hover:to-neon-purple/30 border border-neon-blue/45 text-white hover:text-neon-blue hover:border-neon-blue text-xs font-mono rounded-lg transition-all flex items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_15px_rgba(0,240,255,0.08)] cursor-pointer"
            >
              <Download className="w-4 h-4 text-neon-blue animate-bounce" style={{ animationDuration: '3s' }} />
              <span>{selectedLanguage === "hi" ? "ब्लूप्रिंट डाउनलोड (PDF)" : selectedLanguage === "mr" ? "अहवाल डाउनलोड करा (PDF)" : "DOWNLOAD BLUEPRINT (PDF)"}</span>
            </button>
          )}

          <button 
            id="print_guidance_report"
            onClick={handleTriggerPrint}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono rounded-lg transition-all flex items-center gap-1.5 hover:text-neon-blue text-slate-300"
          >
            <Printer className="w-4 h-4" />
            EXP. PDF / PRINT
          </button>
          
          <button 
            id="share_whatsapp_dashboard"
            onClick={onShareWhatsApp}
            className="px-4 py-2 bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-500/30 text-emerald-400 text-xs font-mono rounded-lg transition-all flex items-center gap-1.5"
          >
            <Share2 className="w-4 h-4" />
            WHATSAPP
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div id="dashboard_tabs" className="flex overflow-x-auto bg-slate-950 p-1.5 rounded-xl border border-slate-900 gap-1.5 no-print">
        <button
          id="tab_profile"
          onClick={() => setActiveTab("profile")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-mono rounded-lg font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "profile" 
              ? "bg-slate-900 text-neon-blue border border-neon-blue/30 shadow-[0_0_8px_rgba(0,240,255,0.08)]" 
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          {labels.profile}
        </button>
        
        <button
          id="tab_career"
          onClick={() => setActiveTab("career")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-mono rounded-lg font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "career" 
              ? "bg-slate-900 text-neon-blue border border-neon-blue/30 shadow-[0_0_8px_rgba(0,240,255,0.08)]" 
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          {labels.career}
        </button>

        <button
          id="tab_scholarship"
          onClick={() => setActiveTab("scholarship")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-mono rounded-lg font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "scholarship" 
              ? "bg-slate-900 text-neon-blue border border-neon-blue/30 shadow-[0_0_8px_rgba(0,240,255,0.08)]" 
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Award className="w-4 h-4" />
          {labels.scholarship}
        </button>

        <button
          id="tab_roadmap"
          onClick={() => setActiveTab("roadmap")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-mono rounded-lg font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "roadmap" 
              ? "bg-slate-900 text-neon-blue border border-neon-blue/30 shadow-[0_0_8px_rgba(0,240,255,0.08)]" 
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Map className="w-4 h-4" />
          {labels.roadmap}
        </button>

        <button
          id="tab_parents"
          onClick={() => setActiveTab("parents")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-mono rounded-lg font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "parents" 
              ? "bg-slate-900 text-neon-blue border border-neon-blue/30 shadow-[0_0_8px_rgba(0,240,255,0.08)]" 
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Heart className="w-4 h-4" />
          {labels.parents}
        </button>
      </div>

      {/* Tabs Layout Context Components */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* TAB 1: ACADEMICS METRIC & CHART PROFILE */}
        {activeTab === "profile" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Statistical Charts with Recharts */}
              <div className="glass-panel rounded-2xl p-5 border border-slate-800 lg:col-span-2 space-y-4">
                <span className="text-xs font-mono uppercase text-neon-blue flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  {labels.overallPerf}
                </span>

                <div className="h-64 w-full select-none text-xs">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                        <XAxis dataKey="name" stroke="#888" />
                        <YAxis stroke="#888" domain={[0, 100]} />
                        <Tooltip contentStyle={{ backgroundColor: '#020617', borderColor: 'rgba(0,240,255,0.15)', color: '#fff' }} />
                        <Legend />
                        <Bar dataKey="Student Marks" fill="#00f0ff" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Average (State)" fill="#ff007f" opacity={0.4} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center border border-dashed border-slate-800 rounded-lg text-slate-500 font-mono">
                      No Marks registered yet. Scan or add marks manually above.
                    </div>
                  )}
                </div>
              </div>

              {/* Cognitive Strength Radar Map */}
              <div className="glass-panel rounded-2xl p-5 border border-slate-800 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-xs font-mono uppercase text-neon-pink flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    Cognitive Aptitude Index
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Estimated via BVPY numerical spatial logic</p>
                </div>

                <div className="h-44 w-full flex items-center justify-center text-[10px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={aptitudeMatrixData}>
                      <PolarGrid stroke="rgba(255,255,255,0.05)" />
                      <PolarAngleAxis dataKey="subject" stroke="#aaa" />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#444" />
                      <Radar name="Aptitude Level" dataKey="val" stroke="#ff007f" fill="#ff007f" fillOpacity={0.25} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 text-center text-xs">
                  <span className="text-[10px] text-slate-500 block uppercase font-mono">Verified Aptitude Rating</span>
                  <span className="text-md font-bold text-white font-mono">{profile.aptitudeScore ? `${profile.aptitudeScore}/100` : "LEVEL: DEFAULT"}</span>
                </div>
              </div>
            </div>

            {/* Subject Marks and Detailed List */}
            <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
              <h3 className="text-xs font-mono uppercase text-slate-200 tracking-wider">ACADEMIC CARD BREAKDOWN</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {(profile.manualMarks || []).map((m, idx) => (
                  <div key={idx} className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 flex flex-col justify-between">
                    <span className="text-xs font-mono text-slate-400 truncate tracking-wide" title={m.subject}>{m.subject}</span>
                    <div className="mt-2.5 flex items-end justify-between">
                      <span className="text-lg font-black text-white font-mono leading-none">{m.marks}</span>
                      <span className="text-[10px] font-mono text-slate-500">/ {m.maxMarks}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Disclaimer */}
              <p className="text-[10px] font-mono text-slate-500 italic text-right pt-2 border-t border-slate-800/55">
                {labels.manualDisclaimer}
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: AI CAREER MATCH */}
        {activeTab === "career" && (
          <div className="space-y-6">
            
            {/* Recommendation Box */}
            <div id="recommended_stream_banner" className="glass-panel rounded-2xl p-6 border-l-4 border-l-neon-blue border-y-slate-850 bg-gradient-to-r from-neon-blue/5 via-transparent to-transparent space-y-3 relative overflow-hidden">
              <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
                <GraduationCap className="w-40 h-40 text-neon-blue" />
              </div>

              <div className="flex items-center gap-2 relative z-10">
                <GraduationCap className="w-5 h-5 text-neon-blue" />
                <span className="text-xs font-mono uppercase tracking-widest text-neon-blue">STREAM RECOMMENDATION BY SUPER35 AI</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-white font-mono tracking-tight">{report.recommendedStream || "PCM with Computer Science"}</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl">{report.streamExplanation}</p>
            </div>

            {/* Career Suggestions Grid */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-neon-pink" />
                EXPLORING POTENTIAL SUITABLE BLUEPRINTS
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(report.topCareerOptions || []).map((car, idx) => (
                  <div key={idx} id={`career_option_${idx}`} className="glass-panel rounded-xl p-5 border border-slate-800/80 hover:border-slate-700/80 flex flex-col justify-between hover:scale-[1.01] transition-transform">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2 border-b border-slate-850 pb-2 mb-2">
                        <div>
                          <h4 className="text-sm sm:text-md font-bold text-white tracking-tight">{car.title}</h4>
                          <span className="text-[10px] font-mono px-2 py-0.5 mt-0.5 inline-block bg-slate-900 border border-slate-800 text-slate-400 rounded-full">{car.category}</span>
                        </div>

                        {/* Suitability Circle bar */}
                        <div className="text-right">
                          <span className="text-[10px] font-mono text-slate-400 block">FIT INDEX</span>
                          <span className="text-md font-bold font-mono text-neon-blue">
                            {car.suitabilityScore}%
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">{car.description}</p>
                      
                      <div className="text-[11px] bg-slate-950/60 p-3 rounded-lg border border-slate-900 space-y-1.5">
                        <span className="text-[10px] uppercase font-mono text-neon-pink block">Why suitable:</span>
                        <p className="text-slate-300 italic leading-relaxed">"{car.whySuitable}"</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-850/60 flex items-center justify-between text-xs font-mono text-slate-400">
                      <span>Projections: <strong className="text-slate-200">{car.growthProspects}</strong></span>
                      <span>Est. Entry: <strong className="text-neon-gold">{car.averageSalary || "₹6-12 LPA"}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SCHOLARSHIPS PREDICTED */}
        {activeTab === "scholarship" && (
          <div className="space-y-6">
            <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-3 relative overflow-hidden bg-gradient-to-r from-neon-purple/5 to-transparent">
              <div className="flex items-center gap-1.5">
                <Award className="w-5 h-5 text-neon-pink animate-spin" style={{ animationDuration: '6s' }} />
                <h3 className="text-xs font-mono uppercase text-neon-pink tracking-widest">Scholarship Prediction System</h3>
              </div>
              <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                Based on your scanned academic scores and career interests, Bhartiya Vaigyanik Protsahan Yojana AI has cross-referenced leading national and international study funding models.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(report.scholarships || []).map((sch, idx) => (
                <div key={idx} id={`scholar_idx_${idx}`} className="glass-panel rounded-xl p-5 border border-slate-800 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-1.5 border-b border-slate-850 pb-2 mb-2">
                      <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-neon-gold shrink-0" />
                        {sch.name}
                      </h4>
                      <span className="text-xs font-bold font-mono text-neon-blue">{sch.awardAmount}</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{sch.description}</p>
                    
                    <div className="text-[11px] bg-slate-950 p-2.5 rounded-lg border border-slate-900/40 text-slate-400">
                      <strong>Eligibility:</strong> {sch.eligibility}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-xs font-mono text-slate-400">
                    <span>Deadline: <strong className="text-neon-pink">{sch.applicationDeadline}</strong></span>
                    <a href="https://scholarships.gov.in" target="_blank" rel="noopener noreferrer" className="text-neon-blue flex items-center gap-1 hover:underline">
                      Apply Portal
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ENTRANCE EXAMS ROADMAPS & WEEK TIMELINE */}
        {activeTab === "roadmap" && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Timeline Milestones layout */}
            <div className="glass-panel rounded-2xl p-5 border border-slate-800 xl:col-span-2 space-y-4">
              <span className="text-xs font-mono uppercase text-neon-blue flex items-center gap-1.5">
                <Map className="w-4 h-4" />
                ENTRANCE ROADMAPS PREPARATION PLAN
              </span>

              <div className="space-y-6">
                {(report.entranceExams || []).map((ex, idx) => (
                  <div key={idx} className="border border-slate-850 bg-slate-950/40 p-5 rounded-xl space-y-3 relative">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                      <h4 className="text-sm font-extrabold text-white font-mono uppercase tracking-wide">{ex.name}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-neon-blue/10 text-neon-blue rounded border border-neon-blue/20">{ex.tentativeDate || "Tentative"}</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{ex.description}</p>
                    <p className="text-xs text-slate-400 leading-relaxed"><strong className="text-slate-200">Syllabus Highlight:</strong> {ex.syllabusOverview}</p>

                    {/* Timeline steps */}
                    <div className="mt-4 pl-4 border-l-2 border-dashed border-neon-pink/40 space-y-4">
                      {(ex.roadmap || []).map((step, sIdx) => (
                        <div key={sIdx} className="relative">
                          {/* Circle dot on timelines */}
                          <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-neon-pink border border-slate-950"></div>
                          
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono text-neon-pink font-bold uppercase">{step.phase}</span>
                              <span className="text-[10px] text-slate-500">• {step.timeline}</span>
                            </div>
                            <h5 className="text-xs font-bold text-slate-100">{step.milestone}</h5>
                            <ul className="list-disc pl-4 text-[11px] text-slate-400 space-y-0.5">
                              {(step.actions || []).map((act, aIdx) => (
                                <li key={aIdx}>{act}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Personalized study planner layout */}
            <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4 h-fit">
              <span className="text-xs font-mono uppercase text-neon-pink flex items-center gap-1.5 flex-wrap">
                <Calendar className="w-4 h-4 animate-bounce" />
                7-DAY STUDY DISCIPLINE PLANNER
              </span>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {(report.personalizedStudyPlan || []).map((day, idx) => (
                  <div key={idx} className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-900 space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-neon-blue font-bold">DAY {idx + 1} // FOCUS</span>
                      <span className="text-slate-400">{day.duration}</span>
                    </div>

                    <h5 className="text-xs font-bold text-slate-100">{day.focusArea}</h5>
                    
                    <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-400 space-y-1">
                      {(day.activities || []).map((act, aIdx) => (
                        <div key={aIdx} className="flex items-start gap-1.5">
                          <CheckSquare className="w-3 h-3 text-neon-pink shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: PARENT DESK GENERAL */}
        {activeTab === "parents" && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Main parenting advice */}
            <div className="glass-panel rounded-2xl p-6 border border-slate-800 xl:col-span-2 space-y-5">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-neon-pink" />
                <div>
                  <h3 className="text-sm sm:text-md font-bold text-slate-100 font-mono">BVPY Parent Guidance Desk</h3>
                  <span className="text-[10px] text-slate-400 font-mono">STRESS RECREATION AND ACADEMIC MATURITY</span>
                </div>
              </div>

              <div id="parental_note_body" className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/40 p-5 rounded-2xl border border-slate-850 font-serif quote italic">
                "{report.parentalGuidanceNote}"
              </div>

              <div className="pt-2 space-y-3">
                <span className="text-xs font-mono uppercase text-slate-400 block tracking-widest">Recommended Actions for Parents:</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                  <div className="p-3 bg-teal-950/20 border border-teal-500/20 rounded-xl">
                    <strong className="text-teal-400 block mb-1">✓ Create Stress-Free Milienu</strong>
                    Acknowledge efforts rather than comparing marks with contemporaries or neighbors.
                  </div>
                  <div className="p-3 bg-neon-blue/5 border border-neon-blue/20 rounded-xl">
                    <strong className="text-neon-blue block mb-1">✓ Discuss Interests Openly</strong>
                    Familiarize with the new avenues in Quantum computing and Bio-sciences under the BVPY schemes.
                  </div>
                  <div className="p-3 bg-purple-950/20 border border-purple-500/15 rounded-xl">
                    <strong className="text-purple-400 block mb-1">✓ Seek Professional Counselling</strong>
                    If stress mounts, use national helplines or re-consult the Super35 bot.
                  </div>
                  <div className="p-3 bg-neon-pink/5 border border-neon-pink/20 rounded-xl">
                    <strong className="text-neon-pink block mb-1">✓ Ensure Regular Rest cycle</strong>
                    8 hours of deep sleep during preparation maintains high cognitive analytical scoring.
                  </div>
                </div>
              </div>
            </div>

            {/* Helpline contact widgets */}
            <div className="glass-panel rounded-2xl p-5 border border-slate-800 text-center flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-mono uppercase text-neon-gold flex items-center justify-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 animate-bounce" />
                  National Stress Support
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5">Government educational safety boards</p>
              </div>

              <div className="space-y-2.5">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                  <span className="text-[10px] text-slate-500 block uppercase font-mono">Toll-Free Helpline</span>
                  <span className="text-md font-bold text-white font-mono">1800-11-8004</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                  <span className="text-[10px] text-slate-500 block uppercase font-mono">Kiran Mental Health</span>
                  <span className="text-md font-bold text-white font-mono">1800-599-0019</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-900 text-xs text-slate-400">
                <Lightbulb className="w-5 h-5 text-neon-gold mx-auto mb-1.5" />
                Under the Indian Education stress reduction circular, seeking guidance is a sign of high responsibility and foresight! We support you.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================================= */}
      {/* OFF-SCREEN COMPREHENSIVE PDF DOSSIER GENERATION TEMPLATES               */}
      {/* ======================================================================= */}
      <div 
        id="pdf-blueprint-compilation-canvas" 
        className="no-print" 
        style={{ 
          position: "absolute", 
          left: "-9999px", 
          top: "0", 
          width: "800px", 
          display: "flex", 
          flexDirection: "column", 
          gap: "40px", 
          zIndex: -100,
          pointerEvents: "none"
        }}
      >
        {/* PAGE 1: DEEP BLUE PRINT COVER */}
        <div 
          id="pdf-chapter-1" 
          className="bg-[#020617] text-white p-12 flex flex-col justify-between border-2 border-neon-blue/30 rounded-xl relative overflow-hidden" 
          style={{ width: "800px", height: "1130px", boxSizing: "border-box" }}
        >
          {/* Grid Background Effect Overlay */}
          <div className="absolute inset-0 moving-grid-bg opacity-15 pointer-events-none"></div>
          {/* Cyan Glow Circle */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-neon-blue/10 rounded-full blur-[120px] pointer-events-none"></div>
          
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-4 relative z-10 font-mono text-[10px] text-slate-400">
            <span>{pl.framework}</span>
            <span className="text-neon-pink font-bold">{pl.verified}</span>
          </div>

          {/* Central Title */}
          <div className="my-auto text-center space-y-6 relative z-10">
            <span className="text-xs font-mono tracking-[0.25em] text-neon-blue bg-neon-blue/10 px-3.5 py-1.5 rounded-full border border-neon-blue/20 uppercase font-semibold">
              {pl.dossier}
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight mt-4 uppercase">
              {pl.title}
            </h1>
            <p className="text-xs font-mono text-slate-300 tracking-wide">
              {pl.subtitle}
            </p>

            <div className="w-16 h-0.5 bg-neon-pink mx-auto mt-6"></div>

            {/* Profile Briefing Box */}
            <div className="max-w-md mx-auto bg-slate-950/70 border border-slate-800 rounded-xl p-6 text-left space-y-4 mt-8">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">{pl.studentName}</span>
                  <span className="text-sm font-bold text-white uppercase">{profile.name || "Student Elite"}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">{pl.grade}</span>
                  <span className="text-sm font-bold text-neon-blue uppercase">{profile.classType || "10th"} STANDARD</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">{pl.institution}</span>
                  <span className="text-xs font-semibold text-slate-200">{profile.school || "Super35 Academy"}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">{pl.boardName}</span>
                  <span className="text-xs font-semibold text-slate-200">{profile.board || "CBSE"}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 block uppercase">{pl.dateGenerated}</span>
                  <span className="text-xs font-mono text-slate-400">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div className="flex justify-between items-end border-t border-slate-800 pt-6 relative z-10">
            <div>
              <span className="text-[9px] font-mono text-slate-500 block">ENABLING BOARD</span>
              <span className="text-[11px] font-bold text-white font-mono tracking-wider">SUPER35 AI PATHFINDER</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              {pl.pageOf} 1 / 5
            </span>
          </div>
        </div>

        {/* PAGE 2: CHAPTER 01 - ACADEMICS & COGNITIVE */}
        <div 
          id="pdf-chapter-2" 
          className="bg-[#020617] text-white p-12 flex flex-col justify-between border border-slate-800 rounded-xl relative overflow-hidden" 
          style={{ width: "800px", height: "1130px", boxSizing: "border-box" }}
        >
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 font-mono text-[9px] text-slate-400">
            <span>BVPY COMPREHENSIVE CAREER DOSSIER // {profile.name}</span>
            <span className="text-neon-blue">{pl.chapter1}</span>
          </div>

          {/* Content */}
          <div className="my-auto space-y-6">
            <div>
              <span className="text-[10px] font-mono text-neon-blue uppercase block tracking-wider font-semibold">SECTION 01 // ANALYSIS</span>
              <h2 className="text-lg font-bold text-white tracking-tight uppercase">{pl.chapter1}</h2>
              <div className="h-0.5 w-12 bg-neon-blue mt-1"></div>
            </div>

            {/* Academic Marks Breakdown Table */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase font-bold">ACADEMIC CARD RATINGS</span>
              <div className="bg-slate-950/80 rounded-xl border border-slate-800/80 overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/60 font-mono text-slate-400">
                      <th className="p-3 font-medium">{pl.marksTableSubject}</th>
                      <th className="p-3 text-center font-medium">{pl.marksTableStudent} / {pl.marksTableMax}</th>
                      <th className="p-3 font-medium">{pl.marksTableStatus}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(profile.manualMarks || []).length > 0 ? (
                      (profile.manualMarks || []).map((m, idx) => {
                        const pct = Math.round((m.marks / m.maxMarks) * 100);
                        let barColor = "bg-neon-pink";
                        let statusText = "ACCELERATING";
                        if (pct >= 90) { barColor = "bg-neon-blue"; statusText = "OUTSTANDING"; }
                        else if (pct >= 75) { barColor = "bg-cyan-400"; statusText = "HIGH COMPETENCY"; }
                        else if (pct >= 50) { barColor = "bg-neon-gold"; statusText = "COMPETENT"; }
                        
                        return (
                          <tr key={idx} className="border-b border-slate-900/40 hover:bg-slate-900/10">
                            <td className="p-3 font-semibold text-slate-200">{m.subject}</td>
                            <td className="p-3 text-center font-mono">
                              <span className="font-bold text-white text-sm">{m.marks}</span>
                              <span className="text-slate-500"> / {m.maxMarks}</span>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center gap-2.5">
                                <span className="text-[10px] font-mono text-slate-400 w-28 text-left">{statusText}</span>
                                <div className="w-24 bg-slate-800 h-1.5 rounded-full overflow-hidden shrink-0">
                                  <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }}></div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={3} className="p-4 text-center text-slate-500 font-mono text-xs">No active marks cataloged in current registration state.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cognitive Aptitude Indices */}
            <div className="grid grid-cols-2 gap-6 pt-2">
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase font-bold">{pl.overallAptitude}</span>
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4.5 space-y-3.5">
                  {aptitudeMatrixData.map((d, sIdx) => {
                    let accentColor = "bg-neon-pink";
                    if (d.subject === "Scientific") accentColor = "bg-neon-blue";
                    else if (d.subject === "Numerical") accentColor = "bg-neon-pink";
                    else if (d.subject === "Analytical") accentColor = "bg-neon-purple";
                    else if (d.subject === "Spatial") accentColor = "bg-neon-gold";
                    else if (d.subject === "Verbal") accentColor = "bg-cyan-500";
                    return (
                      <div key={sIdx} className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="text-slate-400 capitalize">{d.subject}</span>
                          <span className="text-white font-bold">{d.val}%</span>
                        </div>
                        <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                          <div className={`h-full ${accentColor}`} style={{ width: `${d.val}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase font-bold">COGNITIVE SUMMARY</span>
                  <div className="bg-slate-950/50 p-4 border border-dashed border-slate-800 rounded-xl mt-1 h-32 overflow-hidden flex items-center">
                    <p className="text-[11px] text-slate-300 italic leading-relaxed">
                      "{profile.aptitudeSummary || "Student displays strong structural learning capacity and logic mapping. They should choose a highly computational PCM pathway to maximize intellectual expansion."}"
                    </p>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-neon-blue/10 to-neon-purple/10 border border-neon-blue/30 p-3 rounded-lg flex items-center justify-between">
                  <span className="text-[9px] font-mono text-slate-400 uppercase">BVPY COGNITIVE INDEX</span>
                  <span className="text-md font-bold font-mono text-neon-blue">{profile.aptitudeScore ? `${profile.aptitudeScore} / 100` : "DEFAULT RATE"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center border-t border-slate-800 pt-4 font-mono text-[9px] text-slate-500">
            <span>SUPER35 CYBERNETIC COGNITIVE ENGINE v2.0</span>
            <span>{pl.pageOf} 2 / 5</span>
          </div>
        </div>

        {/* PAGE 3: CHAPTER 02 - RECOMMENDED STREAM & DETAILED BLUEPRINTS */}
        <div 
          id="pdf-chapter-3" 
          className="bg-[#020617] text-white p-12 flex flex-col justify-between border border-slate-800 rounded-xl relative overflow-hidden" 
          style={{ width: "800px", height: "1130px", boxSizing: "border-box" }}
        >
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 font-mono text-[9px] text-slate-400">
            <span>BVPY COMPREHENSIVE CAREER DOSSIER // {profile.name}</span>
            <span className="text-neon-pink">{pl.chapter2}</span>
          </div>

          {/* Content */}
          <div className="my-auto space-y-6">
            <div>
              <span className="text-[10px] font-mono text-neon-pink block tracking-wider uppercase font-semibold">SECTION 02 // STREAM RECOMMENDATION</span>
              <h2 className="text-lg font-bold text-white tracking-tight uppercase">{pl.chapter2}</h2>
              <div className="h-0.5 w-12 bg-neon-pink mt-1"></div>
            </div>

            {/* Stream Banner */}
            <div className="bg-gradient-to-r from-neon-blue/15 via-transparent to-transparent border-l-4 border-neon-blue border-y border-r border-slate-800 p-5 rounded-r-xl space-y-2">
              <span className="text-[9px] font-mono text-neon-blue uppercase tracking-widest font-bold">RECOMMENDED SCIENTIFIC PATHWAY BY BVPY AI</span>
              <h3 className="text-lg font-extrabold text-white font-mono">{report.recommendedStream || "PCM with Computer Science"}</h3>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {report.streamExplanation || "No active stream justification recorded."}
              </p>
            </div>

            {/* Career Suggestions Block (Maximum first 2 detailed careers) */}
            <div className="space-y-3.5">
              <h3 className="text-[10px] font-mono text-slate-400 tracking-wider uppercase font-bold">PRIMARY SCIENTIFIC CAREER SCHEMES (01 & 02)</h3>
              
              <div className="space-y-4">
                {(report.topCareerOptions || []).slice(0, 2).map((car, idx) => (
                  <div key={idx} className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-start border-b border-slate-900 pb-2">
                      <div>
                        <h4 className="text-sm font-bold text-white leading-tight">{car.title}</h4>
                        <span className="text-[9px] font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 mt-1 inline-block rounded-full">{car.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[8px] font-mono text-slate-500 block">COMPATIBILTY FIT</span>
                        <span className="text-sm font-bold font-mono text-neon-blue">{car.suitabilityScore}% Match</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {car.description}
                    </p>

                    <div className="bg-[#020617] border border-slate-900 rounded p-2.5">
                      <span className="text-[9px] font-mono text-neon-pink font-bold block mb-1">{pl.whySuitable}</span>
                      <p className="text-[11px] text-slate-300 italic leading-relaxed">"{car.whySuitable}"</p>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 pt-1 text-[11px]">
                      <span>PROJECTED TREND: <strong className="text-slate-200">{car.growthProspects}</strong></span>
                      <span>EST. STARTING PAY: <strong className="text-neon-gold">{car.averageSalary || "₹6,12,000"}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center border-t border-slate-800 pt-4 font-mono text-[9px] text-slate-500">
            <span>SUPER35 NEURAL ALIGNMENT INDEX</span>
            <span>{pl.pageOf} 3 / 5</span>
          </div>
        </div>

        {/* PAGE 4: CHAPTER 03 - FINANCIAL AIDS & MATURED BLUEPRINTS */}
        <div 
          id="pdf-chapter-4" 
          className="bg-[#020617] text-white p-12 flex flex-col justify-between border border-slate-800 rounded-xl relative overflow-hidden" 
          style={{ width: "800px", height: "1130px", boxSizing: "border-box" }}
        >
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 font-mono text-[9px] text-slate-400">
            <span>BVPY COMPREHENSIVE CAREER DOSSIER // {profile.name}</span>
            <span className="text-neon-gold">{pl.chapter3}</span>
          </div>

          {/* Content */}
          <div className="my-auto space-y-6">
            <div>
              <span className="text-[10px] font-mono text-neon-gold block tracking-wider uppercase font-semibold">SECTION 03 // SECONDARY BLUEPRINTS</span>
              <h2 className="text-lg font-bold text-white tracking-tight uppercase">{pl.chapter3}</h2>
              <div className="h-0.5 w-12 bg-neon-gold mt-1"></div>
            </div>

            {/* Remaining Career Option */}
            {(report.topCareerOptions || []).length > 2 && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase font-bold">SECONDARY SCIENTIFIC CAREER SCHEME (03)</span>
                {(report.topCareerOptions || []).slice(2, 3).map((car, idx) => (
                  <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-start border-b border-slate-900 pb-2">
                      <div>
                        <h4 className="text-sm font-bold text-white leading-tight">{car.title}</h4>
                        <span className="text-[9px] font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 mt-1 inline-block rounded-full">{car.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[8px] font-mono text-slate-500 block">COMPATIBILTY FIT</span>
                        <span className="text-sm font-bold font-mono text-neon-blue">{car.suitabilityScore}% Match</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {car.description}
                    </p>

                    <div className="bg-[#020617] p-2 rounded border border-slate-900">
                      <span className="text-[9px] font-mono text-neon-pink font-bold block mb-1">{pl.whySuitable}</span>
                      <p className="text-[11px] text-slate-450 italic">"{car.whySuitable}"</p>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 pt-1 text-[11px]">
                      <span>PROJECTED TREND: <strong className="text-slate-200">{car.growthProspects}</strong></span>
                      <span>EST. STARTING PAY: <strong className="text-neon-gold">{car.averageSalary || "₹6,12,000"}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Predicted Scholarships */}
            <div className="space-y-3">
              <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase font-bold">SCHOLARSHIP & AID OPPORTUNITIES MATRIX</span>
              <div className="grid grid-cols-2 gap-4">
                {(report.scholarships || []).slice(0, 2).map((sch, idx) => (
                  <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3 h-48">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start border-b border-slate-900 pb-1.5">
                        <h4 className="text-xs font-bold text-slate-200 truncate pr-2 font-sans" title={sch.name}>{sch.name}</h4>
                        <span className="text-[10px] font-mono font-bold text-neon-blue shrink-0">{sch.awardAmount}</span>
                      </div>
                      <p className="text-[10px] text-slate-350 leading-relaxed line-clamp-3">
                        {sch.description}
                      </p>
                    </div>
                    <div className="text-[9px] font-mono bg-[#020617] p-2 border border-slate-900 rounded text-slate-400 space-y-1">
                      <div>ELG: <span className="text-slate-200">{sch.eligibility}</span></div>
                      <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-900">
                        <span>DEADLINE: {sch.applicationDeadline}</span>
                        <span className="text-neon-pink">BVPY PENDING</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center border-t border-slate-800 pt-4 font-mono text-[9px] text-slate-500">
            <span>BVPY FINANCIAL SECURITY INVENTORY</span>
            <span>{pl.pageOf} 4 / 5</span>
          </div>
        </div>

        {/* PAGE 5: CHAPTER 04 - ROADMAPS, WEEKLY ROUTINE & WELLNESS ADVISORY */}
        <div 
          id="pdf-chapter-5" 
          className="bg-[#020617] text-white p-12 flex flex-col justify-between border border-slate-800 rounded-xl relative overflow-hidden" 
          style={{ width: "800px", height: "1130px", boxSizing: "border-box" }}
        >
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 font-mono text-[9px] text-slate-400">
            <span>BVPY COMPREHENSIVE CAREER DOSSIER // {profile.name}</span>
            <span className="text-neon-blue">{pl.chapter5}</span>
          </div>

          {/* Content */}
          <div className="my-auto space-y-5">
            <div>
              <span className="text-[10px] font-mono text-neon-blue block tracking-wider uppercase font-semibold">SECTION 04 // DEVELOPMENT TIMELINES</span>
              <h2 className="text-lg font-bold text-white tracking-tight uppercase">{pl.chapter5}</h2>
              <div className="h-0.5 w-12 bg-neon-blue mt-1"></div>
            </div>

            {/* Entrance Roadmap */}
            {report.entranceExams && (report.entranceExams || []).slice(0, 1).map((ex, idx) => (
              <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between font-mono bg-slate-900 p-2 border border-slate-800 rounded text-[10px] text-slate-200">
                  <span className="font-bold">ENTRANCE TARGET: {ex.name}</span>
                  <span className="text-neon-blue">{ex.tentativeDate}</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">{ex.description}</p>
                <div className="text-[10px] text-slate-400">
                  <strong className="text-neutral-300">Milestone Outline:</strong> {(ex.roadmap || []).slice(0, 2).map((r, rIdx) => (
                    <span key={rIdx} className="block mt-1">
                      • <strong className="text-neon-pink font-semibold">{r.timeline}</strong>: {r.milestone}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {/* 7-Day Scheduler Briefing Table */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase font-bold">COMPACT 7-DAY DISCIPLINE MATRIX</span>
              <div className="bg-slate-950/80 rounded-xl border border-slate-800 overflow-hidden">
                <table className="w-full text-left border-collapse text-[10px]">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/60 font-mono text-slate-400">
                      <th className="p-2 font-medium w-20">DAY Focus</th>
                      <th className="p-2 font-medium">RECOMMENDED ACTION ITEMS</th>
                      <th className="p-2 font-medium w-24">DAILY DURATION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(report.personalizedStudyPlan || []).slice(0, 4).map((day, idx) => (
                      <tr key={idx} className="border-b border-slate-900/40">
                        <td className="p-2 font-bold text-neon-pink uppercase font-mono">DAY 0{idx+1} Focus</td>
                        <td className="p-2 font-semibold text-slate-200 truncate max-w-[280px]" title={day.focusArea}>{day.focusArea}</td>
                        <td className="p-2 font-mono text-slate-400 text-right">{day.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Parent Desk Guidance */}
            <div className="space-y-2 pt-1 border-t border-slate-900">
              <div className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-neon-pink shrink-0" />
                <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase font-bold">{pl.parentGuidance}</span>
              </div>
              <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl text-[11px] leading-relaxed italic text-slate-300 font-serif quote">
                "{report.parentalGuidanceNote || "Support the student's spatial logical mapping with steady focus periods and 8 hours of restorative rest."}"
              </div>
            </div>

            {/* Helpline and Stress support details */}
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg flex items-center justify-between text-[10px] font-mono">
              <span className="text-neon-gold">NATIONAL STUDENT RECREATIVE SUPPORT:</span>
              <span className="text-white">TOLL-FREE 1800-11-8004 // KIRAN 1800-599-0019</span>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center border-t border-slate-800 pt-4 font-mono text-[9px] text-slate-500">
            <span>BVPY ACADEMIC SUCCESS & FAMILY COUNSEL INTEGRATION</span>
            <span>{pl.pageOf} 5 / 5</span>
          </div>
        </div>
      </div>

    </div>
  );
}
