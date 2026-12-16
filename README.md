# 🧠 NewsMind — Personalized AI News Agent

**Your personal AI-powered news intelligence platform.**

NewsMind is an intelligent news aggregation and research platform that collects news from multiple RSS sources, organizes it by relevance, and uses AI to help users explore, understand, and summarize current events.

Instead of switching between multiple news websites, NewsMind brings personalized news discovery, AI-powered research, and daily briefings into one place.

## ✨ Key Features

- **Discover News:** Explore the latest news collected from multiple trusted RSS sources.
- **Personalized Feed:** Browse news based on topics and categories of interest.
- **AI Research Desk:** Ask questions about current news and receive AI-generated answers supported by relevant articles.
- **Daily Briefing:** Get an AI-generated summary of important news stories.
- **Topic Intelligence:** Explore news through category-based filtering.
- **Saved Stories:** Save interesting articles during your session.
- **Automatic News Updates:** Fetch and synchronize fresh news automatically every 30 minutes.
- **Responsive Interface:** Modern editorial-style interface designed for desktop and mobile screens.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React, TypeScript |
| Styling | Custom CSS |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| News Collection | RSS Feeds, Feedparser |
| Database | Supabase |
| News Retrieval | TF-IDF / BM25-based relevance retrieval and ranking |
| Deployment | Vercel, Render |
| Automation | GitHub Actions |
| Version Control | Git, GitHub |

## 🏗️ System Architecture

```text
          RSS NEWS SOURCES
                 |
                 v
        News Ingestion Pipeline
                 |
                 v
       News Processing & Ranking
                 |
                 v
             SUPABASE
          (News Database)
                 |
          +------+------+
          |             |
          v             v
    News Retrieval   Daily Digest
          |             |
          v             v
      FastAPI Backend
          |
     +----+----------+
     |               |
     v               v
  Gemini AI       News APIs
     |               |
     +-------+-------+
             |
             v
       Next.js Frontend
             |
             v
        NEWSMIND UI
```

## 🤖 AI & News Intelligence

NewsMind combines news retrieval with generative AI to provide context-aware news assistance.

- Collects articles from multiple RSS feeds.
- Processes and ranks articles based on relevance.
- Uses title weighting, phrase normalization, and BM25-based retrieval improvements to improve search relevance.
- Retrieves relevant articles from Supabase.
- Passes retrieved context to the Gemini API for AI-powered responses.
- Includes fallback handling for AI API quota and availability issues.

## 📰 News Sources

The ingestion pipeline has been configured with sources including:

- BBC News
- NPR
- BBC Technology
- TechCrunch AI
- The Verge AI
- MIT Technology Review
- OpenAI News

## 🔌 Backend API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/health` | GET | Check backend health |
| `/news` | GET | Retrieve latest news |
| `/ask` | POST | Ask AI questions about news |
| `/digest` | GET | Retrieve daily news briefing |
| `/refresh-news` | POST | Trigger protected news refresh |

The news refresh endpoint uses token-based authentication through the `X-Refresh-Token` header.

## ⚙️ Automated News Pipeline

NewsMind uses GitHub Actions to automate news updates.

1. GitHub Actions triggers the scheduled workflow every 30 minutes.
2. The workflow calls the deployed FastAPI refresh endpoint.
3. The backend fetches new articles from configured RSS sources.
4. Articles are processed, ranked, and synchronized with Supabase.
5. The frontend retrieves updated news from the backend.

This reduces the need for manual news updates.

## 🚀 Project Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase |
| Scheduled Refresh | GitHub Actions |

**Live Application:** [NewsMind](https://news-mind-pi.vercel.app/)

**GitHub Repository:** [vivekpandey11/NewsMind](https://github.com/vivekpandey11/NewsMind)

## 💻 Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/vivekpandey11/NewsMind.git
cd NewsMind
```

### 2. Backend Setup

Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the backend environment variables in `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
NEWS_REFRESH_TOKEN=your_refresh_token
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
```

Start the backend:

```bash
uvicorn backend.app.main:app --reload
```

Backend documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open:

`http://localhost:3000`

## 🔐 Security & Reliability

- API credentials are managed through environment variables.
- News refresh is protected using token-based authentication.
- Supabase provides persistent storage for collected news.
- AI quota and availability issues are handled through fallback mechanisms.
- Automated refresh reduces dependency on manual execution.

## 🎯 Project Objective

The goal of NewsMind is to make news consumption more intelligent, personalized, and efficient by combining automated news ingestion, relevance-based retrieval, generative AI, and a modern web interface.

**NewsMind transforms traditional news browsing into an AI-powered news intelligence experience.**

---

*Built as an end-to-end AI/ML and full-stack development project.*
