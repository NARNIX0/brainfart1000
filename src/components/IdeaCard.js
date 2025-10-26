import React from 'react';

const SocksIllustration = () => (
  <div className="socks-illustration">
    <svg width="120" height="80" viewBox="0 0 120 80" fill="none">
      {/* Gray sock */}
      <ellipse cx="35" cy="45" rx="18" ry="25" fill="#9CA3AF" />
      <ellipse cx="35" cy="35" rx="15" ry="20" fill="#D1D5DB" />
      <ellipse cx="35" cy="25" rx="12" ry="15" fill="#E5E7EB" />
      
      {/* Orange sock */}
      <ellipse cx="75" cy="45" rx="18" ry="25" fill="#FB923C" />
      <ellipse cx="75" cy="35" rx="15" ry="20" fill="#FDBA74" />
      <ellipse cx="75" cy="25" rx="12" ry="15" fill="#FED7AA" />
      
      {/* Sock details */}
      <rect x="25" y="15" width="20" height="8" rx="4" fill="#6B7280" />
      <rect x="65" y="15" width="20" height="8" rx="4" fill="#EA580C" />
      
      {/* Drop shadows */}
      <ellipse cx="35" cy="70" rx="18" ry="8" fill="rgba(0,0,0,0.1)" />
      <ellipse cx="75" cy="70" rx="18" ry="8" fill="rgba(0,0,0,0.1)" />
    </svg>
  </div>
);

const IdeaCard = ({ idea, ideaNumber, onSave, showSavedFeedback }) => {
  return (
    <div className="idea-card-container">
      <div className="card fade-in">
        {showSavedFeedback && (
          <div className="saved-feedback">✅ SAVED</div>
        )}
        
        <div className="badge pill-lime">
          IDEA {ideaNumber}
        </div>
        
        <div className="idea-content">
          <div className="idea-header">
            <h2 className="idea-title">
              <span className="text-muted">NAME:</span>{' '}
              <span className="text-dark space-grotesk">{idea.name}</span>
            </h2>
          </div>
          
          <div className="idea-body">
            <p className="idea-pitch text-body">
              {idea.pitch}
            </p>
          </div>
          
          <div className="idea-actions">
            <button 
              className="button button-small pill-butter"
              onClick={onSave}
            >
              SAVE IDEA
            </button>
          </div>
          
          <div className="idea-illustration">
            <SocksIllustration />
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdeaCard;
