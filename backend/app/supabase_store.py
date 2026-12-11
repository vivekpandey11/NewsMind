import os
import logging

from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

logger = logging.getLogger("newsmind.supabase")


def get_supabase_client():
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")

    if not url or not key:
        raise ValueError("Supabase environment variables are missing.")

    return create_client(url, key)


def save_articles(articles):
    if not articles:
        return 0

    client = get_supabase_client()

    records = [
        {
            "title": article.get("title", ""),
            "source": article.get("source"),
            "link": article.get("link"),
            "published": article.get("published"),
            "summary": article.get("summary"),
            "relevance_score": article.get("relevance_score", 0),
            "matched_interests": article.get("matched_interests", []),
        }
        for article in articles
        if article.get("link")
    ]

    if not records:
        return 0

    client.table("news_articles").upsert(
        records,
        on_conflict="link"
    ).execute()

    logger.info("Saved %s articles to Supabase.", len(records))
    return len(records)

def get_articles(limit=10):
    client = get_supabase_client()

    response = (
        client.table("news_articles")
        .select("*")
        .order("relevance_score", desc=True)
        .limit(limit)
        .execute()
    )

    return response.data or []
