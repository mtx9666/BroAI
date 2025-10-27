import React from 'react';
import { motion } from 'framer-motion';
import { Activity, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import './StatusBar.css';

const StatusBar = ({ status, isConnected, isProcessing }) => {
  const getStatusInfo = () => {
    switch (status) {
      case 'active':
        return {
          icon: <CheckCircle size={16} />,
          text: 'Browser Active',
          color: '#2ed573',
          bgColor: '#d4edda'
        };
      case 'connected':
        return {
          icon: <CheckCircle size={16} />,
          text: 'Connected',
          color: '#2ed573',
          bgColor: '#d4edda'
        };
      case 'inactive':
        return {
          icon: <Activity size={16} />,
          text: 'Browser Inactive',
          color: '#ffa502',
          bgColor: '#fff3cd'
        };
      case 'disconnected':
        return {
          icon: <XCircle size={16} />,
          text: 'Disconnected',
          color: '#ff6b6b',
          bgColor: '#f8d7da'
        };
      case 'error':
        return {
          icon: <AlertTriangle size={16} />,
          text: 'Connection Error',
          color: '#dc3545',
          bgColor: '#f8d7da'
        };
      default:
        return {
          icon: <Activity size={16} />,
          text: 'Initializing',
          color: '#6c757d',
          bgColor: '#e9ecef'
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <motion.div 
      className="status-bar"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="status-content">
        <div className="status-left">
          <div 
            className="status-indicator"
            style={{ 
              color: statusInfo.color,
              backgroundColor: statusInfo.bgColor
            }}
          >
            {statusInfo.icon}
            <span>{statusInfo.text}</span>
          </div>
          
          {isProcessing && (
            <motion.div 
              className="processing-indicator"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <Activity className="spinning" size={14} />
              <span>Processing...</span>
            </motion.div>
          )}
        </div>

        <div className="status-right">
          <div className="status-item">
            <span className="status-label">WebSocket:</span>
            <span className={`status-value ${isConnected ? 'connected' : 'disconnected'}`}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          
          <div className="status-item">
            <span className="status-label">Browser:</span>
            <span className={`status-value ${status === 'active' ? 'active' : 'inactive'}`}>
              {status === 'active' ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default StatusBar;
