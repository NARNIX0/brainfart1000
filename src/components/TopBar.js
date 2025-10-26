import React, { useState } from 'react';

const TopBar = ({ mode, setMode }) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const modes = [
    { key: 'playful', label: 'PLAYFUL' },
    { key: 'serious', label: 'SERIOUS' },
    { key: 'absurd', label: 'ABSURD' }
  ];

  const currentMode = modes.find(m => m.key === mode);

  return (
    <div className="top-bar">
      <div className="top-bar-content">
        <div className="pill pill-cream">
          <span className="brain-icon">🧠</span>
          BRAINFART
        </div>
        
        <div className="mode-selector">
          <div 
            className="pill pill-cream"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            {currentMode?.label} ▾
          </div>
          
          {showDropdown && (
            <div className="dropdown">
              {modes.map(modeOption => (
                <div
                  key={modeOption.key}
                  className={`dropdown-item ${mode === modeOption.key ? 'active' : ''}`}
                  onClick={() => {
                    setMode(modeOption.key);
                    setShowDropdown(false);
                  }}
                >
                  {modeOption.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopBar;
