import React from 'react';
import './ResumeViewer.css';

const ResumeViewer = ({ originalText, redactedText }) => {
    // Simple rendering of text with newlines
    // In a real app we might want to preserve PDF layout (complex)
    // For this MVP we just dump text.

    const renderText = (text, isRedacted) => {
        if (!text) return <p style={{ color: '#666', fontStyle: 'italic' }}>No document loaded...</p>;

        // Naive highlighting of redacted parts
        // Ideally we'd map original ranges to redacted ranges
        // For now we just check if the text contains placeholder blocks

        return text.split('\n').map((line, i) => (
            <div key={i} style={{ minHeight: '1.2em' }}>
                {line}
            </div>
        ));
    };

    return (
        <div className="viewer-container">
            <div className="viewer-header">
                <h3>Original Document</h3>
                <h3>Ethical View (Redacted)</h3>
            </div>
            <div className="viewer-content">
                <div className="document-pane original">
                    {renderText(originalText, false)}
                </div>
                <div className="document-pane redacted">
                    {renderText(redactedText, true)}
                </div>
            </div>
        </div>
    );
};

export default ResumeViewer;
