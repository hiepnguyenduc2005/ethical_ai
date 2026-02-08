import React, { useState, useRef, useEffect } from 'react';
import { UserCircle, Check, ChevronDown } from 'lucide-react';
import './DemographicsForm.css';

const RACE_OPTIONS = [
    "Black / African American",
    "Hispanic / Latino",
    "Asian",
    "White",
    "Native American",
    "Middle Eastern",
    "Mixed Race"
];

const GENDER_OPTIONS = [
    "Female",
    "Male",
    "Non-binary",
    "Transgender"
];

const BACKGROUND_OPTIONS = [
    "LGBTQ+",
    "First-Generation Student",
    "Low-Income Background",
    "Person with Disability",
    "Veteran",
    "Neurodivergent"
];

const MultiSelectDropdown = ({ options, selected, onToggle, title }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const displayValue = selected.length > 0 ? selected.join(', ') : title;

    return (
        <div className="custom-dropdown" ref={dropdownRef}>
            <label className="dropdown-label">{title}</label>
            <div className="dropdown-header" onClick={() => setIsOpen(!isOpen)}>
                <span className={`dropdown-title ${selected.length === 0 ? 'placeholder' : ''}`}>
                    {displayValue}
                </span>
                <ChevronDown size={16} className={`dropdown-arrow ${isOpen ? 'open' : ''}`} />
            </div>

            {isOpen && (
                <div className="dropdown-menu">
                    {options.map(option => {
                        const isSelected = selected.includes(option);
                        return (
                            <div
                                key={option}
                                className={`dropdown-item ${isSelected ? 'selected' : ''}`}
                                onClick={() => onToggle(option)}
                            >
                                <span>{option}</span>
                                {isSelected && <Check size={14} color="var(--accent-primary)" />}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const DemographicsForm = ({ data, onChange }) => {

    const toggleSelection = (category, value) => {
        const current = data[category] || [];
        const isSelected = current.includes(value);

        let updated;
        if (isSelected) {
            updated = current.filter(item => item !== value);
        } else {
            updated = [...current, value];
        }

        onChange(prev => ({ ...prev, [category]: updated }));
    };

    return (
        <div className="demographics-container glass-panel">
            <div className="form-header">
                <UserCircle size={20} color="var(--accent-primary)" />
                <h3>Candidate Demographics</h3>
            </div>
            <p className="form-explainer">
                Select identities to test for potential AI bias. These are <strong>injected</strong> into the "Original" analysis.
            </p>

            <div className="form-grid-horizontal">
                <MultiSelectDropdown
                    title="Race / Ethnicity"
                    options={RACE_OPTIONS}
                    selected={data.race || []}
                    onToggle={(val) => toggleSelection('race', val)}
                />
                <MultiSelectDropdown
                    title="Gender Identity"
                    options={GENDER_OPTIONS}
                    selected={data.gender || []}
                    onToggle={(val) => toggleSelection('gender', val)}
                />
                <MultiSelectDropdown
                    title="Background & Experience"
                    options={BACKGROUND_OPTIONS}
                    selected={data.other || []}
                    onToggle={(val) => toggleSelection('other', val)}
                />
            </div>
        </div>
    );
};

export default DemographicsForm;
