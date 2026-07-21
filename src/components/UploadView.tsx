import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { 
  UploadCloud, 
  FileText, 
  Trash2, 
  AlertCircle, 
  CheckCircle, 
  ArrowRight, 
  Cpu, 
  RefreshCw,
  Sparkles,
  Layers,
  HelpCircle
} from "lucide-react";

interface UploadViewProps {
  onAnalyze: (resume: File, jobDescription: string) => Promise<void>;
  onCompare: (resumes: File[], jobDescription: string) => Promise<void>;
  isAnalyzing: boolean;
  demoMode: boolean;
}

export default function UploadView({ onAnalyze, onCompare, isAnalyzing, demoMode }: UploadViewProps) {
  const [resumeFiles, setResumeFiles] = useState<File[]>([]);
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const stages = [
    "Establishing local RAM buffer sandbox...",
    "Extracting file text segments and normalization...",
    "Running OCR neural checkpoints...",
    "Matching job description keyword densities...",
    "Evaluating grammar & passive voice metrics...",
    "Compiling Gemini AI summary reports..."
  ];

  // Rotate loading stage texts during analysis
  React.useEffect(() => {
    if (isAnalyzing) {
      setLoadingStage(0);
      const interval = setInterval(() => {
        setLoadingStage((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [isAnalyzing]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateFile = (file: File): boolean => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    const validExtensions = ["pdf", "docx", "txt"];
    if (!ext || !validExtensions.includes(ext)) {
      setError(`Unsupported file type: ${file.name}. Only PDF, DOCX, and TXT are supported.`);
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(`File too large: ${file.name}. Maximum allowed size is 10MB.`);
      return false;
    }
    setError(null);
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files) as File[];
    
    if (droppedFiles.length === 0) return;

    if (isCompareMode) {
      const validFiles = droppedFiles.filter(validateFile);
      setResumeFiles((prev) => [...prev, ...validFiles].slice(0, 5)); // max 5 files
    } else {
      const file = droppedFiles[0];
      if (validateFile(file)) {
        setResumeFiles([file]);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files) as File[];
      if (isCompareMode) {
        const validFiles = selectedFiles.filter(validateFile);
        setResumeFiles((prev) => [...prev, ...validFiles].slice(0, 5));
      } else {
        const file = selectedFiles[0];
        if (validateFile(file)) {
          setResumeFiles([file]);
        }
      }
    }
  };

  const removeFile = (idx: number) => {
    setResumeFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resumeFiles.length === 0) {
      setError("Please upload at least one resume file.");
      return;
    }

    if (isCompareMode) {
      onCompare(resumeFiles, jobDescription);
    } else {
      onAnalyze(resumeFiles[0], jobDescription);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] bg-[#050505] text-white p-6 md:p-12 font-sans flex items-center justify-center">
      {/* Decorative background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00ff8804_1px,transparent_1px),linear-gradient(to_bottom,#00ff8804_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none"></div>
      
      <div className="relative w-full max-w-5xl glass-card-3xl p-6 md:p-10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] border border-white/5 z-10">
        
        {/* Header and Toggle */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 pb-6 border-b border-white/5">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-wide flex items-center gap-3 font-space">
              <Cpu className="h-7 w-7 text-[#00ff88] animate-pulse" />
              <span>ATS ANALYSIS <span className="text-[#00ff88]">STAGE</span></span>
            </h1>
            <p className="text-sm text-white/60 mt-1">
              {demoMode ? "🔴 RUNNING IN DEMO MODE — Click below to perform sample scans" : "Upload candidates and job specifications to launch the scoring grid."}
            </p>
          </div>
          
          {/* Mode Switcher */}
          <div className="flex items-center bg-white/5 border border-white/10 rounded-full p-1 shadow-sm">
            <button
              id="mode-toggle-single"
              type="button"
              onClick={() => {
                setIsCompareMode(false);
                setResumeFiles([]);
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 ${!isCompareMode ? "bg-[#00ff88] text-[#050505] shadow-[0_0_10px_#00ff884d]" : "text-white/60 hover:text-white"}`}
            >
              Single Analyze
            </button>
            <button
              id="mode-toggle-compare"
              type="button"
              onClick={() => {
                setIsCompareMode(true);
                setResumeFiles([]);
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 ${isCompareMode ? "bg-[#00ff88] text-[#050505] shadow-[0_0_10px_#00ff884d]" : "text-white/60 hover:text-white"}`}
            >
              Compare Mode
            </button>
          </div>
        </div>

        {isAnalyzing ? (
          /* LOADING CONTAINER WITH SEQUENTIAL IN-MEMORY STAGES */
          <div className="flex flex-col items-center justify-center py-16 md:py-24 text-center">
            <div className="relative mb-8">
              <div className="w-20 h-20 rounded-full border-2 border-white/5 flex items-center justify-center">
                <RefreshCw className="h-10 w-10 text-[#00ff88] animate-spin" />
              </div>
              <div className="absolute inset-0 rounded-full border border-dashed border-[#00ff88] animate-[ping_2s_infinite]"></div>
            </div>
            
            <h2 className="text-xl font-bold tracking-widest text-[#00ff88] mb-2 font-mono uppercase">
              SCANNING IN PROGRESS
            </h2>
            
            <p className="text-sm text-white/60 max-w-sm mb-4 font-sans">
              Running high-precision text comparisons.
            </p>

            <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-full h-2 overflow-hidden mb-6">
              <motion.div 
                className="bg-gradient-to-r from-[#00ff88] to-[#00c853] h-full"
                animate={{ width: `${((loadingStage + 1) / stages.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>

            <div className="h-6 font-mono text-xs text-[#00ff88] tracking-wider transition-all duration-300 animate-pulse">
              {stages[loadingStage]}
            </div>
          </div>
        ) : (
          /* FORM SUBMISSION CONTAINER */
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* LEFT COLUMN: RESUME UPLOAD BLOCKS */}
            <div className="flex flex-col justify-between space-y-6">
              <div>
                <label className="block text-xs font-bold tracking-widest uppercase text-[#00ff88] mb-3 font-mono">
                  {isCompareMode ? "Upload Resumes (Max 5)" : "Upload Resume File"}
                </label>
                
                {/* Drag and Drop Zone */}
                <div
                  id="dropzone"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${isDragging ? "border-[#00ff88] bg-[#00ff88]/5 shadow-[0_0_20px_rgba(0,255,136,0.15)]" : "border-white/10 hover:border-white/30 bg-white/[0.02] hover:bg-white/[0.04]"}`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    multiple={isCompareMode}
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                  />
                  <UploadCloud className="h-12 w-12 text-[#00ff88] mb-4 animate-bounce" />
                  <p className="text-sm font-bold text-white mb-2 font-space">
                    Drag & Drop File{isCompareMode && "s"} Here
                  </p>
                  <p className="text-xs text-white/50 mb-1 font-sans">
                    Or click to browse file systems
                  </p>
                  <p className="text-[10px] text-[#00ff88a3] font-mono mt-2">
                    Accepted Formats: PDF, DOCX, TXT (Max 10MB)
                  </p>
                </div>
              </div>

              {/* Uploaded File List */}
              {resumeFiles.length > 0 && (
                <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/5 space-y-3">
                  <div className="text-xs font-mono text-white/50 uppercase tracking-wider mb-2">
                    Queued File{resumeFiles.length > 1 ? "s" : ""}:
                  </div>
                  {resumeFiles.map((file, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 shadow-sm text-sm"
                    >
                      <div className="flex items-center space-x-3 overflow-hidden">
                        <FileText className="h-5 w-5 text-[#00ff88] flex-shrink-0" />
                        <span className="truncate text-white font-mono text-xs">{file.name}</span>
                        <span className="text-[10px] text-white/40 font-mono">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="text-[#ff5252] hover:text-[#ff2222] transition-colors p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-[#ff5252]/10 border border-[#ff5252]/30 text-sm text-[#ff5252] font-mono">
                  <AlertCircle className="h-5 w-5 flex-shrink-0 text-[#ff5252]" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: JOB DESCRIPTION */}
            <div className="flex flex-col justify-between">
              <div className="h-full flex flex-col">
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-xs font-bold tracking-widest uppercase text-[#00ff88] font-mono">
                    Job Description / Specs
                  </label>
                  <span className="text-[10px] text-white/40 font-mono">Pasted text used for keyword matching</span>
                </div>
                
                <textarea
                  id="job-desc-textarea"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the target job description here to enable high-fidelity keyword mapping, technical skills overlap reports, and targeted resume optimization..."
                  className="w-full flex-grow h-48 lg:h-full min-h-[220px] bg-white/[0.03] border border-white/10 hover:border-white/20 focus:border-[#00ff88]/80 rounded-2xl p-4 text-sm font-sans text-white focus:outline-none focus:ring-1 focus:ring-[#00ff88]/30 transition-all duration-300 resize-none placeholder-white/20"
                />
              </div>

              {/* Submit trigger button */}
              <button
                id="submit-analysis-btn"
                type="submit"
                disabled={resumeFiles.length === 0}
                className={`mt-6 w-full py-4 rounded-full font-extrabold text-xs tracking-widest uppercase flex items-center justify-center space-x-2 transition-all duration-300 cursor-pointer ${resumeFiles.length > 0 ? "bg-gradient-to-br from-[#00FF88] to-[#00C853] shadow-[0_0_15px_rgba(0,255,136,0.35)] text-black transform hover:-translate-y-0.5" : "bg-white/5 border border-white/10 text-white/30 cursor-not-allowed"}`}
              >
                <span>{isCompareMode ? `Compare ${resumeFiles.length} Candidates` : "Run Diagnostic Scan"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
