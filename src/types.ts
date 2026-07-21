export interface ResumeInfo {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string;
  skills: string[];
  education: {
    degree: string;
    school: string;
    year: string;
  }[];
  experience: {
    role: string;
    company: string;
    duration: string;
    description: string;
  }[];
  projects: {
    title: string;
    description: string;
  }[];
  certifications: string[];
  languages: string[];
  summary: string;
}

export interface SectionScores {
  summary: number;
  skills: number;
  experience: number;
  education: number;
  projects: number;
  certifications: number;
}

export interface GrammarAnalysis {
  score: number;
  passiveVoice: string[];
  weakVerbs: string[];
  buzzwords: string[];
  actionVerbs: string[];
  longSentencesCount: number;
}

export interface Suggestions {
  overall: string[];
  formatting: string[];
  keyword: string[];
  skill: string[];
  career: string[];
  section: string[];
}

export interface ChartDataPoint {
  name: string;
  score: number;
  fullMark: number;
}

export interface KeywordDensity {
  keyword: string;
  count: number;
  density: number; // percentage
}

export interface AnalysisResponse {
  resumeInfo: ResumeInfo;
  atsScore: number;
  sectionScores: SectionScores;
  matchedSkills: string[];
  missingSkills: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  grammar: GrammarAnalysis;
  readingTime: number;
  wordCount: number;
  pages: number;
  suggestions: Suggestions;
  keywordDensity: KeywordDensity[];
  rawText: string;
  jobDescriptionText?: string;
  aiReport?: {
    summary?: string;
    headline?: string;
    improvedBullets?: string[];
    interviewTips?: string[];
    skillRecommendations?: string[];
  };
}

export interface CompareResponse {
  resumes: {
    filename: string;
    atsScore: number;
    matchRate: number;
    skillsCount: number;
    experienceScore: number;
    educationScore: number;
    readingTime: number;
    wordCount: number;
    matchedSkills: string[];
    missingSkills: string[];
    candidateName: string;
    rawAnalysis: AnalysisResponse;
  }[];
  bestIndex: number;
  comparisonMatrix: {
    metric: string;
    [key: string]: string | number;
  }[];
}
