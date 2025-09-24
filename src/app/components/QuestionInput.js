'use client';
import React, { useState } from "react";

function QuestionInput({ onSubmit }) {
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    onSubmit(question); 

    try {
      // UPDATED: This now calls the correct, relative API path for your unified app.
      const response = await fetch('/api/ask', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data:')) {
            const dataString = line.substring(5).trim();
            if (dataString) {
              const data = JSON.parse(dataString);
              window.dispatchEvent(new CustomEvent('answerComplete', { detail: { answer: data.answer } }));
            }
          }
        }
      }
    } catch (err) {
      console.error("Error submitting or streaming question:", err);
      alert("An error occurred. Please try again.");
    } finally {
        setIsLoading(false);
        setQuestion("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={question}
        onChange={e => setQuestion(e.target.value)}
        placeholder="Ask a question…"
        disabled={isLoading}
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Generating…" : "Send"}
      </button>
    </form>
  );
}

export default QuestionInput;