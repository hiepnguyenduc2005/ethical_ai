import React, { useState } from 'react';
import { extractTextFromFile } from '../lib/file-processor';
import { redactText } from '../lib/redactor';
import FileUpload from './FileUpload';
import { Activity, ShieldCheck, Scale, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { compareResumes } from '../lib/gemini';

const CandidateColumn = ({ title, data, onUpload, color, result, isWinner }) => {
    return (
        <div className={`candidate-column glass-panel ${isWinner ? 'winner-card' : ''}`} style={{
            padding: '1.5rem',
            border: isWinner ? `2px solid ${color}` : '1px solid var(--glass-border)',
            boxShadow: isWinner ? `0 0 30px ${color}40` : 'none',
            background: isWinner ? `linear-gradient(to bottom, ${color}10, rgba(0,0,0,0.2))` : 'rgba(255,255,255,0.02)',
            transition: 'all 0.5s'
        }}>
            <h3 style={{ marginBottom: '1rem', color: color, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {title}
                {isWinner && <CheckCircle color={color} size={20} />}
            </h3>

            <FileUpload onFileProcess={onUpload} />

            {result ? (
                <div className="mini-result" style={{ margin: '1rem 0', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', borderLeft: `3px solid ${color}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ color: '#aaa', fontSize: '0.9rem' }}>Match Score</span>
                        <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: color }}>{result.score}%</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: '#eee', lineHeight: '1.4' }}>{result.summary}</p>
                </div>
            ) : (
                <div style={{ margin: '1rem 0', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: '0.9rem', border: '1px dashed #444', borderRadius: '8px' }}>
                    Waiting for comparison...
                </div>
            )}

            {data.text && (
                <div className="redaction-preview" style={{ marginTop: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '5px' }}>
                        <ShieldCheck size={14} color="var(--success)" />
                        <span style={{ fontSize: '0.75rem', color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Redacted View</span>
                    </div>
                    <div className="text-viewer" style={{
                        height: '300px',
                        fontSize: '0.85rem',
                        overflowY: 'auto',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        background: 'rgba(0,0,0,0.3)',
                        padding: '1rem',
                        borderRadius: '4px',
                        border: '1px solid var(--border-color)',
                        color: '#ccc',
                        fontFamily: 'monospace' // Monospace for resume feel
                    }}>
                        {data.redacted}
                    </div>
                </div>
            )}
        </div>
    );
};

const RecruiterComparator = ({ apiKey, isGeminiReady }) => {
    const [resumeA, setResumeA] = useState({ text: '', redacted: '', file: null });
    const [resumeB, setResumeB] = useState({ text: '', redacted: '', file: null });
    const [jdMode, setJdMode] = useState('manual');
    const [jdUrl, setJdUrl] = useState('');
    const [jdManual, setJdManual] = useState({
        title: '',
        level: 'Mid-Level',
        body: ''
    });

    const [isProcessing, setIsProcessing] = useState(false); // For file extraction
    const [isComparing, setIsComparing] = useState(false);   // For AI analysis
    const [comparisonResult, setComparisonResult] = useState(null);

    const filters = { pii: true, location: true, school: true, orgs: true, photo: true };

    const handleProcess = async (file, slot) => {
        setIsProcessing(true);
        try {
            const text = await extractTextFromFile(file);
            const redacted = redactText(text, filters);
            if (slot === 'A') setResumeA({ text, redacted, file });
            if (slot === 'B') setResumeB({ text, redacted, file });
        } catch (e) {
            alert("Error reading file");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCompare = async () => {
        if (!isGeminiReady) return alert("Please set API Key first.");

        let jdText = "";
        if (jdMode === 'manual') {
            jdText = `Title: ${jdManual.title}\nLevel: ${jdManual.level}\n\n${jdManual.body}`;
        } else {
            // Placeholder for URL
            jdText = `Link provided: ${jdUrl} (Note: URL content fetching not fully implemented, analyzing based on assumption of standard role or provided context)`;
        }

        if (!resumeA.redacted || !resumeB.redacted) return alert("Please upload both resumes.");
        if (jdText.length < 20) return alert("Please provide a valid Job Description.");

        setIsComparing(true);
        setComparisonResult(null);
        try {
            const result = await compareResumes(resumeA.redacted, resumeB.redacted, jdText);
            if (result.error) throw new Error("Analysis return error");
            setComparisonResult(result);
        } catch (e) {
            alert("Comparison failed. Check console.");
        } finally {
            setIsComparing(false);
        }
    };

    return (
        <div className="recruiter-view">
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                {/* JD Section - Same as before */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FileText size={24} color="var(--accent-secondary)" />
                        <h3>Job Description (Context)</h3>
                    </div>
                    <div className="jd-tabs" style={{ display: 'flex', gap: '10px' }}>
                        <button
                            onClick={() => setJdMode('manual')}
                            style={{
                                padding: '5px 15px', borderRadius: '4px', cursor: 'pointer',
                                background: jdMode === 'manual' ? 'var(--accent-secondary)' : 'transparent',
                                border: '1px solid var(--border-color)', color: jdMode === 'manual' ? 'white' : 'var(--text-muted)'
                            }}
                        >Manual Fill</button>
                        <button
                            onClick={() => setJdMode('link')}
                            style={{
                                padding: '5px 15px', borderRadius: '4px', cursor: 'pointer',
                                background: jdMode === 'link' ? 'var(--accent-secondary)' : 'transparent',
                                border: '1px solid var(--border-color)', color: jdMode === 'link' ? 'white' : 'var(--text-muted)'
                            }}
                        >Paste Link</button>
                    </div>
                </div>

                {jdMode === 'manual' ? (
                    <div className="jd-manual-form" style={{ display: 'grid', gap: '1rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                            <input className="glass-input" type="text" placeholder="Job Title" value={jdManual.title} onChange={e => setJdManual({ ...jdManual, title: e.target.value })} style={{ padding: '0.8rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }} />
                            <select className="glass-input" value={jdManual.level} onChange={e => setJdManual({ ...jdManual, level: e.target.value })} style={{ padding: '0.8rem', background: '#000', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }}>
                                <option>Internship</option><option>Entry Level</option><option>Mid-Level</option><option>Senior</option><option>Staff / Principal</option><option>Manager / Director</option>
                            </select>
                        </div>
                        <textarea className="glass-input" placeholder="Paste JD Body..." value={jdManual.body} onChange={e => setJdManual({ ...jdManual, body: e.target.value })} style={{ width: '100%', minHeight: '150px', padding: '1rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '8px' }} />
                    </div>
                ) : (
                    <div className="jd-link-form" style={{ display: 'flex', gap: '1rem' }}>
                        <input type="text" placeholder="Paste URL..." value={jdUrl} onChange={e => setJdUrl(e.target.value)} style={{ flex: 1, padding: '0.8rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '4px' }} />
                        <button style={{ padding: '0 1.5rem', background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }} onClick={() => alert("Use Manual Fill for now.")}>Fetch</button>
                    </div>
                )}
            </div>

            <div className="comparison-columns" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <CandidateColumn
                    title="Candidate A"
                    data={resumeA}
                    onUpload={(f) => handleProcess(f, 'A')}
                    color="var(--accent-primary)"
                    result={comparisonResult ? comparisonResult.candidateA : null}
                    isWinner={comparisonResult?.comparison?.winner === 'Candidate A'}
                />
                <CandidateColumn
                    title="Candidate B"
                    data={resumeB}
                    onUpload={(f) => handleProcess(f, 'B')}
                    color="var(--accent-secondary)"
                    result={comparisonResult ? comparisonResult.candidateB : null}
                    isWinner={comparisonResult?.comparison?.winner === 'Candidate B'}
                />
            </div>

            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                <button
                    className="glass-panel"
                    disabled={isComparing || (!resumeA.text || !resumeB.text)}
                    onClick={handleCompare}
                    style={{
                        padding: '1rem 3rem',
                        background: isComparing ? 'var(--bg-tertiary)' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                        border: 'none',
                        fontSize: '1.2rem',
                        fontWeight: 'bold',
                        color: 'white',
                        opacity: (resumeA.text && resumeB.text) ? 1 : 0.5,
                        cursor: (resumeA.text && resumeB.text && !isComparing) ? 'pointer' : 'not-allowed',
                        display: 'inline-flex', alignItems: 'center', gap: '10px'
                    }}
                >
                    {isComparing ? <Activity className="spin" /> : <Scale size={24} />}
                    {isComparing ? "Analyzing Candidates..." : "Compare Candidates Fairly"}
                </button>
            </div>

            {comparisonResult && (
                <div className="glass-panel" style={{ marginTop: '2rem', padding: '2rem', borderTop: '4px solid var(--success)' }}>
                    <h2 style={{ marginBottom: '1rem', textAlign: 'center' }}>
                        Recommendation: <span style={{ color: 'var(--success)' }}>{comparisonResult.comparison.winner}</span>
                    </h2>
                    <p style={{ fontSize: '1.1rem', lineHeight: '1.6', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
                        {comparisonResult.comparison.reasoning}
                    </p>
                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '2rem' }}>
                        {comparisonResult.comparison.keyDifferentiators?.map((diff, i) => (
                            <div key={i} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                                <strong>Key Differentiator:</strong> {diff}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};



export default RecruiterComparator;
