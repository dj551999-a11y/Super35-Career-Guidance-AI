/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, DragEvent, ChangeEvent } from "react";
import { 
  Camera, UploadCloud, CheckCircle, AlertCircle, RefreshCw, 
  Trash2, FileText, ChevronRight, Play, Eye, EyeOff, Sparkles
} from "lucide-react";
import { SubjectMark } from "../types";

interface MarksheetScannerProps {
  onScanCompleted: (scannedData: {
    studentName?: string;
    board?: string;
    schoolName?: string;
    detectedClass?: "10th" | "12th";
    percentage?: number;
    strengths?: string[];
    subjectMarks: SubjectMark[];
  }) => void;
  selectedLanguage: "en" | "hi" | "mr";
}

export default function MarksheetScanner({
  onScanCompleted,
  selectedLanguage,
}: MarksheetScannerProps) {
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  
  // Camera capture states
  const [showCamera, setShowCamera] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Internationalization labels
  const labels = {
    en: {
      scanTitle: "OCR Academic Scanner",
      scanSubtitle: "Capture or upload a marksheet memory to automatically extract subjects and strengths",
      dragText: "Drag and drop marksheet image here, or",
      browseBtn: "Browse file",
      webcamBtn: "Scan via Booth Camera",
      captureBtn: "Frame and Capture",
      cancelCam: "Close Camera",
      scanningInProgress: "AI Space OCR Active... Extracting details",
      confirmTitle: "OCR Data Extracted Successfully",
      confirmSubtitle: "Please review and edit details under standard subject cards.",
      reScan: "Rescan Marksheet",
      errorMsg: "Failed scanning image. Try again with a clearer bright photo or proceed manually."
    },
    hi: {
      scanTitle: "ओसीआर अकादमिक स्कैनर",
      scanSubtitle: "विषयों और क्षमताओं को स्वचालित रूप से निकालने के लिए मार्कशीट अपलोड करें",
      dragText: "मार्कशीट की छवि यहाँ ड्रैग करें, या",
      browseBtn: "फ़ाइल खोजें",
      webcamBtn: "बूथ कैमरे से स्कैन करें",
      captureBtn: "फ़्रेम और कैप्चर",
      cancelCam: "कैमरा बंद करें",
      scanningInProgress: "एआई स्पेस ओसीआर सक्रिय... विवरण निकाल रहा है",
      confirmTitle: "ओसीआर डेटा सफलतापूर्वक निकाला गया",
      confirmSubtitle: "विषय कार्ड के तहत विवरणों की समीक्षा और संपादन करें।",
      reScan: "मार्कशीट फिर से स्कैन करें",
      errorMsg: "स्कैनिंग विफल रही। कृपया एक साफ़ फ़ोटो के साथ दोबारा प्रयास करें।"
    },
    mr: {
      scanTitle: "ओसीआर शैक्षणिक स्कॅनर",
      scanSubtitle: "गुणपत्रिका स्वयंचलित विश्लेषणासाठी अपलोड करा किंवा थेट स्कॅन करा",
      dragText: "गुणपत्रिकेची प्रतिमा येथे ड्रॅग करा, किंवा",
      browseBtn: "फाइल निवडा",
      webcamBtn: "बूथ कॅमेरा वापरा",
      captureBtn: "कॅप्चर करा",
      cancelCam: "कॅमेरा बंद करा",
      scanningInProgress: "एआय ओसीआर चालू आहे... माहिती जमा करत आहे",
      confirmTitle: "माहिती यशस्वीरित्या गोळा केली",
      confirmSubtitle: "कृपया गुणपत्रिकेच्या नोंदी तपासा आणि आवश्यक असल्यास बदल करा.",
      reScan: "पुन्हा स्कॅन करा",
      errorMsg: "स्कॅनिंग अयशस्वी. कृपया स्पष्ट फोटो अपलोड करा किंवा माहिती मॅन्युअली भरा."
    }
  };

  const activeLabel = labels[selectedLanguage] || labels.en;

  // Cleanup camera stream
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // Handle Drag & Drop Events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setScanError("Invalid file type. Please upload a clear image marksheet.");
      return;
    }
    setScanError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImagePreview(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Start Webcam direct streaming
  const startCamera = async () => {
    try {
      setShowCamera(true);
      setScanError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setScanError("Failed to access your webcam/booth camera. Please upload an image instead.");
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL("image/jpeg");
        setImagePreview(base64);
      }
      stopCamera();
    } catch (err) {
      console.error("Capture issue:", err);
      setScanError("Capture failed. Try uploading standard file.");
    }
  };

  // Trigger Backend AI OCR scanning
  const startLaserAIScan = async () => {
    if (!imagePreview) return;
    setScanning(true);
    setScanError(null);

    try {
      const response = await fetch("/api/ocr-marksheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imagePreview }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Failed scanning marksheet");
      }

      const scannedResults = await response.json();
      
      // Standardize scannedResults
      const cleanedMarks: SubjectMark[] = (scannedResults.subjectMarks || []).map((m: any) => ({
        subject: m.subject || "Unknown Subject",
        marks: Number(m.marks) || 0,
        maxMarks: Number(m.maxMarks) || 100
      }));

      onScanCompleted({
        studentName: scannedResults.studentName || "",
        board: scannedResults.board || "",
        schoolName: scannedResults.schoolName || "",
        detectedClass: scannedResults.detectedClass === "10th" ? "10th" : scrolledClassDetect(scannedResults.detectedClass),
        percentage: Number(scannedResults.percentage) || undefined,
        strengths: scannedResults.strengths || [],
        subjectMarks: cleanedMarks,
      });

    } catch (err: any) {
      console.error("Laser scan failure:", err);
      setScanError(activeLabel.errorMsg);
    } finally {
      setScanning(false);
    }
  };

  const scrolledClassDetect = (cl: string): "10th" | "12th" | undefined => {
    if (cl && cl.includes("12")) return "12th";
    if (cl && cl.includes("10")) return "10th";
    return undefined;
  };

  const clearground = () => {
    setImagePreview(null);
    setScanError(null);
  };

  return (
    <div id="ocr_scanner" className="glass-panel rounded-2xl p-5 border border-slate-800">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-neon-pink/10 border border-neon-pink/30">
          <Camera className="w-5 h-5 text-neon-pink animate-pulse" />
        </div>
        <div>
          <h3 className="text-md sm:text-lg font-semibold tracking-tight text-white font-mono flex items-center gap-2">
            {activeLabel.scanTitle}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{activeLabel.scanSubtitle}</p>
        </div>
      </div>

      {scanError && (
        <div className="mb-4 bg-red-950/25 border border-red-500/30 text-red-400 p-3 rounded-lg flex items-start gap-2.5 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{scanError}</span>
        </div>
      )}

      {/* Live Webcam Frame Container */}
      {showCamera && (
        <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 aspect-[4/3] flex flex-col justify-end">
          <video 
            ref={videoRef} 
            className="absolute inset-0 w-full h-full object-cover"
            playsInline 
            muted
          />
          
          {/* Neon scan targeting bracket overlays */}
          <div className="absolute inset-8 border border-dashed border-neon-blue/20 pointer-events-none z-10 flex items-center justify-center">
            <span className="text-[10px] font-mono text-neon-blue/40 tracking-widest uppercase">Center Marksheet in frame</span>
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-neon-blue"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-neon-blue"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-neon-blue"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-neon-blue"></div>
          </div>

          <div className="self-center z-13 flex justify-center gap-3 p-4 bg-slate-900/90 w-full border-t border-slate-800">
            <button 
              id="capture_cam_frame"
              onClick={capturePhoto} 
              className="px-4 py-2 bg-gradient-to-r from-neon-blue to-neon-purple text-xs font-mono font-medium rounded-lg text-slate-950 shadow-neon-blue hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              {activeLabel.captureBtn}
            </button>
            <button 
              id="stop_cam_stream"
              onClick={stopCamera} 
              className="px-4 py-2 bg-slate-950/80 border border-slate-700 text-slate-300 text-xs font-mono rounded-lg hover:bg-slate-800 transition-all"
            >
              {activeLabel.cancelCam}
            </button>
          </div>
        </div>
      )}

      {/* Files drag active dashboard */}
      {!showCamera && !imagePreview && (
        <div 
          onDragEnter={handleDrag} 
          onDragOver={handleDrag} 
          onDragLeave={handleDrag} 
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all bg-slate-950/40 relative group ${
            dragActive 
              ? "border-neon-blue bg-neon-blue/5" 
              : "border-slate-800 hover:border-slate-700"
          }`}
        >
          <UploadCloud className="w-10 h-10 text-slate-500 group-hover:text-neon-blue mb-3 transition-colors" />
          
          <p className="text-sm font-medium text-slate-200">
            {activeLabel.dragText}
          </p>
          
          <div className="flex gap-2.5 mt-4">
            <button 
              id="open_file_upload"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 transition-all select-none active:scale-95"
            >
              {activeLabel.browseBtn}
            </button>

            <button 
              id="start_cam_capture"
              onClick={startCamera}
              className="px-4 py-2 bg-neon-blue/10 border border-neon-blue/30 text-neon-blue rounded-lg text-xs font-mono flex items-center gap-1.5 hover:bg-neon-blue/20 transition-all active:scale-95"
            >
              <Camera className="w-3.5 h-3.5" />
              {activeLabel.webcamBtn}
            </button>
          </div>

          <input 
            ref={fileInputRef}
            type="file" 
            accept="image/*" 
            className="hidden" 
            onChange={handleFileChange}
          />
        </div>
      )}

      {/* Uploaded Marksheet Preview Pane */}
      {!showCamera && imagePreview && (
        <div className="space-y-4">
          <div className="relative rounded-xl border border-slate-800 overflow-hidden bg-slate-950 max-h-64 flex items-center justify-center">
            <img 
              src={imagePreview} 
              alt="Uploaded Marksheet Preview" 
              className="max-h-60 w-auto object-contain"
            />
            
            {/* Hologram scan bars if scan active */}
            {scanning && (
              <div className="absolute inset-0 bg-neon-blue/5 flex flex-col items-center justify-center pointer-events-none z-10 scanlines-overlay">
                <div className="w-full h-1 bg-neon-blue shadow-[0_0_15px_rgba(0,240,255,1)] animate-[pulseScan_1.8s_ease-in-out_infinite]"></div>
                <style>
                  {`
                    @keyframes pulseScan {
                      0% { transform: translateY(-100px); }
                      50% { transform: translateY(100px); }
                      100% { transform: translateY(-100px); }
                    }
                  `}
                </style>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-neon-pink" />
              IMAGE_LOADED_OK.RAW
            </span>

            <div className="flex gap-2">
              <button 
                id="laser_ai_scan_trigger"
                onClick={startLaserAIScan}
                disabled={scanning}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-medium flex items-center gap-2 transition-all ${
                  scanning 
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed" 
                    : "bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-neon-pink active:scale-95 hover:brightness-110"
                }`}
              >
                {scanning ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    {activeLabel.scanningInProgress}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 animate-bounce" />
                    PARSE WITH SUPER35 OCR
                  </>
                )}
              </button>

              <button 
                id="clear_marksheet_preview"
                onClick={clearground}
                disabled={scanning}
                className="p-2 border border-slate-800 hover:border-red-500/20 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                title="Remove Marksheet Memory"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
