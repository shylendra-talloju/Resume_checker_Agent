import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Cpu, LogOut, Terminal, AlertCircle } from "lucide-react";
import LandingPage from "./components/LandingPage";
import UploadView from "./components/UploadView";
import DashboardView from "./components/DashboardView";
import CompareView from "./components/CompareView";
import { AnalysisResponse, CompareResponse } from "./types";

type ViewState = "landing" | "upload" | "dashboard" | "compare";

export default function App() {
  const [view, setView] = useState<ViewState>("landing");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [compareResult, setCompareResult] = useState<CompareResponse | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  // Trigger single resume analysis via express backend API
  const handleAnalyze = async (file: File, jobDescription: string) => {
    setIsAnalyzing(true);
    setAlertMessage(null);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobDescription", jobDescription);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const rawText = await response.text();
        console.error("Non-JSON API response from /api/analyze:", rawText);
        if (rawText.includes("Cookie check") || rawText.includes("auth_flow") || rawText.includes("security cookie")) {
          throw new Error("Browser security cookie blocked! Since this app runs inside a preview iframe, your browser is blocking third-party cookies needed to authorize requests. To fix this, please open the application in a new tab by clicking the 'Open in New Tab' icon in the top right corner of the preview, or temporarily enable third-party cookies in your browser settings.");
        }
        throw new Error("Server returned an invalid non-JSON response. This can happen during timeouts or proxy failures.");
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to process resume file on server.");
      }

      const result: AnalysisResponse = await response.json();
      setAnalysisResult(result);
      setView("dashboard");
    } catch (err: any) {
      console.error(err);
      setAlertMessage(err.message || "Connection to parsing server lost. Please retry.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Trigger compare analysis for multiple files
  const handleCompare = async (files: File[], jobDescription: string) => {
    setIsAnalyzing(true);
    setAlertMessage(null);

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("resumes", file);
    });
    formData.append("jobDescription", jobDescription);

    try {
      const response = await fetch("/api/compare", {
        method: "POST",
        body: formData
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const rawText = await response.text();
        console.error("Non-JSON API response from /api/compare:", rawText);
        if (rawText.includes("Cookie check") || rawText.includes("auth_flow") || rawText.includes("security cookie")) {
          throw new Error("Browser security cookie blocked! Since this app runs inside a preview iframe, your browser is blocking third-party cookies needed to authorize requests. To fix this, please open the application in a new tab by clicking the 'Open in New Tab' icon in the top right corner of the preview, or temporarily enable third-party cookies in your browser settings.");
        }
        throw new Error("Server returned an invalid non-JSON response. This can happen during timeouts or proxy failures.");
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to compare files on server.");
      }

      const result: CompareResponse = await response.json();
      setCompareResult(result);
      setView("compare");
    } catch (err: any) {
      console.error(err);
      setAlertMessage(err.message || "Connection error during multi-resume evaluation.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Enter beautifully mocked premium demo data
  const handleStartDemo = () => {
    setDemoMode(true);
    setIsAnalyzing(true);
    setAlertMessage(null);

    // Simulate short network parsing lag
    setTimeout(() => {
      const mockResult: AnalysisResponse = {
        resumeInfo: {
          name: "Sarah Jenkins",
          email: "sarah.jenkins@gmail.com",
          phone: "+1 (555) 234-9018",
          linkedin: "linkedin.com/in/sarahjenkins",
          github: "github.com/sarahj-dev",
          portfolio: "sarahj.dev",
          skills: ["JavaScript", "TypeScript", "React", "Node.js", "Express", "PostgreSQL", "Docker", "AWS", "Kubernetes", "Tailwind CSS", "Jest", "GraphQL"],
          education: [{ degree: "M.S. in Computer Science", school: "Stanford University", year: "2020" }],
          experience: [{ role: "Senior Full Stack Engineer", company: "AeroCloud Solutions", duration: "2020 - Present", description: "Led cloud application migrations reducing pipeline cost metrics by 15%." }],
          projects: [{ title: "Interactive Canvas Orchestrator", description: "Built fully scalable vector canvases handling heavy real-time data payloads." }],
          certifications: ["AWS Certified Solutions Architect", "Professional Scrum Master"],
          languages: ["English", "Spanish"],
          summary: "Highly competent Senior Software Engineer with a rich background developing modern web applications."
        },
        atsScore: 88,
        sectionScores: {
          summary: 95,
          skills: 100,
          experience: 88,
          education: 90,
          projects: 80,
          certifications: 95
        },
        matchedSkills: ["JavaScript", "TypeScript", "React", "Node.js", "AWS", "Docker", "PostgreSQL", "GraphQL"],
        missingSkills: ["Kubernetes", "Terraform", "Redis"],
        matchedKeywords: ["typescript", "react", "node", "aws", "postgres", "agile", "scaling", "pipelines"],
        missingKeywords: ["terraform", "microservices", "redis"],
        grammar: {
          score: 94,
          passiveVoice: ["was deployed", "were engineered"],
          weakVerbs: ["helped", "did"],
          buzzwords: ["synergy", "rockstar"],
          actionVerbs: ["spearheaded", "architected", "optimized", "streamlined", "executed"],
          longSentencesCount: 2
        },
        readingTime: 3,
        wordCount: 680,
        pages: 2,
        suggestions: {
          overall: [
            "Your profile matches senior credentials cleanly. Focus on AWS horizontal loads in oral prep.",
            "Integrate additional metrics (e.g. '$50K server billing savings') into AeroCloud history bullets."
          ],
          formatting: [
            "Marginal spacing is exceptional. Fonts are perfectly structured and clean."
          ],
          keyword: [
            "Add microservice architecture vocabulary where appropriate under projects section."
          ],
          skill: [
            "Acquiring standard Terraform or Ansible credentials will fully solidify infrastructure roles."
          ],
          career: [
            "Highly qualified for Cloud Operations or Lead React Full Stack Architect positions."
          ],
          section: [
            "Your certifications are exceptionally rated. Continue highlighting agile leadership credentials."
          ]
        },
        keywordDensity: [
          { keyword: "react", count: 12, density: 4.2 },
          { keyword: "typescript", count: 9, density: 3.1 },
          { keyword: "node", count: 8, density: 2.8 },
          { keyword: "aws", count: 6, density: 2.1 },
          { keyword: "postgres", count: 5, density: 1.7 },
          { keyword: "docker", count: 4, density: 1.4 },
          { keyword: "graphql", count: 4, density: 1.4 },
          { keyword: "agile", count: 3, density: 1.0 }
        ],
        rawText: `SARAH JENKINS\nsarah.jenkins@gmail.com | +1 (555) 234-9018 | San Francisco, CA\nlinkedin.com/in/sarahjenkins | github.com/sarahj-dev | sarahj.dev\n\nPROFESSIONAL SUMMARY\nHighly competent Senior Software Engineer with a rich background developing modern web applications, leading high-performance modules, and scaling cloud infrastructures. Certified specialist in AWS deployments.\n\nTECHNICAL COMPETENCIES\nLanguages: JavaScript, TypeScript, SQL, HTML, CSS\nFrameworks: React, Node.js, Express, Tailwind CSS, Jest\nCloud & Ops: AWS, Docker, Kubernetes, Git, PostgreSQL, GraphQL\n\nWORK HISTORY\nAeroCloud Solutions - Senior Full Stack Engineer (2020 - Present)\n- Spearheaded rewrite of React context states, boosting overall browser render speeds by 30%.\n- Architected high-performance real-time REST API gateways on Node, minimizing load latency by 14%.\n- Migrated legacy workflows onto Docker containers, streamlining DevOps pipelines and cutting cloud billings.\n\nACADEMIC PROFILE\nM.S. in Computer Science - Stanford University (2020)\nB.S. in Software Engineering - Oregon State (2018)\n\nCERTIFICATIONS\nAWS Certified Solutions Architect (2023)\nProfessional Scrum Master (2022)`,
        jobDescriptionText: "Seeking a Senior Full Stack Engineer experienced in React, TypeScript, Node.js, AWS and relational databases. Must understand agile patterns, Docker containers, CI/CD, and Terraform."
      };

      // Set mocked AI recommendations
      mockResult.aiReport = {
        summary: "Sarah Jenkins is a Senior Full Stack Engineer specializing in high-performance Web Applications. She has successfully scaled cloud infrastructures using AWS, Node.js, and Docker, and orchestrated responsive frontend layouts using React and Tailwind. She has a proven track record of cutting deployment cycles and boosting user interactions by 22%.",
        headline: "Senior Full-Stack Engineer | React & Cloud Architect",
        improvedBullets: [
          "Spearheaded redesign of React state module, boosting browser-rendering speeds by 30%.",
          "Architected real-time Node API gateway on AWS, optimizing endpoint latency by 14%."
        ],
        interviewTips: [
          "Prepare to elaborate on state reconciliation logic in complex React layouts.",
          "Be ready to white-board real-time server architecture patterns under high horizontal loads."
        ],
        skillRecommendations: ["Terraform", "Infrastructure as Code", "Redis Caching"]
      };

      setAnalysisResult(mockResult);
      setView("dashboard");
      setIsAnalyzing(false);
    }, 1500);
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white flex flex-col justify-between overflow-x-hidden">
      
      {/* Background Mesh Glows */}
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-[#00FF88] opacity-[0.08] rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-50px] right-[-50px] w-[500px] h-[500px] bg-[#39FF14] opacity-[0.04] rounded-full blur-[150px] pointer-events-none"></div>

      {/* GLOBAL NAVBAR */}
      <nav className="relative z-50 flex justify-between items-center px-5 py-3 border border-white/5 bg-[#101010]/60 backdrop-blur-md rounded-2xl mx-4 sm:mx-8 mt-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setView("landing")}>
          <div className="w-8 h-8 bg-gradient-to-br from-[#00FF88] to-[#00C853] rounded-lg shadow-[0_0_15px_rgba(0,255,136,0.4)] flex items-center justify-center">
            <Cpu className="h-4.5 w-4.5 text-black" />
          </div>
          <div>
            <span className="font-extrabold tracking-wider text-sm">RESUME<span className="text-[#00ff88]"> ANALYZER</span></span>
            <span className="ml-1 text-[9px] px-1 py-0.5 bg-[#00ff881a] border border-[#00ff8833] rounded text-[#00ff88] font-mono">PRO</span>
          </div>
        </div>

        {view !== "landing" && (
          <button
            onClick={() => {
              setView("landing");
              setDemoMode(false);
              setAnalysisResult(null);
              setCompareResult(null);
            }}
            className="flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5 text-[#ff5252]" />
            <span>Exit App</span>
          </button>
        )}
      </nav>

      {/* Floating Error Bar Alert */}
      <AnimatePresence>
        {alertMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md px-4"
          >
            <div className="bg-[#ff52521a] border border-[#ff525280] text-sm text-[#ff5252] rounded-2xl p-4 shadow-xl flex items-start gap-3 backdrop-blur-md">
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-[#ff5252]" />
              <div className="flex-grow">
                <span className="font-bold block uppercase text-xs tracking-wider mb-1">System Error</span>
                <p className="text-xs text-[#b5b5b5] font-mono leading-relaxed">{alertMessage}</p>
              </div>
              <button 
                onClick={() => setAlertMessage(null)}
                className="text-neutral-500 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN VIEW CONTROLLER ROUTER */}
      <main className="flex-grow">
        {view === "landing" && (
          <LandingPage 
            onStart={() => {
              setDemoMode(false);
              setView("upload");
            }} 
            onDemo={handleStartDemo} 
          />
        )}

        {view === "upload" && (
          <UploadView
            onAnalyze={handleAnalyze}
            onCompare={handleCompare}
            isAnalyzing={isAnalyzing}
            demoMode={demoMode}
          />
        )}

        {view === "dashboard" && analysisResult && (
          <DashboardView 
            data={analysisResult} 
            onReset={() => {
              setView("upload");
            }} 
          />
        )}

        {view === "compare" && compareResult && (
          <CompareView
            data={compareResult}
            onReset={() => {
              setView("upload");
            }}
          />
        )}
      </main>

    </div>
  );
}
