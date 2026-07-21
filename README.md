# Resume Analyzer Pro

An enterprise-grade, high-fidelity Applicant Tracking System (ATS) Resume Analyzer and Optimization Platform. Built with a full-stack architecture using **React 19**, **Express.js**, and integrated with **Google Gemini AI Neural Models**.

It evaluates resumes against target job descriptions in real-time, delivering custom matched competencies charts, keyword density mapping, formatting checklists, active/passive grammar metrics, side-by-side multiple candidate comparison matrices, and fully-styled vector print report downloads.

---

## 🚀 Key Features

*   **Durable Cloud-Free Sandbox**: Under strict privacy compliance, files are processed purely in temporary RAM memory buffers. No databases, logins, or cloud storages are utilized.
*   **ATS Scoring Engine**: Matches credentials and keywords using a mathematically-modeled weight pipeline:
    *   *Keyword Match (40%)*, *Skill Matching (20%)*, *Milestone Experience (15%)*, *Academic Education (10%)*, *Format (5%)*, *File Length (5%)*, *Grammar Ratings (5%)*.
*   **Competency Overlaps**: Identifies exact tech and industry matches vs critical skill gaps, styled in glowing cyberpunk badge modules.
*   **Keyword Density mapping**: Custom Recharts horizontal bar graphs visualizing occurrences to mitigate algorithmic keyword stuffing blocks.
*   **Active/Passive Grammar Audits**: Flags corporate buzzwords (synergy, ninja), highlights passive verb speech occurrences, detects wordy sentences, and counts action-driven verbs.
*   **High-Fidelity Text Highlighter**: Interactive parsed-text display highlighting keyword matches in soft glowing neon green, equipped with live-search phrase selectors.
*   **Side-by-Side Compare Mode**: Upload up to 5 resumes simultaneously to identify top-performing candidates, charts comparative match rates, and outputs comparative grid matrices.
*   **Gemini AI-Enhanced Checkpoints**: Leverages Google’s `@google/genai` models to construct tailored professional headline pitches, optimized achievements bullet points, and customized interview preparation challenges.
*   **Printable Vector Reports**: Styled with specialized inline `@media print` sheets allowing seamless vector print outputs or save-as-PDF operations.

---

## 🛠️ Tech Stack

### Frontend
*   **React 19 & Vite** (Core UI engine & compilation bundling)
*   **Tailwind CSS & Google Fonts** (Cyberpunk-styled glassmorphic components)
*   **Framer Motion** (Staggered state entries & radial progress micro-animations)
*   **Recharts** (Custom keyword bar graphs, radials, and radar overlays)
*   **Lucide React** (Vector icons)

### Backend
*   **Node.js & Express.js** (API endpoints & server pipeline)
*   **Multer** (Memory buffers parsing)
*   **pdf-parse** (PDF text extraction)
*   **mammoth** (DOCX text extraction)
*   **@google/genai** (TypeScript Gemini SDK integration)

---

## 📁 System Architecture

```text
/
├── server.ts                 # Fullstack Express entry point (Vite development / Production asset router)
├── package.json              # System configuration & custom build scripts
├── metadata.json             # AI Studio capability configurations
├── src/
│   ├── App.tsx               # Central application layout, routing states, and Alert Toasts
│   ├── index.css             # Tailwind imports, Space Grotesk Google Fonts, and scrollbars
│   ├── types.ts              # Global type interfaces & response specs
│   └── components/
│       ├── LandingPage.tsx   # Premium cybersecurity marketing landing page (Hero, FAQ, Testimonials)
│       ├── UploadView.tsx    # Drag-and-drop file dropzones & sequential loading stage trackers
│       ├── DashboardView.tsx # Detailed single ATS panel, radial dials, text highlighters, suggestions
│       └── CompareView.tsx   # Side-by-side matrices and charts comparing multiple resumes
└── server/
    └── atsEngine.ts          # NLP tokenization, keyword densities, active/passive metrics, Gemini integration
```

---

## 🚀 Installation & Local Development

### Prerequisites
Ensure **Node.js 18+** is installed on your local workstation.

1.  **Clone the Repository** and navigate to the project root:
    ```bash
    npm install
    ```

2.  **Declare environment variables** inside `.env` or set them in your terminal shell:
    ```env
    # Optional - Enables premium generative bullets, headlines, and interview prep questions
    GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
    ```

3.  **Start Development Server**:
    ```bash
    npm run dev
    ```
    Access the live platform locally at `http://localhost:3000`.

4.  **Production Compilation Bundling**:
    ```bash
    npm run build
    npm run start
    ```

---

## 🔌 API Documentation

### `POST /api/analyze`
Processes a single resume against a target job description.

*   **Content-Type**: `multipart/form-data`
*   **Parameters**:
    *   `resume` (File): PDF, DOCX, or TXT file buffer.
    *   `jobDescription` (String): Pasted text of job specifications.
*   **Response (`200 OK`)**:
    ```json
    {
      "resumeInfo": {
        "name": "Sarah Jenkins",
        "email": "sarah.jenkins@gmail.com",
        "skills": ["react", "typescript"],
        "education": [],
        "experience": []
      },
      "atsScore": 88,
      "sectionScores": { "summary": 95, "skills": 100 },
      "matchedSkills": ["react", "typescript"],
      "missingSkills": ["kubernetes"],
      "grammar": { "score": 94, "actionVerbs": ["spearheaded"] },
      "wordCount": 680,
      "readingTime": 3,
      "pages": 2,
      "suggestions": { "overall": [] },
      "keywordDensity": [ { "keyword": "react", "count": 12, "density": 4.2 } ]
    }
    ```

### `POST /api/compare`
Compares up to 5 resumes simultaneously against the target job post.

*   **Content-Type**: `multipart/form-data`
*   **Parameters**:
    *   `resumes` (Files[]): Up to 5 uploaded file buffers.
    *   `jobDescription` (String): Pasted text of job specifications.
*   **Response (`200 OK`)**:
    ```json
    {
      "resumes": [
        { "filename": "Sarah_CV.pdf", "atsScore": 88, "candidateName": "Sarah Jenkins" }
      ],
      "bestIndex": 0,
      "comparisonMatrix": [
        { "metric": "ATS Match Score", "resume_0": 88 }
      ]
    }
    ```
