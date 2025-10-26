import React, { useState, useEffect } from 'react';
import TopBar from './components/TopBar';
import IdeaDescription from './components/IdeaDescription';
import Hero from './components/Hero';
import IdeaCard from './components/IdeaCard';
import DebugLogs from './components/DebugLogs';
import './App.css';

const OPENROUTER_API_KEY = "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";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

function App() {
  const [mode, setMode] = useState('playful');
  const [currentIdea, setCurrentIdea] = useState(null);
  const [ideaCount, setIdeaCount] = useState(0);
  const [savedIdeas, setSavedIdeas] = useState([]);
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [debugLogs, setDebugLogs] = useState([]);
  const [showDebugLogs, setShowDebugLogs] = useState(false);

  useEffect(() => {
    // Load saved ideas from localStorage
    const saved = localStorage.getItem('bf_saved');
    if (saved) {
      try {
        setSavedIdeas(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading saved ideas:', error);
      }
    }
  }, []);

  const addDebugLog = (type, message, data = null) => {
    const log = {
      type,
      message,
      data,
      timestamp: Date.now()
    };
    setDebugLogs(prev => [log, ...prev].slice(0, 50)); // Keep last 50 logs
    console.log(`[${type.toUpperCase()}]`, message, data);
  };

  const generateIdea = async () => {
    setIsGenerating(true);
    setError(null);
    addDebugLog('info', `Starting idea generation for mode: ${mode}`);
    
    // List of models to try in order of preference
    const models = [
      "microsoft/phi-3-mini-128k-instruct:free",
      "meta-llama/llama-3.2-3b-instruct:free",
      "google/gemma-2-2b-it:free",
      "mistralai/mistral-7b-instruct:free"
    ];
    
    let lastError = null;
    
    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      
      try {
        const systemPrompt = getSystemPromptForMode(mode);
        const userPrompt = getUserPromptForMode(mode);
        
        addDebugLog('info', `Trying model ${i + 1}/${models.length}: ${model}`, {
          mode: mode,
          systemPrompt: systemPrompt.substring(0, 100) + '...',
          userPrompt: userPrompt.substring(0, 100) + '...'
        });
        
        const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'HTTP-Referer': 'https://brainfart.app',
            'X-Title': 'BrainFart - Idea Generator'
          },
          body: JSON.stringify({
            model: model,
            messages: [
              {
                role: "system",
                content: systemPrompt
              },
              {
                role: "user",
                content: userPrompt
              }
            ],
            max_tokens: 300,
            temperature: 0.9
          })
        });

        addDebugLog('info', `API response status: ${response.status}`);

        if (!response.ok) {
          const errorText = await response.text();
          addDebugLog('error', `Model ${model} failed: ${response.status}`, { errorText });
          
          // Handle specific error cases
          if (response.status === 429) {
            const errorData = JSON.parse(errorText);
            const rateLimitMessage = errorData?.error?.metadata?.raw || 'Rate limit exceeded';
            lastError = new Error(`Rate limit exceeded for ${model}. ${rateLimitMessage}`);
            addDebugLog('warning', `Rate limited on ${model}, trying next model...`);
            continue; // Try next model
          } else if (response.status === 401) {
            lastError = new Error('Invalid API key. Please check your OpenRouter configuration.');
            break; // Don't try other models for auth errors
          } else if (response.status === 403) {
            lastError = new Error('Access forbidden. Please check your OpenRouter permissions.');
            break; // Don't try other models for permission errors
          } else {
            lastError = new Error(`Model ${model} failed: ${response.status} - ${errorText}`);
            addDebugLog('warning', `Model ${model} failed, trying next model...`);
            continue; // Try next model
          }
        }

        const data = await response.json();
        addDebugLog('info', 'Received API response', { 
          model: model,
          hasChoices: !!data.choices,
          choicesLength: data.choices?.length,
          usage: data.usage
        });
        
        if (!data.choices || data.choices.length === 0) {
          lastError = new Error(`No choices returned from ${model}`);
          addDebugLog('warning', `No choices from ${model}, trying next model...`);
          continue; // Try next model
        }
        
        const content = data.choices[0].message.content;
        addDebugLog('info', 'Raw AI response', { content });
        
        // Parse the AI response to extract name and pitch
        const idea = parseIdeaResponse(content);
        addDebugLog('success', 'Successfully parsed idea', { idea, model });
        
        setCurrentIdea(idea);
        setIdeaCount(prev => prev + 1);
        addDebugLog('success', `Generated idea #${ideaCount + 1}: ${idea.name} (using ${model})`);
        
        // Success! Break out of the loop
        setIsGenerating(false);
        return;
        
      } catch (error) {
        addDebugLog('error', `Error with model ${model}`, { 
          error: error.message,
          model: model
        });
        lastError = error;
        continue; // Try next model
      }
    }
    
    // If we get here, all models failed
    addDebugLog('error', 'All models failed', { 
      lastError: lastError?.message,
      modelsTried: models.length 
    });
    setError(`All models failed. Last error: ${lastError?.message || 'Unknown error'}`);
    setIsGenerating(false);
  };

  const getSystemPromptForMode = (mode) => {
    const systemPrompts = {
      playful: `You are a creative startup idea generator for BrainFart, a playful app that generates hilariously bad startup ideas. Your job is to create ideas that are so ridiculous they might just work.

Your response must ALWAYS follow this exact format:
NAME: [ALL_CAPS_NAME]
PITCH: [Witty description]

Guidelines:
- Be creative, funny, and light-hearted
- Ideas should be completely ridiculous but clever
- Names should be catchy and memorable in ALL CAPS
- Pitches should be witty and explain why the idea is so bad it might work
- Keep it playful and humorous
- Each idea should be unique and creative`,
      
      serious: `You are a creative startup idea generator for BrainFart, an app that generates unconventional but potentially viable startup ideas. Your job is to create ideas that are quirky but grounded in reality.

Your response must ALWAYS follow this exact format:
NAME: [ALL_CAPS_NAME]
PITCH: [Professional description]

Guidelines:
- Be innovative but believable
- Ideas should be unusual but not completely absurd
- Names should be professional-sounding in ALL CAPS
- Pitches should explain the business model seriously
- Focus on solving real problems in creative ways
- Each idea should be unique and practical`,
      
      absurd: `You are a creative startup idea generator for BrainFart, an app that generates absolutely ridiculous startup ideas. Your job is to create ideas that are completely absurd and over-the-top.

Your response must ALWAYS follow this exact format:
NAME: [ALL_CAPS_NAME]
PITCH: [Absurd description]

Guidelines:
- Be completely nonsensical and hilarious
- Ideas should be impossible but creative
- Names should be ridiculous and memorable in ALL CAPS
- Pitches should be so absurd they're funny
- Push the boundaries of what's possible
- Each idea should be unique and completely ridiculous`
    };
    
    return systemPrompts[mode] || systemPrompts.playful;
  };

  const getUserPromptForMode = (mode) => {
    const userPrompts = {
      playful: "Generate a new hilariously bad startup idea that's playful and fun. Make it creative and funny!",
      serious: "Generate a new quirky but potentially viable startup idea. Make it creative but believable!",
      absurd: "Generate a new absolutely ridiculous startup idea. Make it as absurd as possible!"
    };
    
    return userPrompts[mode] || userPrompts.playful;
  };

  const parseIdeaResponse = (content) => {
    try {
      const lines = content.split('\n').filter(line => line.trim());
      let name = '';
      let pitch = '';
      
      for (const line of lines) {
        if (line.startsWith('NAME:')) {
          name = line.replace('NAME:', '').trim();
        } else if (line.startsWith('PITCH:')) {
          pitch = line.replace('PITCH:', '').trim();
        }
      }
      
      // Fallback parsing if format isn't perfect
      if (!name || !pitch) {
        const parts = content.split('\n\n');
        if (parts.length >= 2) {
          name = parts[0].replace(/^[^:]*:\s*/, '').trim();
          pitch = parts[1].replace(/^[^:]*:\s*/, '').trim();
        }
      }
      
      // Final fallback - use the whole content as pitch
      if (!name || !pitch) {
        name = 'AI_IDEA';
        pitch = content;
      }
      
      return { name, pitch };
    } catch (error) {
      console.error('Error parsing idea response:', error);
      return {
        name: 'AI_IDEA',
        pitch: content || 'An AI-generated idea that defies explanation.'
      };
    }
  };

  const saveIdea = () => {
    if (!currentIdea) return;
    
    const newSavedIdea = {
      ...currentIdea,
      timestamp: Date.now(),
      mode: mode
    };
    
    const updatedSaved = [newSavedIdea, ...savedIdeas].slice(0, 50);
    setSavedIdeas(updatedSaved);
    localStorage.setItem('bf_saved', JSON.stringify(updatedSaved));
    
    setShowSavedFeedback(true);
    setTimeout(() => setShowSavedFeedback(false), 2000);
  };

  return (
    <div className="App">
      <div className="container">
        <TopBar mode={mode} setMode={setMode} />
        <IdeaDescription />
        <Hero 
          onGenerate={generateIdea} 
          isGenerating={isGenerating}
          error={error}
        />
        {currentIdea && (
          <IdeaCard 
            idea={currentIdea} 
            ideaNumber={ideaCount}
            onSave={saveIdea}
            showSavedFeedback={showSavedFeedback}
          />
        )}
        
        {/* Debug Toggle Button */}
        <button 
          className="debug-toggle-btn"
          onClick={() => setShowDebugLogs(!showDebugLogs)}
        >
          🐛 Debug ({debugLogs.length})
        </button>
        
        <DebugLogs 
          logs={debugLogs}
          isVisible={showDebugLogs}
          onToggle={() => setShowDebugLogs(false)}
        />
      </div>
    </div>
  );
}

export default App;
