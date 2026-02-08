import React, { useState, useEffect } from 'react';
import { initializeGemini } from './lib/gemini';
import SingleResumeAnalyzer from './components/SingleResumeAnalyzer';
import RecruiterComparator from './components/RecruiterComparator';
import { ShieldCheck, Key, User, Briefcase } from 'lucide-react';
import './index.css';

function App() {
  const [apiKey, setApiKey] = useState('');
  const [isGeminiReady, setIsGeminiReady] = useState(false);
  const [userRole, setUserRole] = useState('applicant'); // 'applicant' | 'recruiter'

  // Load API Key from Cache on Start
  useEffect(() => {
    const cached = localStorage.getItem('gemini_api_key_cache');
    if (cached) {
      const { key, timestamp } = JSON.parse(cached);
      // 15 mins = 15 * 60 * 1000 ms = 900000
      if (Date.now() - timestamp < 900000) {
        setApiKey(key);
        initializeGemini(key);
        setIsGeminiReady(true);
      } else {
        localStorage.removeItem('gemini_api_key_cache'); // Expired
      }
    }
  }, []);

  const handleApiKeySubmit = (e) => {
    e.preventDefault();
    if (apiKey) {
      initializeGemini(apiKey);
      setIsGeminiReady(true);
      // Cache it
      localStorage.setItem('gemini_api_key_cache', JSON.stringify({
        key: apiKey,
        timestamp: Date.now()
      }));
    }
  };

  const clearApiKey = () => {
    setApiKey('');
    setIsGeminiReady(false);
    localStorage.removeItem('gemini_api_key_cache');
  };

  return (
    <div className="app-container" style={{ maxWidth: '1600px', width: '95%', margin: '0 auto', padding: '2rem' }}>
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <ShieldCheck size={40} color="var(--accent-primary)" />
          <h1 style={{ fontSize: '2rem' }}>Ethical AI Resume Screener</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '0.9rem' }}>
          Remove bias from your hiring process. Our tool automatically redacts proxy variables like zip codes and school names to ensure fair evaluation.
        </p>
      </header>

      {!isGeminiReady ? (
        <div className="glass-panel" style={{ maxWidth: '500px', margin: '0 auto 2rem', padding: '1.5rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '1rem' }}>Enter Gemini API Key to Enable AI Features</h3>
          <form onSubmit={handleApiKeySubmit} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="password"
              placeholder="Paste API Key here..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #333', background: '#000', color: '#fff' }}
            />
            <button type="submit" style={{ padding: '0.5rem 1rem', background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: '4px' }}>
              Save
            </button>
          </form>
          <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: '#666' }}>
            Key is stored in browser cache for 15 minutes. Get one at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: 'var(--accent-secondary)' }}>Google AI Studio</a>.
          </p>
        </div>
      ) : (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto 2rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Key size={16} color="var(--success)" />
            <span style={{ fontSize: '0.9rem' }}>API Key Active</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>(Cached)</span>
          </div>
          <button
            onClick={clearApiKey}
            className="text-btn"
            style={{ fontSize: '0.75rem', color: 'var(--text-muted)', border: '1px solid var(--border-color)', padding: '2px 8px', borderRadius: '4px' }}
          >
            Change Key
          </button>
        </div>
      )}

      {/* Role Tabs */}
      <div className="role-tabs" style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button
          className={`tab-btn ${userRole === 'applicant' ? 'active' : ''} `}
          onClick={() => setUserRole('applicant')}
          style={{
            padding: '0.8rem 2rem',
            background: userRole === 'applicant' ? 'var(--accent-primary)' : 'transparent',
            border: `1px solid ${userRole === 'applicant' ? 'var(--accent-primary)' : 'var(--border-color)'} `,
            borderRadius: 'var(--radius-md)',
            color: userRole === 'applicant' ? 'white' : 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', gap: '8px',
            fontSize: '1rem', fontWeight: '500',
            transition: 'all 0.3s'
          }}
        >
          <User size={18} />
          As Applicant
        </button>
        <button
          className={`tab-btn ${userRole === 'recruiter' ? 'active' : ''} `}
          onClick={() => setUserRole('recruiter')}
          style={{
            padding: '0.8rem 2rem',
            background: userRole === 'recruiter' ? 'var(--accent-primary)' : 'transparent',
            border: `1px solid ${userRole === 'recruiter' ? 'var(--accent-primary)' : 'var(--border-color)'} `,
            borderRadius: 'var(--radius-md)',
            color: userRole === 'recruiter' ? 'white' : 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', gap: '8px',
            fontSize: '1rem', fontWeight: '500',
            transition: 'all 0.3s'
          }}
        >
          <Briefcase size={18} />
          As Recruiter
        </button>
      </div>

      {userRole === 'applicant' ? (
        <SingleResumeAnalyzer apiKey={apiKey} isGeminiReady={isGeminiReady} />
      ) : (
        <RecruiterComparator apiKey={apiKey} isGeminiReady={isGeminiReady} />
      )}

    </div>
  );
}

export default App;
