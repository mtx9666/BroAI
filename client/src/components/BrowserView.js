import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Monitor, Wifi, WifiOff, AlertCircle } from 'lucide-react';
import './BrowserView.css';

const BrowserView = ({ commands, isConnected }) => {
  const [currentScreenshot, setCurrentScreenshot] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const latestCommand = commands.find(cmd => cmd.result?.screenshot);
    if (latestCommand) {
      setCurrentScreenshot(latestCommand.result.screenshot);
    }
  }, [commands]);

  const getConnectionStatus = () => {
    if (!isConnected) {
      return {
        status: 'disconnected',
        icon: <WifiOff size={20} />,
        text: 'Disconnected',
        color: '#ff6b6b'
      };
    }
    
    return {
      status: 'connected',
      icon: <Wifi size={20} />,
      text: 'Connected',
      color: '#2ed573'
    };
  };

  const connectionStatus = getConnectionStatus();

  return (
    <div className="browser-view">
      <div className="browser-header">
        <div className="browser-title">
          <Monitor size={20} />
          <h3>Browser View</h3>
        </div>
        <div 
          className="connection-status"
          style={{ color: connectionStatus.color }}
        >
          {connectionStatus.icon}
          <span>{connectionStatus.text}</span>
        </div>
      </div>

      <div className="browser-content">
        {currentScreenshot ? (
          <motion.div
            className="screenshot-container"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <img
              src={`data:image/png;base64,${currentScreenshot}`}
              alt="Browser Screenshot"
              className="browser-screenshot"
            />
            <div className="screenshot-overlay">
              <div className="screenshot-info">
                <span>Live Browser View</span>
                <small>Last updated: {new Date().toLocaleTimeString()}</small>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="empty-browser">
            <div className="empty-content">
              <Monitor size={64} className="empty-icon" />
              <h4>Browser Ready</h4>
              <p>Give me a command to see the browser in action</p>
              <div className="browser-features">
                <div className="feature">
                  <div className="feature-dot"></div>
                  <span>Navigate to websites</span>
                </div>
                <div className="feature">
                  <div className="feature-dot"></div>
                  <span>Click and interact</span>
                </div>
                <div className="feature">
                  <div className="feature-dot"></div>
                  <span>Fill forms and search</span>
                </div>
                <div className="feature">
                  <div className="feature-dot"></div>
                  <span>Take screenshots</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="loading-overlay">
            <motion.div
              className="loading-spinner"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Monitor size={32} />
            </motion.div>
            <p>Processing command...</p>
          </div>
        )}
      </div>

      <div className="browser-stats">
        <div className="stat">
          <span className="stat-number">{commands.length}</span>
          <span className="stat-label">Commands</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {commands.filter(cmd => cmd.success).length}
          </span>
          <span className="stat-label">Successful</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {commands.filter(cmd => !cmd.success).length}
          </span>
          <span className="stat-label">Failed</span>
        </div>
      </div>
    </div>
  );
};

export default BrowserView;
