import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Send, Loader } from 'lucide-react';
import './CommandInput.css';

const CommandInput = ({ onExecute, isProcessing }) => {
  const [command, setCommand] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setCommand(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      setIsSupported(true);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (command.trim() && !isProcessing) {
      onExecute(command.trim());
      setCommand('');
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="command-input-container">
      <h3>Give me a command</h3>
      <form onSubmit={handleSubmit} className="command-form">
        <div className="input-group">
          <textarea
            ref={inputRef}
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Try: 'Go to google.com' or 'Search for best restaurants'"
            className="command-textarea"
            rows="3"
            disabled={isProcessing}
          />
          
          <div className="button-group">
            {isSupported && (
              <motion.button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`voice-button ${isListening ? 'listening' : ''}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              </motion.button>
            )}
            
            <motion.button
              type="submit"
              disabled={!command.trim() || isProcessing}
              className="send-button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isProcessing ? <Loader className="spinning" size={20} /> : <Send size={20} />}
            </motion.button>
          </div>
        </div>
      </form>

      <div className="example-commands">
        <h4>Try these commands:</h4>
        <div className="command-chips">
          {[
            "Go to google.com",
            "Search for weather",
            "Click the search button",
            "Take a screenshot",
            "Scroll down"
          ].map((example, index) => (
            <motion.button
              key={index}
              className="command-chip"
              onClick={() => setCommand(example)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {example}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CommandInput;
