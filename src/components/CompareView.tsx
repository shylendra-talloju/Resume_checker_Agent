import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  Cell
} from "recharts";
import { 
  Award, 
  Check, 
  TrendingUp, 
  Cpu, 
  FileText, 
  CornerDownRight, 
  CheckCircle, 
  Users, 
  XCircle,
  HelpCircle,
  Clock
} from "lucide-react";
import { CompareResponse } from "../types";

interface CompareViewProps {
  data: CompareResponse;
  onReset: () => void;
}

export default function CompareView({ data, onReset }: CompareViewProps) {
  const [activeResumeIdx, setActiveResumeIdx] = useState<number>(data.bestIndex);

  const { resumes, bestIndex, comparisonMatrix } = data;
  const bestResume = resumes[bestIndex];

  // Re-map charting data for Recharts comparative view
  const chartData = resumes.map(r => ({
    name: r.candidateName || r.filename.split(".")[0],
    Score: r.atsScore,
    Keywords: r.matchRate,
    Skills: r.matchedSkills.length
  }));

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-8 font-sans">
      
      {/* Control bar */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 border-b border-white/5 pb-6">
        <div>
          <button 
            id="compare-back-btn"
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/80 hover:text-white hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-all duration-300 mb-2 cursor-pointer"
          >
            ← New Comparison
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-wide uppercase font-space">
              COMPARE <span className="text-[#00ff88]">MATRIX</span>
            </h1>
            <span className="text-[10px] bg-[#00ff881a] border border-[#00ff884d] text-[#00ff88] px-2 py-0.5 rounded-md font-mono">
              {resumes.length} CANDIDATES
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* TOP ROW: WINNER CARD ANNOUNCEMENT */}
        <div className="lg:col-span-12">
          <div className="glass-card-3xl border-2 border-[#00ff88] p-6 md:p-8 relative overflow-hidden shadow-[0_0_40px_rgba(0,255,136,0.15)]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#00ff88] rounded-full filter blur-[150px] opacity-[0.08]"></div>
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-2xl bg-[#00ff88]/10 border-2 border-[#00ff88] flex items-center justify-center shadow-[0_0_20px_rgba(0,255,136,0.3)] animate-pulse flex-shrink-0">
                  <Award className="h-9 w-9 text-[#00ff88]" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold tracking-widest text-[#00ff88] uppercase block mb-1">
                    TOP RANKED CANDIDATE
                  </span>
                  <h2 className="text-2xl font-black text-white tracking-wide font-space">
                    {bestResume.candidateName}
                  </h2>
                  <p className="text-sm text-white/60 mt-1 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#00ff88]" />
                    <span>File matched: <span className="font-mono text-white text-xs">{bestResume.filename}</span></span>
                  </p>
                </div>
              </div>

              {/* Big circular score badge */}
              <div className="flex items-center gap-6 self-end md:self-auto">
                <div className="text-right">
                  <span className="text-[10px] text-white/50 font-mono block uppercase">ATS Score</span>
                  <div className="text-4xl font-black font-mono text-[#00ff88] drop-shadow-[0_0_10px_rgba(0,255,136,0.4)]">
                    {bestResume.atsScore} <span className="text-xs text-white/50 font-normal">pts</span>
                  </div>
                </div>
                <div className="text-right border-l border-white/10 pl-6">
                  <span className="text-[10px] text-white/50 font-mono block uppercase">Match overlap</span>
                  <div className="text-4xl font-black font-mono text-white">
                    {bestResume.matchRate}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE LEFT: CHART COMPARISON */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Comparative Bar Chart Card */}
          <div className="glass-card-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold tracking-widest text-white uppercase font-mono mb-6">
              Candidate Metric Evaluation Comparison
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "white" }} />
                  <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.7)" }} />
                  <Bar dataKey="Score" name="ATS Score (0-100)" fill="#00ff88" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Keywords" name="Keyword Overlap (%)" fill="#00c853" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Matrix comparative Grid */}
          <div className="glass-card-3xl p-6 shadow-sm overflow-x-auto">
            <h3 className="text-xs font-bold tracking-widest text-white uppercase font-mono mb-6">
              Comparison Metric Grid
            </h3>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="py-3 text-xs font-mono text-white/50 uppercase">Evaluations</th>
                  {resumes.map((res, idx) => (
                    <th key={idx} className="py-3 px-4 text-xs font-mono text-white font-bold uppercase truncate max-w-[150px]">
                      {res.candidateName || `Resume ${idx + 1}`}
                      {idx === bestIndex && <span className="ml-1 text-[9px] text-[#00ff88] font-bold">(Winner)</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {comparisonMatrix.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-4 text-white/70 font-sans font-medium">{row.metric}</td>
                    {resumes.map((_, rIdx) => {
                      const val = row[`resume_${rIdx}`];
                      const isWinnerMetric = rIdx === bestIndex;
                      return (
                        <td key={rIdx} className={`py-4 px-4 font-mono text-sm ${isWinnerMetric ? "text-[#00ff88] font-bold" : "text-white"}`}>
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>

        {/* MIDDLE RIGHT: CANDIDATE TABS DETAILED SPEC */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass-card-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold tracking-widest text-white uppercase font-mono mb-4">
              Select Candidate Breakdown
            </h3>
            
            {/* Selection capsules */}
            <div className="flex flex-col gap-2.5 mb-6">
              {resumes.map((res, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveResumeIdx(idx)}
                  className={`p-3.5 rounded-2xl text-left border transition-all duration-300 relative cursor-pointer ${activeResumeIdx === idx ? "bg-[#00ff88]/10 border-[#00ff88] shadow-[0_0_15px_rgba(0,255,136,0.15)]" : "bg-white/[0.02] border-white/10 hover:border-white/20"}`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs truncate max-w-[180px] font-space">{res.candidateName}</span>
                    <span className="font-mono text-xs text-[#00ff88] font-bold">{res.atsScore} pts</span>
                  </div>
                  <span className="text-[10px] text-white/50 font-mono mt-1 block truncate">{res.filename}</span>
                </button>
              ))}
            </div>

            {/* Selected candidate specifications breakdown */}
            <div className="bg-black/30 rounded-2xl p-5 border border-white/5">
              <h4 className="text-[10px] font-bold tracking-widest text-[#00ff88] font-mono mb-4 uppercase">
                Skills Matched ({resumes[activeResumeIdx].matchedSkills.length})
              </h4>
              <div className="flex flex-wrap gap-1.5 mb-6">
                {resumes[activeResumeIdx].matchedSkills.length > 0 ? (
                  resumes[activeResumeIdx].matchedSkills.slice(0, 10).map((sk, i) => (
                    <span key={i} className="text-[10px] font-mono px-2.5 py-1 rounded bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88]">
                      {sk}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-white/30 font-mono">No matching skills</span>
                )}
              </div>

              <h4 className="text-[10px] font-bold tracking-widest text-[#ff5252] font-mono mb-4 uppercase">
                Skills Gaps ({resumes[activeResumeIdx].missingSkills.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {resumes[activeResumeIdx].missingSkills.length > 0 ? (
                  resumes[activeResumeIdx].missingSkills.slice(0, 10).map((sk, i) => (
                    <span key={i} className="text-[10px] font-mono px-2.5 py-1 rounded bg-[#ff5252]/10 border border-[#ff5252]/30 text-[#ff5252]">
                      {sk}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-[#00ff88] font-mono">Perfect fit</span>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
