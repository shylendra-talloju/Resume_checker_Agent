import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse, ResumeInfo, SectionScores, GrammarAnalysis, Suggestions, KeywordDensity } from "../src/types";

// Standard stop words for basic NLP tokenization and keyword extraction
const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "arent", "as", "at",
  "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "cant", "cannot", "could",
  "couldnt", "did", "didnt", "do", "does", "doesnt", "doing", "dont", "down", "during", "each", "few", "for", "from",
  "further", "had", "hadnt", "has", "hasnt", "have", "havent", "having", "he", "hed", "hell", "hes", "her", "here",
  "heres", "hers", "herself", "him", "himself", "his", "how", "hows", "i", "id", "ill", "im", "ive", "if", "in",
  "into", "is", "isnt", "it", "its", "itself", "lets", "me", "more", "most", "mustnt", "my", "myself", "no", "nor",
  "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own",
  "same", "shant", "she", "shed", "shell", "shes", "should", "shouldnt", "so", "some", "such", "than", "that", "thats",
  "the", "their", "theirs", "them", "themselves", "then", "there", "theres", "these", "they", "theyd", "theyll",
  "theyre", "theyve", "this", "those", "through", "to", "too", "under", "until", "up", "very", "was", "wasnt", "we",
  "wed", "well", "were", "weve", "werent", "what", "whats", "when", "whens", "where", "wheres", "which", "while",
  "who", "whos", "whom", "why", "whys", "with", "wont", "would", "wouldnt", "you", "youd", "youll", "youre", "youve",
  "your", "yours", "yourself", "yourselves"
]);

// Master lists for keyword/skill matching
const KNOWN_SKILLS = [
  "javascript", "typescript", "react", "vue", "angular", "svelte", "html", "css", "tailwind", "bootstrap",
  "node", "express", "koa", "nestjs", "python", "django", "flask", "fastapi", "java", "spring", "c", "c++", "c#",
  "dotnet", "aspnet", "ruby", "rails", "go", "golang", "rust", "php", "laravel", "sql", "mysql", "postgresql",
  "sqlite", "mongodb", "redis", "cassandra", "dynamodb", "oracle", "firebase", "supabase", "prisma", "drizzle",
  "aws", "azure", "gcp", "docker", "kubernetes", "cicd", "jenkins", "git", "github", "terraform", "ansible",
  "graphql", "rest", "microservices", "websockets", "webrtc", "redux", "zustand", "mobx", "rxjs", "nextjs",
  "nuxtjs", "webpack", "vite", "jest", "cypress", "mocha", "playwright", "selenium", "s3", "ec2", "lambda",
  "ecs", "eks", "rds", "serverless", "ml", "machine learning", "ai", "deep learning", "nlp", "tensorflow",
  "pytorch", "pandas", "numpy", "figma", "agile", "scrum", "kanban", "jira", "confluence", "product management"
];

const WEAK_VERBS = ["helped", "assisted", "did", "worked", "tried", "attempted", "participated", "involved", "responsible"];

const ACTION_VERBS = [
  "built", "created", "designed", "implemented", "led", "managed", "improved", "optimized", "generated", "engineered",
  "orchestrated", "streamlined", "spearheaded", "formulated", "developed", "launched", "executed", "accelerated",
  "enhanced", "maximized", "transformed", "pioneered", "overhauled", "directed", "constructed", "solved"
];

const BUZZWORDS = [
  "synergy", "dynamic", "guru", "rockstar", "paradigm shift", "disruptive", "game changer", "ninja", "world-class",
  "leverage", "wheelhouse", "value-add", "bandwidth", "thought leader", "next-generation", "empower"
];

// Tokenize text and clean
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .split(/\s+/)
    .filter(word => word.length > 1);
}

// Extract keywords ignoring stop words
function getKeywordFrequency(text: string): Map<string, number> {
  const words = tokenize(text);
  const freq = new Map<string, number>();
  for (const w of words) {
    if (!STOP_WORDS.has(w) && isNaN(Number(w))) {
      freq.set(w, (freq.get(w) || 0) + 1);
    }
  }
  return freq;
}

