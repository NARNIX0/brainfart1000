import React from 'react';

const Hero = ({ onGenerate, isGenerating, error }) => {
  return (
    <div className="hero">
      <div className="hero-content">
        <div className="prehead text-lime space-grotesk">
          INTRODUCING…
        </div>
        <h1 className="headline text-lime text-display">
          THE WORLD'S WORST IDEA GENERATOR
        </h1>
        <p className="tagline text-muted">
          Ideas so bad… they might just work.
        </p>
        <button 
          className="button button-large pill-butter"
          onClick={onGenerate}
          disabled={isGenerating}
        >
          {isGenerating ? 'GENERATING...' : 'GENERATE'}
        </button>
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default Hero;
