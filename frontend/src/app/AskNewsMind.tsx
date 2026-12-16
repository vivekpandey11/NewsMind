
"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

type Source = {
  title: string;
  source: string;
  link: string;
  similarity: number;
};

export default function AskNewsMind() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function askQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim() || loading) return;

    setLoading(true);
    setError("");
    setAnswer("");
    setSources([]);

    try {
      const response = await fetch("https://newsmind-1.onrender.com/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim() }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Could not generate an answer.");
      }

      setAnswer(data.answer || "No answer was generated.");
      setSources(data.sources || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not connect to NewsMind."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="ai-panel">
      <div className="ai-heading">✳ NEWSMIND INTELLIGENCE ENGINE</div>
      <h3>Ask better questions.</h3>
      <p className="ai-description">
        Explore current developments using your news feed. Every answer is
        grounded in retrieved articles and their sources.
      </p>

      <form onSubmit={askQuestion} className="ai-form">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about AI, business, technology, world events..."
          aria-label="Ask NewsMind a question"
        />
        <button type="submit" disabled={loading || !question.trim()}>
          {loading ? "THINKING..." : "ASK NEWSMIND ↗"}
        </button>
      </form>

      <div className="topic-cloud">
        {[
          "Latest AI developments",
          "Technology trends",
          "Business and startups",
        ].map((suggestion) => (
          <button
            type="button"
            className="topic-chip"
            key={suggestion}
            onClick={() => setQuestion(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>

      {loading && (
        <div className="empty-state">
          Searching your news collection and preparing an answer...
        </div>
      )}

      {error && <div className="error-state">{error}</div>}

      {answer && (
        <div className="ai-answer">
          <h4>✳ AI-GENERATED INSIGHT</h4>
          <div className="markdown-content">
            <ReactMarkdown>{answer}</ReactMarkdown>
          </div>

          {sources.length > 0 && (
            <>
              <div className="section-kicker" style={{ marginTop: 25 }}>
                SOURCES BEHIND THIS ANSWER
              </div>
              <div className="source-list">
                {sources.map((source, index) => (
                  <article
                    className="source-card"
                    key={`${source.link}-${index}`}
                  >
                    <small>
                      SOURCE {String(index + 1).padStart(2, "0")} · {source.source}
                    </small>
                    <a href={source.link} target="_blank" rel="noopener noreferrer">
                      {source.title} ↗
                    </a>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
