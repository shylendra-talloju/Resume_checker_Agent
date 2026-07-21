import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  ResponsiveContainer, 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell
} from "recharts";
import { 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Copy, 
  Printer, 
  Download, 
  Search, 
  Sparkles, 
  BookOpen, 
  Award, 
  Briefcase, 
  GraduationCap, 
  Check, 
  TrendingUp, 
  User, 
  Globe, 
  BrainCircuit, 
  FileCheck
} from "lucide-react";
import { AnalysisResponse } from "../types";

interface DashboardViewProps {
  data: AnalysisResponse;
  onReset: () => void;
}

export default function DashboardView({ data, onReset }: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "keywords" | "text" | "ai" | "suggestions">("overview");
  const [searchText, setSearchText] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  const {
    resumeInfo,
    atsScore,
    sectionScores,
    matchedSkills,
    missingSkills,
    matchedKeywords,
    missingKeywords,
    grammar,
    readingTime,
    wordCount,
    pages,
    suggestions,
    keywordDensity,
    rawText,
    aiReport
  } = data;

  // Format section scores for Recharts radar
  const radarData = [
    { name: "Summary", score: sectionScores.summary, fullMark: 100 },
    { name: "Skills", score: sectionScores.skills, fullMark: 100 },
    { name: "Experience", score: sectionScores.experience, fullMark: 100 },
    { name: "Education", score: sectionScores.education, fullMark: 100 },
    { name: "Projects", score: sectionScores.projects, fullMark: 100 },
    { name: "Certificates", score: sectionScores.certifications, fullMark: 100 }
  ];

  // Colors for ATS score ranges
  const getScoreColor = (score: number) => {
    if (score >= 90) return "#00FF88"; // Excellent
    if (score >= 75) return "#39FF14"; // Very Good
    if (score >= 60) return "#FFD600"; // Good/Average
    return "#FF5252"; // Needs Improvement
  };

  const getScoreLevelText = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 75) return "Very Good";
    if (score >= 60) return "Good";
    if (score >= 40) return "Average";
    return "Needs Improvement";
  };

  const copyToClipboard = (text: string, indexKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(indexKey);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ats_report_${resumeInfo.name.replace(/\s+/g, "_")}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Safe highlighted text builder based on matched keywords and search input
  const getHighlightedText = () => {
    if (!rawText) return <p className="whitespace-pre-line text-[#b5b5b5]">{rawText}</p>;

    let textBlocks = [rawText];

    // Combine matched keywords and current search word
    const keywordsToHighlight = Array.from(new Set([
      ...matchedKeywords,
      ...(searchText.trim().length > 1 ? [searchText.trim().toLowerCase()] : [])
    ])).filter(k => k.length > 1);

    if (keywordsToHighlight.length === 0) {
      return <p className="whitespace-pre-line text-[#b5b5b5] font-mono text-xs">{rawText}</p>;
    }

    // Build regex
    const sortedKeywords = keywordsToHighlight.sort((a, b) => b.length - a.length);
    const regexPattern = sortedKeywords.map(k => `\\b${k.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`).join("|");
    const regex = new RegExp(`(${regexPattern})`, "gi");

    const parts = rawText.split(regex);

    return (
      <p className="whitespace-pre-wrap text-[#b5b5b5] font-mono text-xs leading-relaxed">
        {parts.map((part, index) => {
          const isMatch = sortedKeywords.some(k => part.toLowerCase() === k);
          const isSearchMatch = searchText.trim().toLowerCase() && part.toLowerCase() === searchText.trim().toLowerCase();
          
          if (isSearchMatch) {
            return (
              <mark key={index} className="bg-[#ffd600] text-[#050505] px-1 rounded font-bold shadow-[0_0_8px_#ffd600b3]">
                {part}
              </mark>
            );
          } else if (isMatch) {
            return (
              <mark key={index} className="bg-[#00ff881a] text-[#00ff88] border border-[#00ff884d] px-1 rounded shadow-[0_0_10px_#00ff881a]">
                {part}
              </mark>
            );
          }
          return part;
        })}
      </p>
    );
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-8 font-sans print:bg-white print:text-black">
      {/* Print stylesheet injected inline */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .print-card {
            border: 1px solid #ddd !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
          }
          .print-text {
            color: black !important;
          }
        }
      `}</style>

      {/* Control bar */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 no-print border-b border-white/5 pb-6">
        <div>
          <button 
            id="back-to-upload-btn"
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/80 hover:text-white hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-all duration-300 mb-2"
          >
            ← Back to Upload
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-wide uppercase font-space">
              DIAGNOSTIC <span className="text-[#00ff88]">PANEL</span>
            </h1>
            <span className="text-[10px] bg-[#00ff881a] border border-[#00ff884d] text-[#00ff88] px-2 py-0.5 rounded-md font-mono">
              ANALYZED
            </span>
          </div>
        </div>

        {/* Download buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            id="btn-print-report"
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-sm cursor-pointer"
          >
            <Printer className="h-4 w-4 text-[#00ff88]" />
            <span>Print Report</span>
          </button>
          <button
            id="btn-download-json"
            onClick={handleDownloadJSON}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-sm cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#00ff88]" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: CANDIDATE ID CARD & CORE DIALS */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Candidate Card */}
          <div className="glass-card p-6 relative overflow-hidden print-card">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#00ff88] rounded-full filter blur-[80px] opacity-[0.06]"></div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-sm flex-shrink-0">
                <User className="h-6 w-6 text-[#00ff88]" />
              </div>
              <div className="overflow-hidden">
                <h2 className="text-lg font-bold text-white truncate print-text font-space">{resumeInfo.name}</h2>
                <p className="text-xs text-[#00ff88] font-mono truncate">{aiReport?.headline || "Technical Professional"}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/5 space-y-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-white/50">Email:</span>
                <span className="font-mono text-white text-[11px] truncate select-all">{resumeInfo.email || "No email parsed"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Phone:</span>
                <span className="font-mono text-white text-[11px] select-all">{resumeInfo.phone || "No phone parsed"}</span>
              </div>
              {resumeInfo.linkedin && (
                <div className="flex justify-between">
                  <span className="text-white/50">LinkedIn:</span>
                  <a href={`https://${resumeInfo.linkedin}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[#00ff88] hover:underline text-[11px] truncate">
                    {resumeInfo.linkedin}
                  </a>
                </div>
              )}
              {resumeInfo.github && (
                <div className="flex justify-between">
                  <span className="text-white/50">GitHub:</span>
                  <a href={`https://${resumeInfo.github}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[#00ff88] hover:underline text-[11px] truncate">
                    {resumeInfo.github}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* ATS Radial Circular Card */}
          <div className="glass-card p-6 text-center flex flex-col items-center justify-center relative print-card">
            <h3 className="text-xs font-bold tracking-widest text-white uppercase font-mono mb-4">
              Overall ATS Score
            </h3>

            {/* Circular Gauge */}
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="88"
                  cy="88"
                  r="72"
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth="12"
                  fill="transparent"
                />
                <motion.circle
                  cx="88"
                  cy="88"
                  r="72"
                  stroke={getScoreColor(atsScore)}
                  strokeWidth="12"
                  fill="transparent"
                  strokeDasharray={452}
                  initial={{ strokeDashoffset: 452 }}
                  animate={{ strokeDashoffset: 452 - (452 * atsScore) / 100 }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-5xl font-black font-mono tracking-tighter" style={{ color: getScoreColor(atsScore) }}>
                  {atsScore}
                </span>
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono mt-1">
                  OF 100 POINTS
                </span>
              </div>
            </div>

            <div className={`mt-4 badge-glass-${atsScore >= 75 ? "success" : atsScore >= 60 ? "warning" : "danger"} flex items-center gap-2`}>
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: getScoreColor(atsScore) }} />
              <span>CLASSIFICATION: <span className="font-bold uppercase">{getScoreLevelText(atsScore)}</span></span>
            </div>
          </div>

          {/* Structural radar comparative */}
          <div className="glass-card p-6 print-card">
            <h3 className="text-xs font-bold tracking-widest text-white uppercase font-mono mb-4">
              Section Alignment Coverage
            </h3>
            <div className="h-60 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#222" />
                  <PolarAngleAxis dataKey="name" stroke="rgba(255,255,255,0.6)" fontSize={10} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#222" fontSize={8} />
                  <Radar
                    name="Coverage"
                    dataKey="score"
                    stroke="#00ff88"
                    fill="#00ff88"
                    fillOpacity={0.15}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: CORE SUMMARY STATS & DETAILED TAB GRID */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Quick Stats Banner Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-subcard p-4 shadow-sm print-card">
              <span className="text-[10px] text-white/50 font-mono uppercase block mb-1">Total Words</span>
              <div className="text-xl font-bold font-mono text-white print-text">{wordCount}</div>
            </div>
            <div className="glass-subcard p-4 shadow-sm print-card">
              <span className="text-[10px] text-white/50 font-mono uppercase block mb-1">Reading Pace</span>
              <div className="text-xl font-bold font-mono text-white print-text flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-[#00ff88]" />
                <span>{readingTime}m</span>
              </div>
            </div>
            <div className="glass-subcard p-4 shadow-sm print-card">
              <span className="text-[10px] text-white/50 font-mono uppercase block mb-1">Index Count</span>
              <div className="text-xl font-bold font-mono text-white print-text">{pages} {pages > 1 ? "Pages" : "Page"}</div>
            </div>
            <div className="glass-subcard p-4 shadow-sm print-card">
              <span className="text-[10px] text-white/50 font-mono uppercase block mb-1">Grammar Score</span>
              <div className="text-xl font-bold font-mono text-[#00ff88] print-text">{grammar.score}/100</div>
            </div>
          </div>

          {/* Navigation Tabs bar */}
          <div className="flex bg-white/5 border border-white/10 rounded-full p-1.5 no-print overflow-x-auto whitespace-nowrap gap-1">
            {(["overview", "keywords", "text", "ai", "suggestions"] as const).map(tab => (
              <button
                key={tab}
                id={`tab-btn-${tab}`}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 text-xs font-extrabold uppercase tracking-widest rounded-full transition-all duration-300 cursor-pointer ${activeTab === tab ? "bg-[#00ff88] text-black shadow-md" : "text-white/60 hover:text-white"}`}
              >
                {tab === "ai" ? "🧠 AI Recommendations" : `${tab} audit`}
              </button>
            ))}
          </div>

          {/* TAB CONTENTS */}
          <div className="glass-card-3xl p-6 md:p-8 min-h-[400px] shadow-sm print-card">
            
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="space-y-8 animate-fadeIn">
                <div>
                  <h3 className="text-lg font-bold mb-3 text-white flex items-center gap-2 print-text">
                    <FileCheck className="h-5 w-5 text-[#00ff88]" />
                    <span>Candidate Executive Overview</span>
                  </h3>
                  <p className="text-[#b5b5b5] text-sm leading-relaxed print-text">
                    {aiReport?.summary || resumeInfo.summary}
                  </p>
                </div>

                {/* Section breakdown comparison progress */}
                <div className="border-t border-[#00ff8812] pt-6">
                  <h4 className="text-xs font-bold tracking-widest text-[#00ff88] font-mono mb-4 uppercase">
                    Section Content Breakdown Ratings
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.entries(sectionScores).map(([key, score]) => (
                      <div key={key} className="p-4 glass-subcard flex flex-col justify-between">
                        <span className="text-xs font-bold uppercase text-white tracking-wide font-mono">{key}</span>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="w-full bg-white/5 rounded-full h-2">
                            <div className="bg-[#00ff88] h-2 rounded-full" style={{ width: `${score}%` }} />
                          </div>
                          <span className="font-mono text-xs text-[#00ff88] font-bold">{score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grammar profile statistics */}
                <div className="border-t border-white/5 pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="glass-subcard p-4">
                    <span className="text-xs font-mono text-white/50 uppercase">Active Verbs Found</span>
                    <p className="text-xl font-bold text-white mt-1">{grammar.actionVerbs.length}</p>
                    <span className="text-[10px] text-[#00ff88]">Spearheaded, built, optimize</span>
                  </div>
                  <div className="glass-subcard p-4">
                    <span className="text-xs font-mono text-white/50 uppercase">Buzzwords Caught</span>
                    <p className="text-xl font-bold text-[#ffd600] mt-1">{grammar.buzzwords.length}</p>
                    <span className="text-[10px] text-[#ffd600]">Synergy, ninja, guru</span>
                  </div>
                  <div className="glass-subcard p-4">
                    <span className="text-xs font-mono text-white/50 uppercase">Long Sentences</span>
                    <p className="text-xl font-bold text-[#ff5252] mt-1">{grammar.longSentencesCount}</p>
                    <span className="text-[10px] text-[#ff5252]">&gt; 25 words (reduces rating)</span>
                  </div>
                </div>
              </div>
            )}

            {/* KEYWORDS TAB */}
            {activeTab === "keywords" && (
              <div className="space-y-8 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Matched Capsule Skills */}
                  <div>
                    <h3 className="text-xs font-bold tracking-widest text-[#00ff88] font-mono uppercase mb-4">
                      Matched Competencies ({matchedSkills.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {matchedSkills.length > 0 ? (
                        matchedSkills.map((sk, i) => (
                          <span key={i} className="px-3.5 py-1.5 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-xs text-[#00ff88] font-mono flex items-center gap-1">
                            <Check className="h-3 w-3" /> {sk}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-[#555] font-mono">No matching skills found.</p>
                      )}
                    </div>
                  </div>

                  {/* Missing Capsule Skills */}
                  <div>
                    <h3 className="text-xs font-bold tracking-widest text-[#ff5252] font-mono uppercase mb-4">
                      Critical Missing Skills ({missingSkills.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {missingSkills.length > 0 ? (
                        missingSkills.map((sk, i) => (
                          <span key={i} className="px-3.5 py-1.5 rounded-full bg-[#ff5252]/10 border border-[#ff5252]/30 text-xs text-[#ff5252] font-mono">
                            ✕ {sk}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-[#00ff88] font-mono">Perfect score! No skills gap found.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Keyword densities chart */}
                <div className="border-t border-white/5 pt-6">
                  <h4 className="text-xs font-bold tracking-widest text-white font-mono mb-4 uppercase">
                    Resume Keyword Density Map (%)
                  </h4>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={keywordDensity} layout="vertical" margin={{ left: 20, right: 20 }}>
                        <XAxis type="number" stroke="#444" fontSize={9} />
                        <YAxis dataKey="keyword" type="category" stroke="rgba(255,255,255,0.6)" fontSize={9} width={80} />
                        <Tooltip contentStyle={{ backgroundColor: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "white" }} />
                        <Bar dataKey="density" fill="#00ff88" radius={[0, 4, 4, 0]}>
                          {keywordDensity.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? "#00ff88" : "#00c853"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* TEXT HIGHLIGHTER TAB */}
            {activeTab === "text" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row justify-between gap-4 no-print">
                  <div className="relative flex-grow">
                    <input
                      type="text"
                      placeholder="Search and isolate any custom term..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 focus:border-[#00ff88]/80 rounded-full pl-10 pr-4 py-2.5 text-xs font-mono text-white focus:outline-none focus:ring-1 focus:ring-[#00ff88]/30"
                    />
                    <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-white/30" />
                  </div>
                </div>

                {/* Scrolled text layout */}
                <div className="bg-black/30 border border-white/5 rounded-2xl p-6 h-96 overflow-y-auto font-mono">
                  {getHighlightedText()}
                </div>
              </div>
            )}

            {/* AI RECOMMENDATIONS TAB */}
            {activeTab === "ai" && (
              <div className="space-y-8 animate-fadeIn">
                <div className="flex items-center gap-2 pb-4 border-b border-white/5">
                  <BrainCircuit className="h-6 w-6 text-[#00ff88] animate-pulse" />
                  <div>
                    <h3 className="font-extrabold text-white font-space">Gemini Neural Recommendations</h3>
                    <p className="text-[10px] text-white/40 font-mono">Custom generative suggestions mapped directly to job details</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Headline Pitch */}
                  <div>
                    <span className="text-xs font-bold font-mono text-[#00ff88] uppercase tracking-wider block mb-2">Recommended Headline Pitch</span>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-sm text-white flex justify-between items-center shadow-sm">
                      <span>{aiReport?.headline || "Experienced Full Stack Software Developer"}</span>
                      <button 
                        onClick={() => copyToClipboard(aiReport?.headline || "Full Stack Developer", "headline")}
                        className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-[#00ff88] cursor-pointer"
                      >
                        {copiedIndex === "headline" ? <Check className="h-4 w-4 text-[#00ff88]" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Improved Bullet points */}
                  <div>
                    <span className="text-xs font-bold font-mono text-[#00ff88] uppercase tracking-wider block mb-2">Optimized Resume Achievements</span>
                    <div className="space-y-3">
                      {aiReport?.improvedBullets ? (
                        aiReport.improvedBullets.map((bullet, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs leading-relaxed text-white/70 flex justify-between gap-4 shadow-sm">
                            <span>{bullet}</span>
                            <button 
                              onClick={() => copyToClipboard(bullet, `bullet_${idx}`)}
                              className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-[#00ff88] flex-shrink-0 self-start cursor-pointer"
                            >
                              {copiedIndex === `bullet_${idx}` ? <Check className="h-4 w-4 text-[#00ff88]" /> : <Copy className="h-4 w-4" />}
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-white/40">
                          Provide a Gemini API key to enable tailored AI achievement bullets.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interview Strategies */}
                  <div>
                    <span className="text-xs font-bold font-mono text-[#00ff88] uppercase tracking-wider block mb-2">Interview Prep Questions</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {aiReport?.interviewTips ? (
                        aiReport.interviewTips.map((tip, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-white/70 font-sans shadow-sm">
                            <span className="text-[#00ff88] font-bold block mb-1">Prep Challenge {idx + 1}:</span>
                            {tip}
                          </div>
                        ))
                      ) : (
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-white/40 col-span-2">
                          Configure your Gemini API key to access tailored interview prep strategies.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUGGESTIONS TAB */}
            {activeTab === "suggestions" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Formatting suggestions */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 shadow-sm">
                    <span className="text-xs font-bold font-mono text-[#00ff88] uppercase tracking-wider block mb-3 font-space">Formatting Suggestions</span>
                    <ul className="space-y-2 text-xs text-white/70 leading-relaxed list-disc pl-4">
                      {suggestions.formatting.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  {/* Competency gaps */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 shadow-sm">
                    <span className="text-xs font-bold font-mono text-[#00ff88] uppercase tracking-wider block mb-3 font-space">Keyword & Vocabulary Revisions</span>
                    <ul className="space-y-2 text-xs text-white/70 leading-relaxed list-disc pl-4">
                      {suggestions.keyword.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  {/* Section analysis advice */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 shadow-sm md:col-span-2">
                    <span className="text-xs font-bold font-mono text-[#00ff88] uppercase tracking-wider block mb-3 font-space">Section and Career Enhancements</span>
                    <ul className="space-y-2 text-xs text-white/70 leading-relaxed list-disc pl-4">
                      {suggestions.section.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
