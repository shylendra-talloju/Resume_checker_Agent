import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Cpu, 
  Terminal, 
  CheckCircle, 
  FileText, 
  Zap, 
  Shield, 
  Sparkles, 
  Eye, 
  ArrowRight,
  TrendingUp,
  Award,
  HelpCircle,
  Code
} from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
  onDemo: () => void;
}

export default function LandingPage({ onStart, onDemo }: LandingPageProps) {
  const [typedText, setTypedText] = useState("");
  const fullText = "Optimize. Match. Conquer.";

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setTypedText(fullText.substring(0, index));
      index++;
      if (index > fullText.length) {
        setTimeout(() => { index = 0; }, 2000); // pause and repeat
      }
    }, 150);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050505] text-white overflow-hidden font-sans">
      {/* Background Mesh Glows */}
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-[#00FF88] opacity-[0.08] rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-50px] right-[-50px] w-[500px] h-[500px] bg-[#39FF14] opacity-[0.04] rounded-full blur-[150px] pointer-events-none"></div>

      {/* Main Container */}
      <div className="relative max-w-7xl mx-auto px-6 py-6 md:py-12 flex flex-col justify-between z-10">
        
        {/* Navigation bar - matching the glass style */}
        <header className="flex justify-between items-center px-6 py-4 glass-header mb-12 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[#00FF88] to-[#00C853] rounded-lg shadow-[0_0_15px_rgba(0,255,136,0.4)] flex items-center justify-center">
              <Cpu className="h-4.5 w-4.5 text-black" />
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-wider text-white">RESUME<span className="text-[#00ff88]"> ANALYZER</span></span>
              <span className="ml-1 text-[9px] px-1 py-0.5 bg-[#00ff881a] border border-[#00ff8833] rounded text-[#00ff88] font-mono">PRO</span>
            </div>
          </div>
          <button 
            id="nav-get-started"
            onClick={onStart}
            className="hidden sm:flex items-center space-x-2 px-5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white/90 text-xs font-semibold transition-all duration-300 hover:text-white"
          >
            <span>Launch Engine</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#00ff88]" />
          </button>
        </header>

        {/* HERO SECTION */}
        <section className="py-12 md:py-24 text-center max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-[#00ff88] mb-6 shadow-sm"
          >
            <Sparkles className="h-3 w-3 animate-spin text-[#00ff88]" />
            <span>GEMINI NEURAL NETWORK POWERED</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 font-space"
          >
            Analyze Your Resume Like a <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00ff88] via-[#39ff14] to-[#00c853] drop-shadow-[0_0_30px_#00ff8833]">Professional ATS</span>
          </motion.h1>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="h-8 font-mono text-[#00ff88] text-lg sm:text-xl font-bold tracking-widest mb-6"
          >
            {typedText}<span className="animate-ping">|</span>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-white/60 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Upload your resume and job description to instantly receive an ATS score, keyword density audit, missing skills analysis, formatting check, and a professional downloadable PDF report.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4"
          >
            <button
              id="hero-analyze-cta"
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-br from-[#00FF88] to-[#00C853] shadow-[0_0_15px_rgba(0,255,136,0.4)] text-black font-extrabold text-sm uppercase tracking-wider transition-all duration-300 transform hover:-translate-y-1 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Analyze Resume</span>
              <Zap className="h-4 w-4 fill-black" />
            </button>
            <button
              id="hero-demo-cta"
              onClick={onDemo}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-sm uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2 hover:shadow-lg cursor-pointer"
            >
              <span>View Demo Mode</span>
              <Eye className="h-4 w-4 text-[#00ff88]" />
            </button>
          </motion.div>
        </section>

        {/* STATS SECTION */}
        <section className="py-12 glass-card-3xl p-8 mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-[#00ff88] drop-shadow-[0_0_10px_#00ff8833] font-space">0.8s</div>
              <p className="text-xs text-white/50 mt-2 font-mono tracking-widest uppercase">EXTRACTION LATENCY</p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white font-space">100%</div>
              <p className="text-xs text-white/50 mt-2 font-mono tracking-widest uppercase">DURABLE CLOUD-FREE</p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-[#39ff14] font-space">14+</div>
              <p className="text-xs text-white/50 mt-2 font-mono tracking-widest uppercase">METRIC DIMENSIONS</p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white font-space">PDF/DOCX</div>
              <p className="text-xs text-white/50 mt-2 font-mono tracking-widest uppercase">ACCEPTED FORMATS</p>
            </div>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section className="py-16">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4 font-space">
              Equipped with <span className="text-[#00ff88]">Enterprise Features</span>
            </h2>
            <p className="text-white/60 text-sm sm:text-base max-w-xl mx-auto">
              Our advanced matching scanner models realistic corporate Applicant Tracking Systems (ATS) to maximize interview rates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-[#101010]/60 backdrop-blur-md border border-white/5 hover:border-white/20 hover:shadow-[0_0_25px_rgba(255,255,255,0.05)] transition-all duration-300 group">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 w-fit mb-6 group-hover:bg-[#00ff88]/10 group-hover:border-[#00ff88]/20 transition-all">
                <FileText className="h-5 w-5 text-[#00ff88]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white font-space">Full Resume Parsing</h3>
              <p className="text-white/60 text-sm leading-relaxed">
                Automatically indexes name, contact coordinates, technical competencies, job milestones, degrees, and certificates instantly.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#101010]/60 backdrop-blur-md border border-white/5 hover:border-white/20 hover:shadow-[0_0_25px_rgba(255,255,255,0.05)] transition-all duration-300 group">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 w-fit mb-6 group-hover:bg-[#00ff88]/10 group-hover:border-[#00ff88]/20 transition-all">
                <CheckCircle className="h-5 w-5 text-[#00ff88]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white font-space">ATS Keyword Density</h3>
              <p className="text-white/60 text-sm leading-relaxed">
                Highlights keyword matching, top occurrences, and computes exact densities to prevent systemic sorting omission.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#101010]/60 backdrop-blur-md border border-white/5 hover:border-white/20 hover:shadow-[0_0_25px_rgba(255,255,255,0.05)] transition-all duration-300 group">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 w-fit mb-6 group-hover:bg-[#00ff88]/10 group-hover:border-[#00ff88]/20 transition-all">
                <Sparkles className="h-5 w-5 text-[#00ff88]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white font-space">Gemini AI Enhancement</h3>
              <p className="text-white/60 text-sm leading-relaxed">
                Enables advanced LLM profiling to generate perfect executive summaries, elevator pitches, and custom interview prep questions.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#101010]/60 backdrop-blur-md border border-white/5 hover:border-white/20 hover:shadow-[0_0_25px_rgba(255,255,255,0.05)] transition-all duration-300 group">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 w-fit mb-6 group-hover:bg-[#00ff88]/10 group-hover:border-[#00ff88]/20 transition-all">
                <Award className="h-5 w-5 text-[#00ff88]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white font-space">Multi-Resume Compare</h3>
              <p className="text-white/60 text-sm leading-relaxed">
                Upload up to 5 resumes simultaneously to identify top candidates, highlight matching metrics, and generate comparative bar charts.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#101010]/60 backdrop-blur-md border border-white/5 hover:border-white/20 hover:shadow-[0_0_25px_rgba(255,255,255,0.05)] transition-all duration-300 group">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 w-fit mb-6 group-hover:bg-[#00ff88]/10 group-hover:border-[#00ff88]/20 transition-all">
                <TrendingUp className="h-5 w-5 text-[#00ff88]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white font-space">Grammar & Passive Voice</h3>
              <p className="text-white/60 text-sm leading-relaxed">
                Detects wordiness, identifies active vs passive speech patterns, flags corporate buzzwords, and measures sentence distribution.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#101010]/60 backdrop-blur-md border border-white/5 hover:border-white/20 hover:shadow-[0_0_25px_rgba(255,255,255,0.05)] transition-all duration-300 group">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 w-fit mb-6 group-hover:bg-[#00ff88]/10 group-hover:border-[#00ff88]/20 transition-all">
                <Shield className="h-5 w-5 text-[#00ff88]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white font-space">Guaranteed Privacy</h3>
              <p className="text-white/60 text-sm leading-relaxed">
                Zero data persistence. Resumes are processed purely in-memory at runtime. Uploaded files are automatically discarded.
              </p>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-16 bg-[#101010]/40 backdrop-blur-md rounded-3xl p-8 md:p-12 border border-white/5">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4 font-space">How the <span className="text-[#00ff88]">ATS Scanner</span> Works</h2>
            <p className="text-white/60 text-sm max-w-xl mx-auto">Optimize your job application readiness in three straightforward steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="text-center relative">
              <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 text-[#00ff88] font-bold text-lg flex items-center justify-center mx-auto mb-6 shadow-sm">1</div>
              <h3 className="text-lg font-bold mb-2 font-space">Upload Files</h3>
              <p className="text-sm text-white/60 max-w-xs mx-auto font-sans">Drag and drop your professional resume alongside the target job post description.</p>
            </div>
            <div className="text-center relative">
              <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 text-[#00ff88] font-bold text-lg flex items-center justify-center mx-auto mb-6 shadow-sm">2</div>
              <h3 className="text-lg font-bold mb-2 font-space">Computational Assessment</h3>
              <p className="text-sm text-white/60 max-w-xs mx-auto font-sans">Our algorithms tokenize content, match key competencies, audit format structures, and perform grammar density metrics.</p>
            </div>
            <div className="text-center relative">
              <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 text-[#00ff88] font-bold text-lg flex items-center justify-center mx-auto mb-6 shadow-sm">3</div>
              <h3 className="text-lg font-bold mb-2 font-space">Iterate & Download</h3>
              <p className="text-sm text-white/60 max-w-xs mx-auto font-sans">Analyze visual radar graphs, copy Gemini resume revisions, and download your polished PDF review.</p>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="py-20 max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4 font-space">Frequently Asked <span className="text-[#00ff88]">Questions</span></h2>
            <p className="text-white/60 text-sm">Everything you need to know about ATS systems and this software.</p>
          </div>

          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-[#101010]/60 backdrop-blur-md border border-white/5">
              <h3 className="text-lg font-bold mb-2 text-white flex items-center gap-2 font-space">
                <HelpCircle className="h-5 w-5 text-[#00ff88] flex-shrink-0" />
                <span>What is an ATS (Applicant Tracking System)?</span>
              </h3>
              <p className="text-sm text-white/60 leading-relaxed pl-7">
                An ATS is a software application used by HR departments to scan, filter, and rank job applications based on resume relevance and matching keywords. Over 95% of Fortune 500 companies utilize an ATS before human reviewers ever look at a resume.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#101010]/60 backdrop-blur-md border border-white/5">
              <h3 className="text-lg font-bold mb-2 text-white flex items-center gap-2 font-space">
                <HelpCircle className="h-5 w-5 text-[#00ff88] flex-shrink-0" />
                <span>Is my uploaded resume data secure?</span>
              </h3>
              <p className="text-sm text-white/60 leading-relaxed pl-7">
                Absolutely. We enforce a zero-retention database policy. Your uploaded document is parsed in temporary server RAM memory buffers and is immediately discarded upon response termination. We do not store any files, personal details, or search histories.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#101010]/60 backdrop-blur-md border border-white/5">
              <h3 className="text-lg font-bold mb-2 text-white flex items-center gap-2 font-space">
                <HelpCircle className="h-5 w-5 text-[#00ff88] flex-shrink-0" />
                <span>Can I use this app without a Gemini AI key?</span>
              </h3>
              <p className="text-sm text-white/60 leading-relaxed pl-7">
                Yes! If the Gemini API key is missing or unset, our software automatically falls back to an incredibly robust, locally compiled algorithmic rule engine. It will still score, parse sections, match keywords, calculate densities, and generate excellent charts.
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-12 mt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-sm text-white/40 gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold tracking-wider text-white">RESUME<span className="text-[#00ff88]"> ANALYZER</span></span>
            <span className="text-xs px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-white font-mono">PRO</span>
          </div>
          <div className="flex space-x-6 text-xs font-mono">
            <span className="hover:text-white cursor-pointer">VERSION 2.4.0</span>
            <span className="hover:text-[#00ff88] cursor-pointer">Security Sandbox</span>
            <span className="hover:text-[#00ff88] cursor-pointer">Local Parsing</span>
          </div>
          <div>
            <p>&copy; 2026 Resume Analyzer Pro. Built with Gemini AI.</p>
          </div>
        </footer>

      </div>
    </div>
  );
}
