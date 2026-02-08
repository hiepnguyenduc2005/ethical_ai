import React, { useState, useRef } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import './FileUpload.css';

const FileUpload = ({ onFileProcess }) => {
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState(null);
    const inputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFiles(e.target.files[0]);
        }
    };

    const handleFiles = (file) => {
        setFile(file);
        // Process file immediately for prototype
        const reader = new FileReader();
        reader.onload = async (e) => {
            const text = e.target.result;
            // In a real app we'd parse PDF/DOCX here. 
            // For text files it's direct.
            // passing the file object to parent for parsing
            onFileProcess(file);
        };
        reader.readAsText(file);
    };

    const removeFile = () => {
        setFile(null);
        onFileProcess(null);
    };

    const onButtonClick = () => {
        inputRef.current.click();
    };

    return (
        <div
            className={`upload-container ${dragActive ? 'dragging' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={!file ? onButtonClick : undefined}
        >
            <input
                ref={inputRef}
                type="file"
                className="hidden-input"
                style={{ display: 'none' }}
                onChange={handleChange}
                accept=".pdf,.docx,.txt"
            />

            {!file ? (
                <>
                    <Upload className="upload-icon" />
                    <p className="upload-text">Drag & Drop your resume here</p>
                    <p className="upload-subtext">Supports PDF, DOCX, TXT</p>
                </>
            ) : (
                <div className="file-list" onClick={(e) => e.stopPropagation()}>
                    <div className="file-item">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FileText size={20} color="var(--accent-primary)" />
                            <span>{file.name}</span>
                        </div>
                        <button className="remove-file" onClick={removeFile}>
                            <X size={18} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