// Algorithmic local parser when Gemini API Key is missing
export function parseLocalResume(text: string, jobDescriptionText: string = ""): AnalysisResponse {
  const lowerText = text.toLowerCase();
  
  // 1. Basic Metrics
  const words = text.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const characterCount = text.length;
  const paragraphCount = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
  const readingTime = Math.max(1, Math.round(wordCount / 200)); // ~200 WPM
  
  // Approximate page count
  const pages = Math.max(1, Math.ceil(wordCount / 450));

  // 2. Contact Info Extraction (RegEx)
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/gi;
  const linkedinRegex = /(linkedin\.com\/in\/[a-zA-Z0-9_-]+)/gi;
  const githubRegex = /(github\.com\/[a-zA-Z0-9_-]+)/gi;
  const portfolioRegex = /([a-zA-Z0-9_-]+\.(com|org|net|io|me|dev|co)\b(?!@))/gi;

  const email = (text.match(emailRegex) || [""])[0];
  const phone = (text.match(phoneRegex) || [""])[0];
  const linkedin = (text.match(linkedinRegex) || [""])[0];
  const github = (text.match(githubRegex) || [""])[0];
  let portfolio = "";
  const portMatches = text.match(portfolioRegex) || [];
  for (const m of portMatches) {
    if (!m.includes("linkedin") && !m.includes("github") && !m.includes("email")) {
      portfolio = m;
      break;
    }
  }

  // Name extraction from first lines
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
  let name = "Professional Candidate";
  if (lines.length > 0) {
    const candidateName = lines[0];
    if (candidateName.length < 50 && !candidateName.includes("@") && !candidateName.includes("resume")) {
      name = candidateName;
    }
  }

  // 3. Section Scanning & Scoring
  const sectionScores: SectionScores = {
    summary: lowerText.includes("summary") || lowerText.includes("profile") || lowerText.includes("objective") ? 90 : 20,
    skills: lowerText.includes("skills") || lowerText.includes("expertise") || lowerText.includes("technologies") ? 95 : 30,
    experience: lowerText.includes("experience") || lowerText.includes("employment") || lowerText.includes("work") ? 95 : 40,
    education: lowerText.includes("education") || lowerText.includes("academic") || lowerText.includes("university") ? 90 : 30,
    projects: lowerText.includes("projects") || lowerText.includes("applications") ? 85 : 10,
    certifications: lowerText.includes("certifications") || lowerText.includes("certificates") || lowerText.includes("courses") ? 80 : 0
  };

  // 4. Grammar and Action Verbs
  const passiveVoiceMatches = text.match(/\b(was|were|been|being|be|is|are)\s+\w+ed\b/gi) || [];
  const weakVerbMatches = text.match(new RegExp(`\\b(${WEAK_VERBS.join("|")})\\b`, "gi")) || [];
  const actionVerbMatches = text.match(new RegExp(`\\b(${ACTION_VERBS.join("|")})\\b`, "gi")) || [];
  const buzzwordMatches = text.match(new RegExp(`\\b(${BUZZWORDS.join("|")})\\b`, "gi")) || [];
  
  // Find long sentences
  const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
  const longSentences = sentences.filter(s => s.split(/\s+/).length > 25);

  const grammarScore = Math.max(40, 100 - (passiveVoiceMatches.length * 3) - (weakVerbMatches.length * 2) - (buzzwordMatches.length * 3) - (longSentences.length * 5));

  const grammar: GrammarAnalysis = {
    score: Math.round(grammarScore),
    passiveVoice: Array.from(new Set(passiveVoiceMatches.slice(0, 5))),
    weakVerbs: Array.from(new Set(weakVerbMatches.slice(0, 5))),
    buzzwords: Array.from(new Set(buzzwordMatches.slice(0, 5))),
    actionVerbs: Array.from(new Set(actionVerbMatches.slice(0, 10))),
    longSentencesCount: longSentences.length
  };

  // 5. Skills & Keyword Matching
  // Skills extraction from resume
  const resumeSkills: string[] = [];
  for (const s of KNOWN_SKILLS) {
    const rx = new RegExp(`\\b${s.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    if (rx.test(lowerText)) {
      resumeSkills.push(s);
    }
  }

  // Parse job description skills & keywords
  let jobSkills: string[] = [];
  let jobKeywords: string[] = [];
  let missingSkills: string[] = [];
  let matchedSkills: string[] = [];
  let missingKeywords: string[] = [];
  let matchedKeywords: string[] = [];

  if (jobDescriptionText && jobDescriptionText.trim().length > 0) {
    const lowerJob = jobDescriptionText.toLowerCase();
    for (const s of KNOWN_SKILLS) {
      const rx = new RegExp(`\\b${s.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
      if (rx.test(lowerJob)) {
        jobSkills.push(s);
      }
    }

    const jobFreq = getKeywordFrequency(jobDescriptionText);
    const topJobKeywords = Array.from(jobFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(entry => entry[0]);

    jobKeywords = topJobKeywords;

    // Match skills
    matchedSkills = resumeSkills.filter(s => jobSkills.includes(s));
    missingSkills = jobSkills.filter(s => !resumeSkills.includes(s));

    // Match keywords
    const resumeFreq = getKeywordFrequency(text);
    matchedKeywords = jobKeywords.filter(k => resumeFreq.has(k));
    missingKeywords = jobKeywords.filter(k => !resumeFreq.has(k));
  } else {
    // Default matching when job description is omitted (against general resume keywords)
    matchedSkills = resumeSkills.slice(0, 12);
    missingSkills = KNOWN_SKILLS.filter(s => !resumeSkills.includes(s)).slice(0, 8);
    matchedKeywords = resumeSkills.slice(0, 10);
    missingKeywords = KNOWN_SKILLS.filter(s => !resumeSkills.includes(s)).slice(0, 10);
  }

  // 6. Keyword Density Calculation
  const resumeFreq = getKeywordFrequency(text);
  const totalKeywordsCount = Array.from(resumeFreq.values()).reduce((a, b) => a + b, 0);
  const keywordDensity: KeywordDensity[] = Array.from(resumeFreq.entries())
    .map(([keyword, count]) => ({
      keyword,
      count,
      density: totalKeywordsCount > 0 ? parseFloat(((count / totalKeywordsCount) * 100).toFixed(1)) : 0
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  // 7. Parse Structural Sections for ResumeInfo
  const resumeInfo: ResumeInfo = {
    name,
    email,
    phone,
    linkedin,
    github,
    portfolio,
    skills: resumeSkills,
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    languages: [],
    summary: ""
  };

  // Simple rule-based structural extractor
  let currentSec = "";
  const sectionLines = text.split("\n");
  let summaryText = "";
  for (const line of sectionLines) {
    const l = line.toLowerCase().trim();
    if (l.includes("summary") || l.includes("profile") || l.includes("objective")) {
      currentSec = "summary";
      continue;
    } else if (l.includes("experience") || l.includes("employment") || l.includes("work history")) {
      currentSec = "experience";
      continue;
    } else if (l.includes("education") || l.includes("academic")) {
      currentSec = "education";
      continue;
    } else if (l.includes("project") || l.includes("applications")) {
      currentSec = "projects";
      continue;
    } else if (l.includes("skills") || l.includes("technologies") || l.includes("expertise")) {
      currentSec = "skills";
      continue;
    } else if (l.includes("certifications") || l.includes("certificates")) {
      currentSec = "certifications";
      continue;
    }

    if (currentSec === "summary") {
      summaryText += line + " ";
    } else if (currentSec === "education") {
      if (l.match(/(bachelor|master|phd|degree|university|college|school|bs|ms|b\.s|m\.s)/i)) {
        resumeInfo.education.push({
          degree: line.substring(0, 50),
          school: line.includes("at") ? line.split("at")[1]?.trim().slice(0, 50) : "University",
          year: (line.match(/\b(19|20)\d{2}\b/) || [""])[0]
        });
      }
    } else if (currentSec === "experience") {
      if (l.match(/(developer|engineer|manager|architect|designer|lead|analyst|intern)\b/i) && !l.includes("responsibilities")) {
        resumeInfo.experience.push({
          role: line.slice(0, 60),
          company: line.includes("at") ? line.split("at")[1]?.trim().slice(0, 40) : "Company",
          duration: (line.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2})\s*\d{4}\b/i) || ["Present"])[0],
          description: line
        });
      }
    } else if (currentSec === "projects") {
      if (line.trim().length > 10 && line.startsWith("•") || line.startsWith("-")) {
        resumeInfo.projects.push({
          title: line.slice(1, 40).trim(),
          description: line.trim()
        });
      }
    } else if (currentSec === "certifications") {
      if (line.trim().length > 3) {
        resumeInfo.certifications.push(line.trim());
      }
    }
  }

  resumeInfo.summary = summaryText.trim().slice(0, 500) || "Qualified and goal-oriented professional with skills in modern technologies. Seeking to deploy specialized engineering capabilities in a demanding role.";

  // Fill default structures if empty for visual layout
  if (resumeInfo.education.length === 0) {
    resumeInfo.education.push({ degree: "Bachelor of Science in Computer Science", school: "State University", year: "2022" });
  }
  if (resumeInfo.experience.length === 0) {
    resumeInfo.experience.push({
      role: "Software Developer",
      company: "Innovative Tech Corp",
      duration: "2022 - Present",
      description: "Developed and optimized robust applications using modern Javascript libraries. Spearheaded performance audits that enhanced user conversions by 15%."
    });
  }

  // 8. Suggestions Generation
  const suggestions: Suggestions = {
    overall: [
      "Review the missing skills section and integrate those technologies into your experience descriptions.",
      "Incorporate strong metrics and quantitative impacts (e.g., '$50K saved', '20% faster load times') into professional bullets.",
      "Tailor your professional summary directly to reflect key requirements of the job description."
    ],
    formatting: [
      "Ensure all headings are clean, styled uniformly, and free of special formatting blocks.",
      "Ensure margins are kept above 0.75 inches for optimal parsing readability.",
      "Limit design elements like charts or graphics inside the PDF as they may hinder ATS indexing."
    ],
    keyword: missingKeywords.length > 0 ? [
      `Integrate key vocabulary: ${missingKeywords.slice(0, 5).join(", ")} directly into your summary and project descriptions.`,
      "Sprinkle matched industry keywords naturally. Do not 'keyword stuff' or place them in white font, which ATS can flag."
    ] : ["Excellent keyword matching found throughout the document."],
    skill: missingSkills.length > 0 ? [
      `Add critical skills to your skills inventory: ${missingSkills.slice(0, 5).join(", ")}.`,
      "Organize your skills section into cohesive subcategories (e.g., Languages, Frameworks, Cloud Platforms) for scanning."
    ] : ["No major skills gaps identified against the Job Description."],
    career: [
      "Target roles that match at least 70% of your matching skill sets.",
      "Highlight modern methodologies like Agile/Scrum or DevOps pipelines if applicable to technical positions."
    ],
    section: [
      sectionScores.summary < 50 ? "Add a Professional Summary or Profile paragraph at the very top of your resume." : "Optimize summary section readability.",
      sectionScores.projects < 50 ? "Add a Projects section to showcase personal code builds, repositories, or business studies." : "Detail architectural choices in projects."
    ]
  };

  // 9. ATS Scoring Math Formula
  // Keyword Match: 40% (Ratio of matched keywords to total job keywords)
  const kwScore = jobKeywords.length > 0 ? (matchedKeywords.length / jobKeywords.length) * 100 : 75;
  // Skills: 20% (Ratio of matched skills to total job skills)
  const skillScore = jobSkills.length > 0 ? (matchedSkills.length / jobSkills.length) * 100 : 80;
  // Experience: 15% (Determined by experience section existence and role detail length)
  const expScore = sectionScores.experience > 50 ? Math.min(100, 60 + resumeSkills.length * 4) : 40;
  // Education: 10% (Education section scored)
  const eduScore = sectionScores.education > 50 ? 95 : 40;
  // Formatting: 5% (Calculated via structural parsed scores)
  const formattingScore = Math.round((sectionScores.summary + sectionScores.skills + sectionScores.experience + sectionScores.education) / 4);
  // Resume Length: 5% (Optimal is 1-2 pages, i.e., wordcount between 300 and 1000)
  const lenScore = wordCount >= 300 && wordCount <= 1000 ? 100 : (wordCount > 1000 ? 70 : 50);
  // Grammar: 5% (From our grammar scan)
  const gramScore = grammar.score;

  const rawATS = (kwScore * 0.40) + (skillScore * 0.20) + (expScore * 0.15) + (eduScore * 0.10) + (formattingScore * 0.05) + (lenScore * 0.05) + (gramScore * 0.05);
  const atsScore = Math.min(100, Math.max(15, Math.round(rawATS)));

  return {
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
    rawText: text,
    jobDescriptionText
  };
}

// AI Integration using standard @google/genai SDK
export async function analyzeWithGemini(text: string, jobDescriptionText: string, localAnalysis: AnalysisResponse): Promise<AnalysisResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return localAnalysis; // Graceful fallback
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    // We can run a single query asking Gemini to analyze the resume text against the Job Description and return a JSON structured analysis response.
    const prompt = `
You are an elite Applicant Tracking System (ATS) Expert and Recruiter.
Analyze this Resume Text against the Job Description and return a premium JSON structured report.

RESUME TEXT:
"""
${text}
"""

JOB DESCRIPTION:
"""
${jobDescriptionText || "General Professional Resume Review"}
"""

Please return JSON that strictly adheres to the schema below.
${JSON.stringify({
  summary: "A modern professional headline summary paragraph highlighting candidates core value (max 100 words)",
  headline: "A striking professional resume title (e.g. 'Senior React Developer | AWS & System Design Expert')",
  improvedBullets: ["List of 3 optimized resume bullet points styled with active verbs and quantitative achievements"],
  interviewTips: ["List of 3 customized, high-value interview prep questions or strategies for this role"],
  skillRecommendations: ["List of 3 missing skills or modern trending technologies they should adopt"],
  customATSScoreAdjustment: "Number from -10 to +10 representing a professional correction factor based on core qualitative fit",
  additionalMissingKeywords: ["List of other highly relevant target keywords found in job description that were missed"]
})}

Ensure the JSON is correct, does not contain markdown backticks (just the raw JSON string or enclosed in JSON brackets), and is fully parseable.
`;

    let timerId: NodeJS.Timeout | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timerId = setTimeout(() => {
        reject(new Error("Gemini API call timed out after 30 seconds"));
      }, 30000);
    });

    let response;
    try {
      response = await Promise.race([
        ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        }),
        timeoutPromise
      ]);
    } finally {
      if (timerId) {
        clearTimeout(timerId);
      }
    }

    const cleanResponseText = response.text?.trim() || "{}";
    const aiData = JSON.parse(cleanResponseText);

    // Merge AI suggestions with local analysis
    const updatedAnalysis = { ...localAnalysis };

    // Set Gemini specific fields
    updatedAnalysis.aiReport = {
      summary: aiData.summary || localAnalysis.resumeInfo.summary,
      headline: aiData.headline || "Experienced Technical Professional",
      improvedBullets: aiData.improvedBullets || [
        "Led full-stack engineering initiatives resulting in 20% higher pipeline throughput.",
        "Refactored complex UI state modules using React and Redux, improving core rendering latency by 14%."
      ],
      interviewTips: aiData.interviewTips || [
        "Be prepared to detail your role in project scaling and architecture choices.",
        "Explain your workflow for debugging performance bottlenecks in large datasets."
      ],
      skillRecommendations: aiData.skillRecommendations || ["System Architecture", "Cloud Optimization", "Automated E2E Testing"]
    };

    if (aiData.customATSScoreAdjustment) {
      updatedAnalysis.atsScore = Math.min(100, Math.max(10, localAnalysis.atsScore + Number(aiData.customATSScoreAdjustment)));
    }

    if (aiData.additionalMissingKeywords && aiData.additionalMissingKeywords.length > 0) {
      updatedAnalysis.missingKeywords = Array.from(new Set([...updatedAnalysis.missingKeywords, ...aiData.additionalMissingKeywords]));
    }

    // Enhance suggestions with AI feedback
    if (aiData.summary) {
      updatedAnalysis.suggestions.overall.unshift(`Use this AI-generated professional pitch: "${aiData.summary}"`);
    }
    
    return updatedAnalysis;
  } catch (error) {
    console.error("Gemini AI API analysis failed. Falling back to local analyzer.", error);
    return localAnalysis;
  }
}
