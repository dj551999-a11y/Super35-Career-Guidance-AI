/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  BrainCircuit, Award, Hourglass, ArrowRight, RefreshCw, 
  ChevronRight, CheckSquare, Zap, Activity 
} from "lucide-react";
import { AptitudeQuestion } from "../types";

interface AptitudeTestProps {
  onCompleted: (score: number, summary: string) => void;
  selectedLanguage: "en" | "hi" | "mr";
  onPostpone?: () => void;
}

export default function AptitudeTest({
  onCompleted,
  selectedLanguage,
  onPostpone,
}: AptitudeTestProps) {
  // Scientific Logic Questions under BVPY focus
  const questions: AptitudeQuestion[] = [
    {
      id: 1,
      question: selectedLanguage === "hi" 
        ? "यदि आप हर दिन 2 घंटे पढ़ाई करते हैं, तो आप एक सप्ताह (7 दिनों) में कुल कितने घंटे पढ़ाई करेंगे?"
        : selectedLanguage === "mr"
          ? "जर तुम्ही दररोज २ तास अभ्यास केला, तर एका आठवड्यात (७ दिवसांत) तुम्ही एकूण किती तास अभ्यास कराल?"
          : "If you study for 2 hours every day, how many hours will you study in one week (7 days)?",
      options: [
        { label: "A", text: selectedLanguage === "hi" ? "14 घंटे" : selectedLanguage === "mr" ? "14 तास" : "14 hours", dimension: "numerical" },
        { label: "B", text: selectedLanguage === "hi" ? "10 घंटे" : selectedLanguage === "mr" ? "10 तास" : "10 hours", dimension: "slow" },
        { label: "C", text: selectedLanguage === "hi" ? "16 घंटे" : selectedLanguage === "mr" ? "16 तास" : "16 hours", dimension: "multiplied" },
        { label: "D", text: selectedLanguage === "hi" ? "8 घंटे" : selectedLanguage === "mr" ? "8 तास" : "8 hours", dimension: "neutral" },
      ],
      category: "numerical",
    },
    {
      id: 2,
      question: selectedLanguage === "hi"
        ? "पैटर्न को पहचानें और अगला दिशा चुनें: ऊपर (UP), दाएँ (RIGHT), नीचे (DOWN), ... इसके बाद क्या आएगा?"
        : selectedLanguage === "mr"
          ? "पॅटर्न ओळखा आणि पुढील दिशा निवडा: वर (UP), उजवीकडे (RIGHT), खाली (DOWN), ... यानंतर काय येईल?"
          : "Identify the pattern and select the next direction in sequence: UP, RIGHT, DOWN, ... [ ? ]",
      options: [
        { label: "A", text: selectedLanguage === "hi" ? "ऊपर" : selectedLanguage === "mr" ? "वर" : "UP", dimension: "raw" },
        { label: "B", text: selectedLanguage === "hi" ? "बाएँ" : selectedLanguage === "mr" ? "डावीकडे" : "LEFT", dimension: "spatial" },
        { label: "C", text: selectedLanguage === "hi" ? "नीचे" : selectedLanguage === "mr" ? "खाली" : "DOWN", dimension: "addition" },
        { label: "D", text: selectedLanguage === "hi" ? "दाएँ" : selectedLanguage === "mr" ? "उजवीकडे" : "RIGHT", dimension: "subtraction" },
      ],
      category: "spatial",
    },
    {
      id: 3,
      question: selectedLanguage === "hi"
        ? "नीचे दिए गए अनुक्रम में प्रश्नचिन्ह (?) के स्थान पर क्या आएगा: A1, B2, C3, D4, [ ? ]"
        : selectedLanguage === "mr"
          ? "खालील मालिकेत प्रश्नचिन्हाच्या (?) जागी काय येईल: A1, B2, C3, D4, [ ? ]"
          : "Identify the logical pattern completion: A1, B2, C3, D4, [ ? ]",
      options: [
        { label: "A", text: "D5", dimension: "wrong_trend" },
        { label: "B", text: "E5", dimension: "logical" },
        { label: "C", text: "E4", dimension: "neutral" },
        { label: "D", text: "F5", dimension: "wrong_increment" },
      ],
      category: "logical",
    },
    {
      id: 4,
      question: selectedLanguage === "hi"
        ? "इनमें से कौन सा शब्द 'सफलता' का विलोम (विपरीतार्थक) शब्द है?"
        : selectedLanguage === "mr"
          ? "यापैकी कोणता शब्द 'यश' या शब्दाचा विरुद्धार्थी शब्द आहे?"
          : "Which word is the opposite of 'Success'?",
      options: [
        { label: "A", text: selectedLanguage === "hi" ? "असफलता" : selectedLanguage === "mr" ? "अपयश" : "Failure", dimension: "scientific" },
        { label: "B", text: selectedLanguage === "hi" ? "जीत" : selectedLanguage === "mr" ? "विजय" : "Victory", dimension: "chemistry" },
        { label: "C", text: selectedLanguage === "hi" ? "लक्ष्य" : selectedLanguage === "mr" ? "ध्येय" : "Goal", dimension: "climatology" },
        { label: "D", text: selectedLanguage === "hi" ? "विकास" : selectedLanguage === "mr" ? "प्रगती" : "Growth", dimension: "general" },
      ],
      category: "verbal",
    },
    {
      id: 5,
      question: selectedLanguage === "hi"
        ? "वायुमंडल में कौन सी गैस सबसे प्रचुर (अधिक मात्रा) में पाई जाती है?"
        : selectedLanguage === "mr"
          ? "हवेमध्ये कोणता वायू सर्वात जास्त प्रमाणात आढळतो?"
          : "Which gas is the most abundant in the Earth's atmosphere?",
      options: [
        { label: "A", text: selectedLanguage === "hi" ? "ऑक्सीजन" : selectedLanguage === "mr" ? "ऑक्सिजन" : "Oxygen", dimension: "wrong" },
        { label: "B", text: selectedLanguage === "hi" ? "नाइट्रोजन" : selectedLanguage === "mr" ? "नायट्रोजन" : "Nitrogen", dimension: "scientific" },
        { label: "C", text: selectedLanguage === "hi" ? "कार्बन डाइऑक्साइड" : selectedLanguage === "mr" ? "कार्बन डायऑक्साइड" : "Carbon Dioxide", dimension: "excessive" },
        { label: "D", text: selectedLanguage === "hi" ? "हाइड्रोजन" : selectedLanguage === "mr" ? "हायड्रोजन" : "Hydrogen", dimension: "conservative" },
      ],
      category: "scientific",
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);
  const [points, setPoints] = useState<string[]>([]); // To track correct answers
  const [complete, setComplete] = useState(false);
  const [timer, setTimer] = useState(45);

  const activeQuestion = questions[currentIndex];

  // Correct options database mappings
  const keyAnswers = ["A", "B", "B", "A", "B"];

  // Clock Countdown logic
  useEffect(() => {
    if (complete) return;
    if (timer <= 0) {
      handleNext();
      return;
    }
    const cd = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(cd);
  }, [timer, currentIndex, complete]);

  const handleSelectOption = (dimension: string, letter: string) => {
    setSelectedDimension(letter);
  };

  const handleNext = () => {
    const isCorrect = selectedDimension === keyAnswers[currentIndex];
    const updatedPoints = [...points];
    if (isCorrect) {
      updatedPoints.push(activeQuestion.category);
    }
    setPoints(updatedPoints);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedDimension(null);
      setTimer(45);
    } else {
      // Calculate terminal scores
      setComplete(true);
      const correctAnswerCount = updatedPoints.length;
      const computedScore = Math.round((correctAnswerCount / questions.length) * 100);

      // Core scientific deduction text based on score
      let detailMsg = "";
      if (computedScore >= 80) {
        detailMsg = selectedLanguage === "hi" 
          ? "उत्कृष्ट तार्किक और वैज्ञानिक सोच! आप अंतरिक्ष विज्ञान, एआई अनुसंधान या उन्नत इंजीनियरिंग जैसे चुनौतीपूर्ण क्षेत्रों में नेतृत्व करने की असाधारण क्षमता रखते हैं।"
          : selectedLanguage === "mr"
            ? "उत्कृष्ट तार्किक आणि वैज्ञानिक विचारसरणी! तुम्ही अंतराळ विज्ञान, एआय संशोधन किंवा प्रगत अभियांत्रिकी सारख्या आव्हानात्मक क्षेत्रांचे नेतृत्व करण्यास सक्षम आहात."
            : "Superb Analytical & Inductive Logic! Your logical reasoning patterns fit space systems engineering, core physics, AI research, complex biochemistry, or advanced technology perfectly.";
      } else if (computedScore >= 50) {
        detailMsg = selectedLanguage === "hi"
          ? "सशक्त समस्या समाधान क्षमता। आप वैज्ञानिक अनुप्रयोगों, अनुप्रयुक्त प्रौद्योगिकी, चिकित्सा विज्ञान या वित्त प्रबंधन में उत्कृष्ट प्रदर्शन कर सकते हैं।"
          : selectedLanguage === "mr"
            ? "उत्कृष्ट समस्या-निवारण क्षमता! तुम्ही उपयोजित तंत्रज्ञान, वैद्यकीय विज्ञान किंवा डेटा सायन्स या क्षेत्रांमध्ये उत्कृष्ट कामगिरी करू शकता."
            : "Strong Reasoning Foundation. You are versatile across Applied Engineering, Medical Science, core Mathematics, and strategic quantitative careers.";
      } else {
        detailMsg = selectedLanguage === "hi"
          ? "रचनात्मक और व्यावहारिक सोच क्षमता। आप व्यावहारिक इंजीनियरिंग, डिजाइनिंग, मानविकी क्षेत्र या व्यावहारिक व्यवसाय प्रबंधन संकायों में बेहतर योगदान दे सकते हैं।"
          : selectedLanguage === "mr"
            ? "सर्जनशील आणि व्यावहारिक विचारसरणी! तुम्ही प्रात्यक्षिक अभियांत्रिकी, डिझायनिंग, किंवा व्यवस्थापन क्षेत्रात मोठे यश मिळवू शकता."
            : "Creative Practical Intuition. You show rich aptitude for Product Designing, Architecture, Vocational Technologies, and Environmental Management.";
      }

      onCompleted(computedScore, detailMsg);
    }
  };

  return (
    <div id="aptitude_test_panel" className="glass-panel rounded-2xl p-5 border border-slate-800">
      
      {/* Test UI Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-neon-blue" />
          <div>
            <h3 className="text-sm sm:text-md font-mono font-bold tracking-tight text-white flex items-center gap-1.5">
              Super35 AI Aptitude Grid
              <span className="text-[10px] py-0.5 px-2 bg-gradient-to-r from-neon-blue to-neon-purple text-slate-950 font-sans rounded-full">BVPY EXCELLENCE</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">MEASURING COGNITIVE INDUCTION</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!complete && onPostpone && (
            <button
              onClick={onPostpone}
              className="text-[10px] text-slate-400 hover:text-amber-400 border border-slate-800 hover:border-amber-500/20 px-2.5 py-1 rounded transition-all font-mono tracking-wider cursor-pointer font-bold shrink-0"
            >
              🕒 {selectedLanguage === "hi" ? "बाद में करें" : selectedLanguage === "mr" ? "नंतर द्या" : "POSTPONE TEST"}
            </button>
          )}

          {!complete && (
            <div className="flex items-center gap-1.5 font-mono text-xs bg-slate-950 px-2.5 py-1 rounded border border-slate-800 text-neon-pink">
              <Hourglass className="w-3.5 h-3.5 animate-spin" />
              <span>{timer}s</span>
            </div>
          )}
        </div>
      </div>

      {!complete ? (
        <div className="space-y-5">
          {/* Question Index Progress Bar */}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>QUESTION {currentIndex + 1} OF {questions.length}</span>
            <span>{Math.round(((currentIndex + 1) / questions.length) * 100)}% CHALLENGE SEQUENCE</span>
          </div>

          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-neon-blue to-neon-pink h-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>

          {/* Core Question Text */}
          <p className="text-sm sm:text-md text-slate-100 font-medium leading-relaxed bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
            {activeQuestion.question}
          </p>

          {/* Option Multiple choices buttons list */}
          <div className="grid grid-cols-1 gap-2.5">
            {activeQuestion.options.map((opt) => (
              <button
                key={opt.label}
                id={`opt_${opt.label}`}
                onClick={() => handleSelectOption(opt.dimension, opt.label)}
                className={`text-left p-3.5 rounded-lg border text-xs sm:text-sm font-medium flex items-center justify-between transition-all select-none ${
                  selectedDimension === opt.label 
                    ? "bg-neon-blue/10 border-neon-blue text-neon-blue shadow-[0_0_10px_rgba(0,240,255,0.1)]" 
                    : "bg-slate-950/40 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-900/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 flex items-center justify-center rounded text-[11px] font-mono font-bold ${
                    selectedDimension === opt.label 
                      ? "bg-neon-blue text-slate-950" 
                      : "bg-slate-900 border border-slate-700 text-slate-400"
                  }`}>
                    {opt.label}
                  </span>
                  <span>{opt.text}</span>
                </div>
                {selectedDimension === opt.label && (
                   <Zap className="w-4 h-4 text-neon-blue animate-pulse" />
                )}
              </button>
            ))}
          </div>

          {/* Footer Next Controls */}
          <div className="flex justify-end pt-2">
            <button
              id="next_aptitude_question"
              onClick={handleNext}
              disabled={selectedDimension === null}
              className={`px-5 py-2.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
                selectedDimension === null
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-neon-blue to-neon-purple text-slate-950 shadow-neon-blue hover:scale-[1.02] active:scale-[0.98]"
              }`}
            >
              {currentIndex === questions.length - 1 ? "FINALIZE SCORE" : "NEXT METRIC"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Finalized Summary Completed Screen */
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 bg-neon-blue/10 border-2 border-neon-blue/40 rounded-full flex items-center justify-center mx-auto shadow-neon-blue mb-2.5">
            <Award className="w-8 h-8 text-neon-blue" />
          </div>

          <div>
            <h4 className="text-md sm:text-lg font-bold text-slate-100 font-mono">Aptitude Grid Synced!</h4>
            <p className="text-xs text-slate-400">Your performance details are updated in the guidance pipeline.</p>
          </div>

          {/* Scoring badge */}
          <div className="inline-block px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg">
            <span className="text-[10px] uppercase text-slate-400 font-mono block">YOUR ACCURACY RATING</span>
            <span className="text-2xl font-black font-mono text-neon-pink">
              {Math.round((points.length / questions.length) * 100)}%
            </span>
          </div>

          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed bg-slate-950/50 p-4 rounded-xl border border-slate-800/40">
            {timer === 0 ? "Timer expired during operations. " : ""}
            {points.length >= 4 
              ? selectedLanguage === "hi"
                ? "आपकी विश्लेषणात्मक सटीकता असाधारण है! अंतरिक्ष अनुसंधान (ISRO संबंधित), कोडिंग और वैज्ञानिक प्रणालियों में करियर आपके लिए आदर्श है।"
                : "Exceptional analytics! Scientific fields, aeronautic modules, AI development, and advanced astrophysics align perfectly with your accuracy metrics."
              : selectedLanguage === "hi"
                ? "आपकी विश्लेषण क्षमता मजबूत है। अनुप्रयुक्त विज्ञान, व्यावहारिक इंजीनियरिंग और डिजाइनिंग क्षेत्रों में आपके सफल होने के बहुत अच्छे अवसर हैं।"
                : "Well-developed analytical instincts! Good performance across verbal, numerical, and logical deduction quadrants."
            }
          </p>

          <div className="pt-2">
            <button
              id="reattempt_aptitude"
              onClick={() => {
                setCurrentIndex(0);
                setPoints([]);
                setSelectedDimension(null);
                setComplete(false);
                setTimer(45);
              }}
              className="px-4 py-2 border border-slate-800 text-[11px] font-mono hover:text-neon-blue hover:border-neon-blue/30 rounded-lg transition-all flex items-center gap-1.5 mx-auto"
            >
              <RefreshCw className="w-3 h-3" />
              Retake Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
