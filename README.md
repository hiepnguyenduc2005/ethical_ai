# Ethical AI Resume Screener

> **A bias-mitigating recruitment tool that uses AI to analyze redacted resumes solely on merit.**

## 🚀 Proof of Concept / Technical MVP

This application demonstrates a practical approach to reducing unconscious bias in hiring by separating candidate identity from qualification assessment.

### Core Architecture & Logic

1.  **Client-Side Text Extraction**:
    *   Uses `pdfjs-dist` (PDF) and `mammoth` (DOCX) to parse resumes directly in the browser. No server-side storage of sensitive documents.

2.  **Deterministic PII Redaction (`src/lib/redactor.js`)**:
    *   **Regex-based Filtering**: Instead of relying purely on AI (which can hallucinate or miss PII), we use strict Regex patterns to strip:
        *   Names (Contextual/Gemini-assisted in future, manual toggle for now)
        *   Emails & Phone Numbers
        *   Links (LinkedIn, GitHub, Portfolio)
        *   Locations (Zip codes, City/State matches)
        *   School Names (University/College/Institute keywords)
    *   **Why?**: Guarantees a "Blind" baseline before analysis.

3.  **AI-Powered Bias Analysis (Applicant Mode)**:
    *   **Model**: Google Gemini 2.5 Flash
    *   **Dual-Pass Analysis**:
        1.  **Pass 1 (Biased)**: Analyzes the original text *with* demographics explicitly injected.
        2.  **Pass 2 (Blind)**: Analyzes the *redacted* text solely on skills/experience.
    *   **Comparison**: The UI highlights the difference in evaluation, showing users how bias triggers (like "Ivy League" or "Silicon Valley") might unfairly inflate/deflate a score compared to raw merit.

4.  **Recruiter Comparison Mode**:
    *   **Side-by-Side View**: Upload two resumes and a Job Description.
    *   **Auto-Redaction**: Both resumes are instantly stripped of PII.
    *   **Fair Comparison**: Gemini assesses both candidates *only* against the Job Description requirements, ignoring any remaining identity markers, and provides a structured JSON output with a winner, reasoning, and key differentiators.

## ✨ Features

- **Document Parsing**: Support for PDF, DOCX, and TXT files.
- **Privacy First**: All processing happens locally or via direct API calls to Gemini.
- **Visual Redaction**: See exactly what the AI sees (or doesn't see).
- **Interactive Control Panel**: Toggle specific filters (Location, School, Organizations).
- **Export Reports**: Save bias analysis reports as PDF.

## 🛠 Tech Stack

- **Frontend**: React (Vite)
- **Styling**: Vanilla CSS (Premium Dark/Glassmorphism Theme)
- **AI**: Google Gemini API (`gemini-2.5-flash`)
- **PDF/DOCX**: `pdfjs-dist`, `mammoth`
- **Icons**: `lucide-react`

## 📦 Setup & Run

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```

3.  **API Key**:
    *   Get a free API Key from [Google AI Studio](https://aistudio.google.com/).
    *   Enter it in the app (stored in local browser cache for convenience).

## 📄 License

MIT
