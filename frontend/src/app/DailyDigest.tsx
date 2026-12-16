
"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

const API_URL = "https://newsmind-1.onrender.com";

type DigestArticle = {
  title: string;
  source: string;
  link: string;
  summary: string;
  relevance_score: number;
  matched_interests: string[];
};

type DigestData = {
  status: string;
  digest_date?: string;
  generated_at?: string;
  article_count: number;
  digest: string;
  articles: DigestArticle[];
  message?: string;
};

export default function DailyDigest() {
  const [data, setData] = useState<DigestData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDigest() {
      try {
        const response = await fetch(`${API_URL}/digest`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.detail || "Could not load daily briefing.");
        }

        setData(result);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not connect to NewsMind."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchDigest();
  }, []);

  return (
    <section className="digest-panel">
      <div className="ai-heading">YOUR PERSONALIZED INTELLIGENCE REPORT</div>
      <h3>The world, in perspective.</h3>
      <p className="ai-description">
        A curated briefing generated from the latest articles in your news feed.
      </p>

      {loading && (
        <div className="empty-state">Preparing your daily briefing...</div>
      )}

      {error && <div className="error-state">{error}</div>}

      {!loading && !error && data?.status === "empty" && (
        <div className="empty-state">
          {data.message || "No relevant news is available right now."}
        </div>
      )}

      {!loading && !error && data?.status === "success" && (
        <>
          <div className="digest-meta">
            {data.article_count} SELECTED STORIES
            {data.digest_date && `  /  ${data.digest_date}`}
            {"  /  PERSONALIZED BRIEFING"}
          </div>

          <div className="prose-digest">
            <ReactMarkdown>
              {data.digest || "No digest content was generated."}
            </ReactMarkdown>
          </div>

          {data.articles?.length > 0 && (
            <>
              <div className="section-kicker" style={{ marginTop: 32 }}>
                THE STORIES BEHIND YOUR BRIEFING
              </div>
              <div className="digest-articles">
                {data.articles.map((article, index) => (
                  <article
                    className="digest-article"
                    key={`${article.link}-${index}`}
                  >
                    <small>{article.source}</small>
                    <h4>{article.title}</h4>
                    <p>
                      {article.summary || "Explore the original news story."}
                    </p>
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      READ ORIGINAL STORY ↗
                    </a>
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
