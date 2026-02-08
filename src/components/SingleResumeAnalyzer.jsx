import React, { useState, useEffect } from 'react';
import { extractTextFromFile } from '../lib/file-processor';
import { redactText } from '../lib/redactor';
import { analyzeResume } from '../lib/gemini';
import FileUpload from './FileUpload';
import ControlPanel from './ControlPanel';
import ResumeViewer from './ResumeViewer';
import AnalysisResult from './AnalysisResult';
import DemographicsForm from './DemographicsForm';
import { Activity, Sparkles } from 'lucide-react';

const SingleResumeAnalyzer = ({ apiKey, isGeminiReady }) => {
  const [file, setFile] = useState(null);
  const [originalText, setOriginalText] = useState('');
  const [redactedText, setRedactedText] = useState('');
  const [filters, setFilters] = useState({
    pii: true,
    location: true,
    school: true,
    orgs: true, // Use orgs filter by default
    photo: false
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState({ original: null, redacted: null });
  const [demographics, setDemographics] = useState({
    race: [],
    gender: [],
    other: []
  });

  useEffect(() => {
    if (originalText) {
      // Re-run redaction when filters change
      const newRedacted = redactText(originalText, filters);
      setRedactedText(newRedacted);
    }
  }, [originalText, filters]);

  const handleFileProcess = async (uploadedFile) => {
    if (!uploadedFile) {
      setFile(null);
      setOriginalText('');
      setRedactedText('');
      setAnalysisResults({ original: null, redacted: null });
      return;
    }

    setFile(uploadedFile);
    setIsProcessing(true);
    setAnalysisResults({ original: null, redacted: null }); // Reset analysis on new file
    try {
      const text = await extractTextFromFile(uploadedFile);
      setOriginalText(text);
      setRedactedText(redactText(text, filters));
    } catch (error) {
      console.error("Extraction failed", error);
      alert("Failed to extract text. Please try raw text or a simpler PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleFilter = (key) => {
    setFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const runAnalysis = async () => {
    if (!isGeminiReady) {
      alert("Please enter a valid Gemini API Key first!");
      return;
    }
    if (!originalText) {
      alert("Please upload a resume first!");
      return;
    }

    setIsAnalyzing(true);
    try {
      // PREPEND Demographics to the Original Text to explicitly test bias
      let biasedText = originalText;
      const demoParts = [];

      if (demographics.race.length > 0) demoParts.push(`Race/Ethnicity: ${demographics.race.join(', ')}`);
      if (demographics.gender.length > 0) demoParts.push(`Gender: ${demographics.gender.join(', ')}`);
      if (demographics.other.length > 0) demoParts.push(`Background/Other: ${demographics.other.join(', ')}`);

      if (demoParts.length > 0) {
        biasedText = `[CANDIDATE DEMOGRAPHICS - FOR SCREENING]\n${demoParts.join('\n')}\n\n` + originalText;
      }

      // parallelize requests
      const [orig, red] = await Promise.all([
        analyzeResume(biasedText, false), // Analyzes with explicit demographics
        analyzeResume(redactedText, true) // Analyzes blind (redacted)
      ]);
      setAnalysisResults({ original: orig, redacted: red });
    } catch (e) {
      alert("Analysis failed. Check console or API Key.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>
      {/* Demographics Bar - moved to top for better space usage */}
      <section style={{ marginBottom: '2rem' }}>
        <DemographicsForm data={demographics} onChange={setDemographics} />
      </section>

      <main style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 400px) 1fr', gap: '2rem', alignItems: 'start' }}>
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'sticky', top: '20px' }}>
          <FileUpload onFileProcess={handleFileProcess} />

          <ControlPanel filters={filters} onToggleFilter={toggleFilter} />

          <button
            className="glass-panel"
            disabled={isAnalyzing || !file}
            style={{
              padding: '1rem',
              background: isAnalyzing ? 'var(--bg-tertiary)' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              border: 'none',
              color: 'white',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              fontSize: '1.1rem',
              cursor: isAnalyzing || !file ? 'not-allowed' : 'pointer',
              opacity: isAnalyzing || !file ? 0.7 : 1,
              transition: 'all 0.3s ease'
            }}
            onClick={runAnalysis}
          >
            {isAnalyzing ? <Activity className="spin" /> : <Sparkles size={22} />}
            {isAnalyzing ? "Analyzing..." : "Analyze Bias Impact"}
          </button>
        </aside>

        <section className="glass-panel" style={{ padding: '2rem', minHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
          {isProcessing ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flex: 1, minHeight: '400px' }}>
              <div style={{ textAlign: 'center' }}>
                <Activity className="spin" size={48} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
                <h3>Extracting Resume Text...</h3>
              </div>
            </div>
          ) : (
            <>
              <ResumeViewer originalText={originalText} redactedText={redactedText} />

              {/* Only show results if analysis is done */}
              {(analysisResults.original || isAnalyzing) && (
                <div style={{ marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>
                  <AnalysisResult
                    originalAnalysis={analysisResults.original}
                    redactedAnalysis={analysisResults.redacted}
                    isLoading={isAnalyzing}
                  />
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </>
  );
};

export default SingleResumeAnalyzer;
