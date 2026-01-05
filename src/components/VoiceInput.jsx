import React, { useState, useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMicrophone, faMicrophoneSlash } from '@fortawesome/free-solid-svg-icons';
import PropTypes from 'prop-types';

const VoiceInput = ({ onVoiceInput, language = 'en-US', placeholder = 'Click microphone to speak' }) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    // Check if browser supports Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = language;

      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        onVoiceInput(transcript);
        setIsListening(false);
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      // Use a microtask to avoid synchronous state updates
      Promise.resolve().then(() => {
        setRecognition(recognitionInstance);
        setIsSupported(true);
      });
    } else {
      Promise.resolve().then(() => {
        setIsSupported(false);
      });
      console.warn('Speech recognition not supported in this browser');
    }
  }, [language]); // Removed onVoiceInput from dependencies to prevent infinite re-renders

  const toggleListening = () => {
    if (!recognition) return;

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  if (!isSupported) {
    return (
      <Button 
        variant="outline-secondary" 
        size="sm" 
        disabled
        title="Voice input not supported in this browser"
      >
        <FontAwesomeIcon icon={faMicrophoneSlash} />
      </Button>
    );
  }

  return (
    <Button 
      variant={isListening ? 'danger' : 'primary'} 
      size="sm"
      onClick={toggleListening}
      className="voice-input-button"
      title={isListening ? 'Stop listening' : placeholder}
      style={{ 
        borderRadius: '50%', 
        width: '40px', 
        height: '40px',
        animation: isListening ? 'pulse 1.5s infinite' : 'none'
      }}
    >
      <FontAwesomeIcon icon={faMicrophone} />
    </Button>
  );
};

VoiceInput.propTypes = {
  onVoiceInput: PropTypes.func.isRequired,
  language: PropTypes.string,
  placeholder: PropTypes.string
};

export default VoiceInput;
