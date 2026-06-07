# Smart ATS - AI-Powered Applicant Tracking System

Smart ATS is a modern, high-fidelity Proof of Concept (POC) web application built using **Next.js (App Router)**, **TypeScript**, **Prisma with SQLite**, and **Vanilla CSS Modules**. It automates the candidate screening process by using the **Google Gemini API** to automatically analyze resumes against job descriptions, calculate fit scores, identify gaps, recommend interview questions, and rank applicants in a recruiter dashboard.

---

## ⚡ Key Features

*   **Candidate Portal**: A public job board where candidates can search/filter listings by department, submit applications with contact information, and upload PDF resumes using an interactive drag-and-drop interface.
*   **AI Processing Stepper**: A responsive stepper showing live progress when a resume is submitted (Uploading -> Parsing PDF -> AI Screening -> Finalizing) to enhance candidate UX.
*   **Recruiter Portal**: A dedicated recruiter workspace with aggregated hiring statistics (Total Positions, Total Applications, Average AI Match Score).
*   **Smart Ranking Dashboard**: Candidates for each job position are automatically sorted by AI fit score descending. Recruiters can search candidate data or filter by AI Verdict and Hiring Status.
*   **Side-Drawer Profile Viewer**: A slide-out panel that reveals the candidate's contact info, download link to the original resume, circular fit score, AI summary, strengths, skill gaps, custom interview questions, and raw parsed resume text.
*   **Hiring Pipeline Actions**: Recruiters can update candidates' status (Pending, Shortlisted, Contacted, Rejected) directly from the profile drawer, refreshing the dashboard in real-time.
*   **Bespoke Dark Mode Aesthetic**: Visual design utilizing a premium dark glassmorphic interface, Harmonies in Violet and Cyan, Outfit/Inter typography, and subtle CSS transitions.

---

## 🛠️ Architecture & Technical Decisions

### 1. Database Choice: SQLite with Prisma
We chose **SQLite** with **Prisma ORM** for database storage:
*   **Zero-Dependency Setup**: SQLite resides in a local file (`prisma/dev.db`). The evaluator does not need to install PostgreSQL/MySQL, start Docker containers, or configure local database users.
*   **Prisma Client Type-Safety**: Generates full TypeScript interfaces from the schema.
*   **Clean Database Design**: Models relations (Jobs -> Applicants -> ScreeningResults) with cascading deletes, meaning deleting a job posting automatically removes its associated candidates and AI analysis files.

### 2. AI Model Selection: Google Gemini 1.5 Flash
*   **Speed & Cost**: `gemini-1.5-flash` features low-latency responses, making it perfect for real-time document parsing and user interfaces.
*   **Structured Outputs**: The application requests JSON response formats using schemas, guaranteeing the LLM outputs well-formed object shapes that serialize directly into our database.

### 3. Smart Fallback Grading Engine (No-Key Mode)
To ensure the project works **instantly out of the box** without forcing evaluators to provision a Google AI Studio account, we built a **local rule-based keyword matching fallback**:
*   If `GEMINI_API_KEY` is not present in `.env.local`, the server action logs a warning and runs a local parser that matches requirements keywords against the parsed resume text.
*   It calculates a matching score, drafts custom strengths/weaknesses, and compiles interview questions locally.
*   *This fallback allows you to test the complete recruiter flow, search, filtering, and sorting immediately upon setup.*

---

## 📂 Database Schema Design

The relationships are modeled as follows in `prisma/schema.prisma`:

```prisma
model Job {
  id           String      @id @default(uuid())
  title        String
  department   String
  location     String
  type         String      // e.g., Full-time, Remote, Hybrid
  description  String
  requirements String      // Multi-line list of requirements
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
  applicants   Applicant[] // Cascade delete relation
}

model Applicant {
  id              String           @id @default(uuid())
  name            String
  email           String
  phone           String
  resumeText      String           // Parsed raw text from PDF
  resumeUrl       String           // Local file storage link
  jobId           String
  job             Job              @relation(fields: [jobId], references: [id], onDelete: Cascade)
  status          String           // "Pending", "Shortlisted", "Rejected", "Contacted"
  createdAt       DateTime         @default(now())
  screeningResult ScreeningResult?
}

model ScreeningResult {
  id             String    @id @default(uuid())
  applicantId    String    @unique
  applicant      Applicant @relation(fields: [applicantId], references: [id], onDelete: Cascade)
  fitScore       Int       // 0 - 100 rating
  verdict        String    // "Strong Fit", "Good Fit", "Potential Fit", "Not a Fit"
  summary        String    // 2-3 sentence overview
  strengths      String    // JSON stringified array of matching skills
  weaknesses     String    // JSON stringified array of gaps
  questions      String    // JSON stringified array of suggested interview questions
  createdAt      DateTime  @default(now())
}
```

---

## 📝 Prompt Design (Gemini Integration)

The Gemini model is instructed with a strict system prompt to evaluate candidate resumes:
```typescript
interface ScreeningAnalysis {
  fitScore: number;          // integer 0 to 100
  verdict: 'Strong Fit' | 'Good Fit' | 'Potential Fit' | 'Not a Fit';
  summary: string;           // 2-3 sentence overview explanation of fit
  strengths: string[];       // 3-5 bullet points of key matching skills
  weaknesses: string[];      // 2-4 bullet points of missing skills or gaps
  questions: string[];       // 2-3 custom interview questions based on gaps
}
```
Using `generationConfig: { responseMimeType: "application/json" }` prevents parser failures by forcing the API to output valid JSON.

---

## 🚀 Step-by-Step Local Setup

Follow these steps to run the application on your computer:

### 1. Prerequisites
Ensure you have **Node.js** (v18.x or higher) and **npm** installed.

### 2. Clone and Install Dependencies
Navigate to the root project directory and install the packages:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory. If you want to use the live Gemini AI screening, add your API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```
*Note: If you leave this key blank, the system will run in **Demo Fallback Mode** using local keyword matching, allowing you to test all resume submissions and screens successfully.*

### 4. Initialize the Database
Push the schema to initialize SQLite and generate the Prisma Client:
```bash
npx prisma db push
```

### 5. Seed Mock Data
Populate the database with three mock positions and three candidates (Strong Fit, Good Fit, Not a Fit) under the "Senior Frontend Architect" position to demonstrate dashboard ranking immediately:
```bash
node prisma/seed.js
```

### 6. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 👨‍💻 Testing Guide

### 1. Test Candidate Submission
1.  On the homepage, select **Senior Frontend Architect** or another job.
2.  Click **Apply Now**.
3.  Fill in the candidate details.
4.  Upload a resume **PDF** file.
5.  Click **Submit Application**. Watch the AI Screening progress tracker transition.

### 2. Test Recruiter Dashboard & Ranking
1.  Click **Recruiter Portal** (top right) or navigate to `/recruiter`.
2.  Inspect global statistics banners.
3.  Click **View Candidates** on the "Senior Frontend Architect" position.
4.  Observe candidates ranked by their fit score (Alice Smith at the top, Bob in the middle, Charlie at the bottom).
5.  Search by candidate name or filter using the **AI Verdict** and **Hiring Status** selectors.
6.  Click on a candidate row to open the Profile slide-drawer.
7.  Change the applicant status using the footer dropdown (e.g. change Bob Johnson to "Shortlisted"). Click **Save** and observe the dashboard update in real-time.
