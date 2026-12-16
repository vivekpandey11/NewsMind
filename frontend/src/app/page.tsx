
"use client";

import { useEffect, useMemo, useState } from "react";
import AskNewsMind from "./AskNewsMind";
import DailyDigest from "./DailyDigest";

type Article = {
  title: string;
  source: string;
  link: string;
  published: string;
  summary: string;
  relevance_score: number;
  matched_interests: string[];
};

const API_URL = "https://newsmind-1.onrender.com";

const navigation = [
  { id: "discover", label: "Discover", icon: "?" },
  { id: "feed", label: "My Feed", icon: "?" },
  { id: "research", label: "AI Research", icon: "?" },
  { id: "briefing", label: "Daily Briefing", icon: "?" },
  { id: "topics", label: "Topic Intelligence", icon: "?" },
  { id: "saved", label: "Saved Stories", icon: "?" },
];

function formatDate(value: string) {
  if (!value) return "Recently published";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState("discover");
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/news?limit=100`)
      .then((response) => {
        if (!response.ok) throw new Error("News service is unavailable.");
        return response.json();
      })
      .then((data) => setArticles(data.articles ?? []))
      .catch(() => setError("Unable to load news. Please try again shortly."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(articles.flatMap((article) => article.matched_interests ?? []))
      ),
    ],
    [articles]
  );

  const filtered = useMemo(
    () =>
      articles.filter((article) => {
        const text = `${article.title} ${article.summary} ${article.source}`;
        const matchesSearch = text.toLowerCase().includes(search.toLowerCase());
        const matchesCategory =
          category === "All" ||
          (article.matched_interests ?? []).includes(category);
        const matchesSaved = active !== "saved" || saved.includes(article.link);
        return matchesSearch && matchesCategory && matchesSaved;
      }),
    [articles, search, category, active, saved]
  );

  const sources = new Set(articles.map((article) => article.source)).size;
  const topics = new Set(
    articles.flatMap((article) => article.matched_interests ?? [])
  ).size;

  const featured = filtered[0];

  function toggleSaved(link: string) {
    setSaved((current) =>
      current.includes(link)
        ? current.filter((item) => item !== link)
        : [...current, link]
    );
  }

  function navigate(id: string) {
    setActive(id);
    setSearch("");
    setCategory("All");
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => navigate("discover")}>
          <span className="brand-mark">N</span>
          <span>
            <strong>NewsMind</strong>
            <small>THE INTELLIGENCE ROOM</small>
          </span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav">
          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`nav-item ${active === item.id ? "active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.id === "saved" && saved.length > 0 && (
                <span className="nav-count">{saved.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <span className="status-dot" />
            <div>
              <strong>News intelligence active</strong>
              <small>Connected to your news feed</small>
            </div>
          </div>
          <div className="sidebar-foot">A clearer view of the world.</div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            NEWSMIND <span>/</span>{" "}
            {navigation.find((item) => item.id === active)?.label.toUpperCase()}
          </div>
          <div className="topbar-right">
            <span className="live-indicator"><i /> NEWS FEED CONNECTED</span>
            <span className="avatar">N</span>
          </div>
        </header>

        <div className="content-area">
          <div className="eyebrow"><span /> YOUR PERSONAL INTELLIGENCE PLATFORM</div>

          <div className="hero-heading">
            <div>
              <h1>
                Understand the world.
                <br />
                <em>Beyond the headlines.</em>
              </h1>
              <p className="hero-description">
                The stories that matter, filtered through your interests and
                brought together with AI.
              </p>
            </div>
            <div className="hero-date">
              <span>YOUR NEWSROOM</span>
              <strong>{new Date().toLocaleDateString("en-IN", {
                weekday: "long", day: "numeric", month: "long"
              })}</strong>
            </div>
          </div>

          <div className="ticker">
            <span className="ticker-label">IN THE FEED</span>
            <div className="ticker-track">
              {articles.slice(0, 5).map((article, index) => (
                <span key={article.link}>
                  {article.title}
                  {index < Math.min(articles.length, 5) - 1 && <b> / </b>}
                </span>
              ))}
              {!articles.length && <span>Curating your latest news...</span>}
            </div>
          </div>

          <div className="stats-row">
            <div className="stat-block">
              <span>ARTICLES IN YOUR FEED</span>
              <strong>{loading ? "—" : articles.length}</strong>
            </div>
            <div className="stat-block">
              <span>NEWS SOURCES</span>
              <strong>{loading ? "—" : sources}</strong>
            </div>
            <div className="stat-block">
              <span>INTEREST AREAS</span>
              <strong>{loading ? "—" : topics}</strong>
            </div>
            <div className="stat-note">
              <span className="status-dot" />
              Your intelligence feed
              <small>Personalized news collection</small>
            </div>
          </div>

          {active === "research" && (
            <section id="research" className="workspace-section">
              <div className="section-kicker">THINK DEEPER</div>
              <h2>AI Research Desk</h2>
              <p className="section-description">
                Ask questions. Explore developments. Follow the sources.
              </p>
              <AskNewsMind />
            </section>
          )}

          {active === "briefing" && (
            <section id="briefing" className="workspace-section">
              <div className="section-kicker">YOUR DAILY PERSPECTIVE</div>
              <h2>The Daily Briefing</h2>
              <p className="section-description">
                A concise AI-generated overview of your important stories.
              </p>
              <DailyDigest />
            </section>
          )}

          {(active === "discover" || active === "feed" ||
            active === "saved" || active === "topics") && (
            <>
              {active === "discover" && (
                <section className="featured-section">
                  <div className="section-heading">
                    <div>
                      <div className="section-kicker">EDITOR&apos;S SELECTION</div>
                      <h2>Today&apos;s perspective</h2>
                    </div>
                    <span className="subtle-label">01 / FEATURED STORY</span>
                  </div>

                  {featured && !loading ? (
                    <article className="feature-card">
                      <div className="feature-copy">
                        <span className="feature-source">{featured.source}</span>
                        <h3>{featured.title}</h3>
                        <p>{featured.summary || "Explore this developing story."}</p>
                        <div className="feature-meta">
                          <span>{formatDate(featured.published)}</span>
                          <a href={featured.link} target="_blank" rel="noreferrer">
                            READ THE STORY ?
                          </a>
                        </div>
                      </div>
                      <div className="feature-art">
                        <div className="orbit orbit-one" />
                        <div className="orbit orbit-two" />
                        <div className="orbit-core">N<span>?</span></div>
                        <small>THE BIGGER PICTURE</small>
                      </div>
                    </article>
                  ) : (
                    <div className="empty-state">
                      {loading ? "Gathering your stories..." : "No featured story available."}
                    </div>
                  )}
                </section>
              )}

              <section className="workspace-section">
                <div className="section-heading">
                  <div>
                    <div className="section-kicker">
                      {active === "saved" ? "YOUR READING LIST" :
                       active === "topics" ? "EXPLORE THE LANDSCAPE" :
                       "CURATED FOR YOUR INTERESTS"}
                    </div>
                    <h2>
                      {active === "saved" ? "Saved stories" :
                       active === "topics" ? "Topic intelligence" :
                       active === "feed" ? "Your personal feed" : "Latest stories"}
                    </h2>
                  </div>
                  <span className="subtle-label">{filtered.length} STORIES</span>
                </div>

                {active === "topics" && (
                  <div className="topic-cloud">
                    {categories.filter((item) => item !== "All").map((item) => (
                      <button
                        key={item}
                        className={`topic-chip ${category === item ? "selected" : ""}`}
                        onClick={() => setCategory(category === item ? "All" : item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}

                <div className="feed-toolbar">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search stories, topics and sources..."
                    aria-label="Search stories"
                  />
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    aria-label="Filter by topic"
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                {error && <div className="error-state">{error}</div>}
                {loading && <div className="empty-state">Curating your news feed...</div>}
                {!loading && !error && filtered.length === 0 && (
                  <div className="empty-state">
                    {active === "saved"
                      ? "No saved stories yet. Bookmark an article to find it here."
                      : "No matching stories. Try another search or topic."}
                  </div>
                )}

                <div className="article-grid">
                  {filtered.map((article, index) => (
                    <article className="article-card" key={article.link || index}>
                      <div className="article-topline">
                        <span className="article-source">{article.source}</span>
                        <button
                          className={`save-button ${saved.includes(article.link) ? "is-saved" : ""}`}
                          onClick={() => toggleSaved(article.link)}
                          aria-label="Save story"
                          title="Save story"
                        >
                          {saved.includes(article.link) ? "?" : "?"}
                        </button>
                      </div>
                      <div className="article-number">STORY / {String(index + 1).padStart(2, "0")}</div>
                      <h3>{article.title}</h3>
                      <p className="article-summary">
                        {article.summary || "Open this story to explore the latest development."}
                      </p>
                      <div className="article-tags">
                        {(article.matched_interests ?? []).slice(0, 3).map((interest) => (
                          <span key={interest}>{interest}</span>
                        ))}
                      </div>
                      <div className="article-footer">
                        <span>{formatDate(article.published)}</span>
                        <a href={article.link} target="_blank" rel="noreferrer">
                          READ STORY ?
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}

          <footer className="page-footer">
            <span>NEWSMIND — THE INTELLIGENCE ROOM</span>
            <span>LESS NOISE. MORE PERSPECTIVE.</span>
          </footer>
        </div>
      </section>
    </main>
  );
}

