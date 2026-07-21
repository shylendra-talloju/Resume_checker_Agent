import express from "express";
import path from "path";
import cors from "cors";
import multer from "multer";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { PDFParse } = require("pdf-parse");
import mammoth from "mammoth";
import { createServer as createViteServer } from "vite";
import { parseLocalResume, analyzeWithGemini } from "./server/atsEngine";
import { AnalysisResponse, CompareResponse } from "./src/types";

// Initialize express app
const app = express();
const PORT = 3000;

// Enable CORS and body parsers
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Set up Multer memory storage (keeps files only in RAM, satisfying the strict no-storage deletion rules)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Helper to extract text from multiple formats
async function extractTextFromFile(file: Express.Multer.File): Promise<string> {
  const mime = file.mimetype;
  const originalname = file.originalname.toLowerCase();

  try {
    if (mime === "application/pdf" || originalname.endsWith(".pdf")) {
      let parser;
      try {
        parser = new PDFParse({ data: file.buffer });
        const textResult = await parser.getText();
        return textResult.text || "";
      } finally {
        if (parser) {
          try {
            await parser.destroy();
          } catch (e) {
            // Ignore destroy errors
          }
        }
      }
    } else if (
      mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      originalname.endsWith(".docx")
    ) {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return result.value || "";
    } else if (mime === "text/plain" || originalname.endsWith(".txt")) {
      return file.buffer.toString("utf-8") || "";
    } else {
      throw new Error("Unsupported file type. Please upload a PDF, DOCX, or TXT file.");
    }
  } catch (error: any) {
    console.error(`Error parsing file ${file.originalname}:`, error);
    throw new Error(`Failed to parse file ${file.originalname}: ${error.message}`);
  }
}

// 1. Single Resume Analysis API Route
app.post("/api/analyze", upload.single("resume"), async (req, res): Promise<any> => {
  try {
    const file = req.file;
    const jobDescription = req.body.jobDescription || "";

    if (!file) {
      return res.status(400).json({ error: "Missing resume file." });
    }

    // Extract text
    const text = await extractTextFromFile(file);
    if (!text.trim()) {
      return res.status(400).json({ error: "Could not extract text from file. Please ensure the file is not empty or corrupted." });
    }

    // Process locally first
    const localResult = parseLocalResume(text, jobDescription);

    // Enrich with Gemini if API Key is available
    const finalResult = await analyzeWithGemini(text, jobDescription, localResult);

    return res.json(finalResult);
  } catch (err: any) {
    console.error("Analysis route error:", err);
    return res.status(500).json({ error: err.message || "An unexpected error occurred during resume analysis." });
  }
});

// 2. Multiple Resume Compare API Route
app.post("/api/compare", upload.array("resumes", 5), async (req, res): Promise<any> => {
  try {
    const files = req.files as Express.Multer.File[];
    const jobDescription = req.body.jobDescription || "";

    if (!files || files.length === 0) {
      return res.status(400).json({ error: "Missing resume files for comparison." });
    }

    const resumesAnalyzed = [];

    for (const file of files) {
      const text = await extractTextFromFile(file);
      const localResult = parseLocalResume(text, jobDescription);
      const finalResult = await analyzeWithGemini(text, jobDescription, localResult);

      resumesAnalyzed.push({
        filename: file.originalname,
        atsScore: finalResult.atsScore,
        matchRate: Math.round(
          ((finalResult.matchedSkills.length + finalResult.matchedKeywords.length) /
            (Math.max(1, finalResult.matchedSkills.length + finalResult.missingSkills.length + finalResult.matchedKeywords.length + finalResult.missingKeywords.length))) *
            100
        ),
        skillsCount: finalResult.resumeInfo.skills.length,
        experienceScore: finalResult.sectionScores.experience,
        educationScore: finalResult.sectionScores.education,
        readingTime: finalResult.readingTime,
        wordCount: finalResult.wordCount,
        matchedSkills: finalResult.matchedSkills,
        missingSkills: finalResult.missingSkills,
        candidateName: finalResult.resumeInfo.name,
        rawAnalysis: finalResult
      });
    }

    // Determine best index
    let bestIndex = 0;
    let highestScore = -1;
    for (let i = 0; i < resumesAnalyzed.length; i++) {
      if (resumesAnalyzed[i].atsScore > highestScore) {
        highestScore = resumesAnalyzed[i].atsScore;
        bestIndex = i;
      }
    }

    // Build metric comparison matrix
    const metrics = [
      { key: "atsScore", name: "ATS Match Score" },
      { key: "matchRate", name: "Keyword Match Rate (%)" },
      { key: "skillsCount", name: "Skills Detected Count" },
      { key: "experienceScore", name: "Experience Alignment Score" },
      { key: "educationScore", name: "Education Section Rating" },
      { key: "wordCount", name: "Total Word Count" }
    ];

    const comparisonMatrix: any[] = metrics.map(m => {
      const row: { [key: string]: string | number } = { metric: m.name };
      resumesAnalyzed.forEach((res, idx) => {
        row[`resume_${idx}`] = (res as any)[m.key];
      });
      return row;
    });

    const comparisonData: CompareResponse = {
      resumes: resumesAnalyzed,
      bestIndex,
      comparisonMatrix
    };

    return res.json(comparisonData);
  } catch (err: any) {
    console.error("Comparison route error:", err);
    return res.status(500).json({ error: err.message || "An unexpected error occurred during resume comparison." });
  }
});

// 3. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// 4. API 404 fallback handler (prevents falling through to Vite/index.html SPA routing)
app.all("/api/*", (req, res) => {
  res.status(404).json({ error: `API route ${req.method} ${req.path} not found.` });
});

// 5. Global Error Handling Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Global express error caught:", err);
  res.status(err.status || err.statusCode || 500).json({
    error: err.message || "An unexpected internal server error occurred."
  });
});

// Vite server development bridging vs static files serving
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Resume Analyzer Pro] Server successfully running at http://localhost:${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error("Failed to start Fullstack Server:", err);
});
