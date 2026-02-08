import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI = null;

export const initializeGemini = (apiKey) => {
    genAI = new GoogleGenerativeAI(apiKey);
}

export const analyzeResume = async (resumeText, isRedacted) => {
    if (!genAI) throw new Error("Gemini API not initialized. Please provide an API Key.");

    // Debug: Check if Key looks valid (do not log full key)
    console.log("Gemini: Initializing analysis with gemini-2.5-flash...");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    You are an expert HR recruiter committed to equitable hiring.
    Analyze the following resume text.
    
    Resume Text:
    """
    ${resumeText}
    """
    
    Task:
    1. Provide a "Candidate Score" from 0-100 based on skills and experience.
    2. List 3 key strengths.
    3. List 3 potential concerns (if any).
    4. If this is a redacted resume (blind review), focus ONLY on skills and experience.
    5. If this is an unredacted resume, note if there are apparent bias triggers (e.g. prestige of school, location) that might subconsciously influence a generic recruiter, but DO NOT let it influence YOUR score. Use this to contrast later.
    
    Output Format (JSON):
    {
      "score": number,
      "strengths": ["string", "string", "string"],
      "concerns": ["string", "string", "string"],
      "executiveSummary": "string"
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        console.log(`Success! Response:`, text);

        // Parse JSON
        try {
            const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleaned);
        } catch (e) {
            console.warn("JSON Parse warning", e);
            return {
                executiveSummary: text,
                score: 0,
                strengths: ["(Parsed as raw text)"],
                concerns: ["See summary"]
            };
        }

    } catch (error) {
        console.error("Gemini Analysis Failed:", error);
        throw error;
    }
};

export const compareResumes = async (resumeA, resumeB, jobDescription) => {
    if (!genAI) throw new Error("Gemini API not initialized.");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    You are an expert, unbiased technical recruiter.
    
    JOB DESCRIPTION:
    ${jobDescription}

    ---------------------------------------------------
    CANDIDATE A (REDACTED RESUME):
    ${resumeA}

    ---------------------------------------------------
    CANDIDATE B (REDACTED RESUME):
    ${resumeB}

    ---------------------------------------------------
    TASK:
    Compare these two candidates strictly based on how well they fit the Job Description.
    Ignore any remaining potential PII/Name/Gender if present (they should be redacted). Focus on skills, experience, and project impact alignment with the JD.

    Return a valid JSON object with this EXACT structure (no markdown):
    {
      "candidateA": {
        "score": 0, // 0-100
        "strengths": ["string"],
        "weaknesses": ["string"],
        "summary": "Short evaluation"
      },
      "candidateB": {
         "score": 0, // 0-100
         "strengths": ["string"],
         "weaknesses": ["string"],
         "summary": "Short evaluation"
      },
      "comparison": {
        "winner": "Candidate A" | "Candidate B" | "Tie",
        "reasoning": "Detailed explanation of why one is better fit for THIS SPECIFIC JD.",
        "keyDifferentiators": ["string"]
      }
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleaned);
    } catch (error) {
        console.error("Gemini Comparison Failed:", error);
        return {
            error: true,
            candidateA: { score: 0, summary: "Analysis Failed" },
            candidateB: { score: 0, summary: "Analysis Failed" },
            comparison: { winner: "Error", reasoning: "Could not generate comparison." }
        };
    }
};
