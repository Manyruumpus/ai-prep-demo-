'use client'; 
import React, { useState, useEffect } from "react";
import QuestionInput from "./components/QuestionInput";
import VisualizationCanvas from "./components/VisualizationCanvas";
import './globals.css';

export default function Home() {
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentAnswer, setCurrentAnswer] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  
  // This effect listens for the custom event dispatched by QuestionInput when the answer arrives
  useEffect(() => {
    const handleAnswerComplete = (event) => {
      const { answer } = event.detail;
      setCurrentAnswer(answer);
      setIsLoading(false);
      if (answer.visualization) {
        setPlaying(true);
        // Auto-pause after its duration
        setTimeout(() => setPlaying(false), answer.visualization.duration || 4000);
      }
    };
    
    window.addEventListener('answerComplete', handleAnswerComplete);
    return () => window.removeEventListener('answerComplete', handleAnswerComplete);
  }, []);


  // This function is called by QuestionInput immediately on submit
  const handleQuestionSubmit = (questionText) => {
    setCurrentQuestion(questionText);
    setCurrentAnswer(null);
    setIsLoading(true);
  };

  return (
    <div className="App">
      <div className="visualization-panel">
        { !currentAnswer && !isLoading && 
            <div className="placeholder-text">
                <h2>Live Visualization Display</h2>
                {/* THIS IS THE CORRECTED LINE */}
                <p>{`Ask a question about "Newton's Laws", "Photosynthesis", etc. to see visuals here.`}</p>
            </div>
        }
        <VisualizationCanvas 
          spec={currentAnswer ? currentAnswer.visualization : null} 
          playing={playing} 
        />
        <div className="controls">
          <button 
            onClick={() => setPlaying(true)} 
            disabled={!currentAnswer || !currentAnswer.visualization || playing}
          >
            Play
          </button>
          <button 
            onClick={() => setPlaying(false)} 
            disabled={!currentAnswer || !currentAnswer.visualization || !playing}
          >
            Pause
          </button>
        </div>
      </div>
      
      <div className="chat-panel">
        <h1>AiPrep Visualizer</h1>
        <QuestionInput onSubmit={handleQuestionSubmit} />
        
        <div className="answer-display">
          {currentQuestion && (
            <div className="question-card">
              <strong>Question:</strong> {currentQuestion}
            </div>
          )}
          
          {isLoading ? (
            <div className="answer-card loading">
              <div className="spinner"></div>
              Generating answer and visualization...
            </div>
          ) : currentAnswer ? (
            <div className="answer-card">
              <strong>Answer:</strong> {currentAnswer.text}
            </div>
          ) : !currentQuestion ? (
            <div className="answer-card">
              Ask a question to get started...
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}