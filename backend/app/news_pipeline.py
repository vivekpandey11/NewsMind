import json
import logging
import os

from backend.app.news_ingestion import fetch_news, OUTPUT_FILE
from backend.app.relevance_ranking import rank_news
from backend.app.supabase_store import save_articles

RANKED_FILE = OUTPUT_FILE.with_name("ranked_news.json")

logger = logging.getLogger("newsmind.pipeline")


def sync_ranked_articles():
    with RANKED_FILE.open("r", encoding="utf-8") as file:
        ranked_articles = json.load(file)

    return save_articles(ranked_articles)


def refresh_news(limit_per_feed=5):
    """
    Fetch fresh RSS news, rank articles and sync them to Supabase.
    Preserve existing news if fetching fails.
    """

    try:
        articles = fetch_news(limit_per_feed=limit_per_feed)

        if not articles:
            logger.warning("No fresh articles fetched. Keeping existing news.")

            saved_count = sync_ranked_articles() if RANKED_FILE.exists() else 0

            return {
                "status": "unchanged",
                "message": "No fresh articles. Existing news synced.",
                "article_count": saved_count,
            }

        OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

        if OUTPUT_FILE.exists():
            with OUTPUT_FILE.open("r", encoding="utf-8") as file:
                existing_articles = json.load(file)

            if existing_articles == articles:
                logger.info("News unchanged. Syncing existing ranked articles.")

                saved_count = sync_ranked_articles()

                return {
                    "status": "unchanged",
                    "message": "Existing news synced to Supabase.",
                    "article_count": saved_count,
                }

        temp_file = OUTPUT_FILE.with_suffix(".tmp")

        try:
            with temp_file.open("w", encoding="utf-8") as file:
                json.dump(articles, file, indent=2, ensure_ascii=False)

            os.replace(temp_file, OUTPUT_FILE)

        finally:
            if temp_file.exists():
                temp_file.unlink()

        rank_news()

        saved_count = sync_ranked_articles()

        logger.info(
            "News refresh completed. Articles saved to Supabase: %s",
            saved_count,
        )

        return {
            "status": "success",
            "message": "News fetched, ranked and synced to Supabase.",
            "article_count": saved_count,
        }

    except Exception:
        logger.exception("News refresh failed.")

        return {
            "status": "error",
            "message": "News refresh or Supabase sync failed.",
            "article_count": 0,
        }
