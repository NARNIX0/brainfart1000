import React, { useState } from 'react';

const DebugLogs = ({ logs, isVisible, onToggle }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isVisible) return null;

  return (
    <div className="debug-logs">
      <div className="debug-header" onClick={() => setIsExpanded(!isExpanded)}>
        <h3>🐛 Debug Logs ({logs.length})</h3>
        <button className="debug-toggle">
          {isExpanded ? '▼' : '▶'}
        </button>
        <button className="debug-close" onClick={onToggle}>
          ✕
        </button>
      </div>
      
      {isExpanded && (
        <div className="debug-content">
          {logs.length === 0 ? (
            <p className="debug-empty">No logs yet. Try generating an idea!</p>
          ) : (
            <div className="debug-entries">
              {logs.map((log, index) => (
                <div key={index} className={`debug-entry ${log.type}`}>
                  <div className="debug-timestamp">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="debug-message">
                    <strong>{log.type.toUpperCase()}:</strong> {log.message}
                  </div>
                  {log.data && (
                    <details className="debug-data">
                      <summary>Details</summary>
                      <pre>{JSON.stringify(log.data, null, 2)}</pre>
                    </details>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DebugLogs;
