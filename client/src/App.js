import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import CommandInput from './components/CommandInput';
import CommandHistory from './components/CommandHistory';
import BrowserView from './components/BrowserView';
import StatusBar from './components/StatusBar';
import { motion } from 'framer-motion';

function App() {
  const [commands, setCommands] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [browserStatus, setBrowserStatus] = useState('disconnected');
  const wsRef = useRef(null);

  useEffect(() => {
    connectWebSocket();
    checkStatus();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const connectWebSocket = () => {
    const ws = new WebSocket('ws://localhost:8000/ws');
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      setBrowserStatus('connected');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'result') {
        handleCommandResult(data.data);
      } else if (data.type === 'error') {
        handleError(data.message);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      setBrowserStatus('disconnected');
      setTimeout(connectWebSocket, 3000);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setBrowserStatus('error');
    };
  };

  const checkStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/status');
      const data = await response.json();
      setBrowserStatus(data.browser_active ? 'active' : 'inactive');
    } catch (error) {
      setBrowserStatus('error');
    }
  };

  const handleCommandResult = (result) => {
    const newCommand = {
      id: Date.now(),
      command: result.command || 'Unknown command',
      result: result,
      timestamp: new Date().toISOString(),
      success: result.success
    };
    
    setCommands(prev => [newCommand, ...prev]);
    setIsProcessing(false);
  };

  const handleError = (message) => {
    const errorCommand = {
      id: Date.now(),
      command: 'Error',
      result: { success: false, message },
      timestamp: new Date().toISOString(),
      success: false
    };
    
    setCommands(prev => [errorCommand, ...prev]);
    setIsProcessing(false);
  };

  const executeCommand = async (command) => {
    if (!command.trim()) return;
    
    setIsProcessing(true);
    
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ command }));
    } else {
      try {
        const response = await fetch('http://localhost:8000/api/execute', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ command }),
        });
        
        const result = await response.json();
        handleCommandResult({ ...result, command });
      } catch (error) {
        handleError('Failed to execute command');
      }
    }
  };

  const clearHistory = () => {
    setCommands([]);
  };

  return (
    <div className="App">
      <motion.div 
        className="app-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <header className="app-header">
          <h1>🤖 BrowserAI</h1>
          <p>Control your browser with natural language</p>
        </header>

        <div className="main-content">
          <div className="left-panel">
            <CommandInput 
              onExecute={executeCommand}
              isProcessing={isProcessing}
            />
            
            <CommandHistory 
              commands={commands}
              onClear={clearHistory}
            />
          </div>

          <div className="right-panel">
            <BrowserView 
              commands={commands}
              isConnected={isConnected}
            />
          </div>
        </div>

        <StatusBar 
          status={browserStatus}
          isConnected={isConnected}
          isProcessing={isProcessing}
        />
      </motion.div>
    </div>
  );
}

export default App;
