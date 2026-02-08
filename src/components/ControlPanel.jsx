import React from 'react';
import { MapPin, School, Image, User, Users } from 'lucide-react';
import './ControlPanel.css';

const ControlPanel = ({ filters, onToggleFilter }) => {
    return (
        <div className="panel-container">
            <div className="panel-header">Bias Redaction Filters</div>

            <div className="toggle-group">
                <FilterToggle
                    label="Personal Identifiers (Name/Email)"
                    icon={<User size={18} />}
                    active={filters.pii}
                    onToggle={() => onToggleFilter('pii')}
                />
                <FilterToggle
                    label="Location Data (Zip/City)"
                    icon={<MapPin size={18} />}
                    active={filters.location}
                    onToggle={() => onToggleFilter('location')}
                />
                <FilterToggle
                    label="School Names"
                    icon={<School size={18} />}
                    active={filters.school}
                    onToggle={() => onToggleFilter('school')}
                />
                <FilterToggle
                    label="Affinity Orgs (SHPE, NSBE...)"
                    icon={<Users size={18} />}
                    active={filters.orgs}
                    onToggle={() => onToggleFilter('orgs')}
                />
                <FilterToggle
                    label="Profile Photos"
                    icon={<Image size={18} />}
                    active={filters.photo}
                    onToggle={() => onToggleFilter('photo')}
                    disabled={true} // Placeholder for MVP
                />
            </div>
        </div>
    );
};

const FilterToggle = ({ label, icon, active, onToggle, disabled }) => (
    <div className="toggle-item" style={{ opacity: disabled ? 0.5 : 1 }}>
        <div className="toggle-label">
            <span className="toggle-icon">{icon}</span>
            {label}
        </div>
        <label className="switch">
            <input
                type="checkbox"
                checked={active}
                onChange={onToggle}
                disabled={disabled}
            />
            <span className="slider"></span>
        </label>
    </div>
);

export default ControlPanel;
