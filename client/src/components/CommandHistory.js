import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Trash2 } from 'lucide-react';
import './CommandHistory.css';

const CommandHistory = ({ commands, onClear }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getStatusIcon = (success) => {
    return success ? (
      <CheckCircle className="status-icon success" size={16} />
    ) : (
      <XCircle className="status-icon error" size={16} />
    );
  };

  const getActionColor = (action) => {
    const colors = {
      navigate: '#667eea',
      click: '#2ed573',
      type: '#ffa502',
      search: '#ff4757',
      scroll: '#5f27cd',
      screenshot: '#00d2d3',
      extract: '#ff9ff3',
      error: '#ff6b6b'
    };
    return colors[action] || '#666';
  };

  return (
    <div className="command-history">
      <div className="history-header">
        <h3>Command History</h3>
        {commands.length > 0 && (
          <button onClick={onClear} className="clear-button">
            <Trash2 size={16} />
            Clear
          </button>
        )}
      </div>

      <div className="history-list">
        <AnimatePresence>
          {commands.length === 0 ? (
            <div className="empty-state">
              <Clock size={48} className="empty-icon" />
              <p>No commands yet</p>
              <span>Start by giving me a command above</span>
            </div>
          ) : (
            commands.map((cmd) => (
              <motion.div
                key={cmd.id}
                className={`command-item ${cmd.success ? 'success' : 'error'}`}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <div className="command-header">
                  <div className="command-info">
                    {getStatusIcon(cmd.success)}
                    <span className="command-text">{cmd.command}</span>
                  </div>
                  <span className="command-time">{formatTime(cmd.timestamp)}</span>
                </div>

                {cmd.result && (
                  <div className="command-result">
                    <div className="result-message">
                      {cmd.result.message}
                    </div>
                    
                    {cmd.result.action && (
                      <div 
                        className="action-badge"
                        style={{ backgroundColor: getActionColor(cmd.result.action) }}
                      >
                        {cmd.result.action}
                      </div>
                    )}
                  </div>
                )}

                {cmd.result?.screenshot && (
                  <div className="screenshot-preview">
                    <img 
                      src={`data:image/png;base64,${cmd.result.screenshot}`}
                      alt="Screenshot"
                      className="screenshot-image"
                    />
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CommandHistory;
