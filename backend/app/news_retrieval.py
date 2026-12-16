
import re
import math
from collections import Counter

from backend.app.supabase_store import get_articles




STOP_WORDS = {
    "the", "is", "are", "was", "were", "a", "an", "and",
    "or", "but", "in", "on", "at", "to", "for", "of",
    "with", "by", "from", "about", "as", "it", "its",
    "this", "that", "these", "those", "be", "been",
    "what", "which", "who", "when", "where", "why",
    "how", "can", "could", "would", "should", "do",
    "does", "did", "has", "have", "had", "will",
    "latest", "news"
}

# Normalize equivalent phrases before tokenization.
PHRASE_NORMALIZATIONS = {
    "artificial intelligence": "ai",
    "generative artificial intelligence": "generative ai",
    "gen ai": "generative ai",
}

_cached_signature = None
_cached_articles = []
_cached_title_tokens = []
_cached_summary_tokens = []
_cached_doc_freq = Counter()
_cached_avg_title_length = 0
_cached_avg_summary_length = 0


def normalize_text(text: str) -> str:
    text = (text or "").lower()

    for phrase, replacement in PHRASE_NORMALIZATIONS.items():
        text = re.sub(
            r"\b" + re.escape(phrase) + r"\b",
            replacement,
            text
        )

    return text


def tokenize(text: str) -> list[str]:
    normalized = normalize_text(text)
    words = re.findall(r"[a-z0-9]+", normalized)

    return [
        word for word in words
        if word not in STOP_WORDS
    ]


def get_article_data():
    global _cached_signature
    global _cached_articles
    global _cached_title_tokens
    global _cached_summary_tokens
    global _cached_doc_freq
    global _cached_avg_title_length
    global _cached_avg_summary_length

    articles = get_articles(limit=500)

    if not isinstance(articles, list):
        raise ValueError("Supabase news data must be a list.")

    signature = tuple(
        (article.get("id"), article.get("updated_at"))
        for article in articles
    )

    if _cached_signature != signature:
        print("Loading news from Supabase and building search index...")

        title_documents = []
        summary_documents = []
        doc_freq = Counter()

        for article in articles:
            title_tokens = tokenize(article.get("title", ""))
            summary_tokens = tokenize(article.get("summary", ""))

            title_documents.append(title_tokens)
            summary_documents.append(summary_tokens)

            combined_tokens = set(title_tokens + summary_tokens)
            doc_freq.update(combined_tokens)

        total_title_length = sum(
            len(tokens) for tokens in title_documents
        )

        total_summary_length = sum(
            len(tokens) for tokens in summary_documents
        )

        _cached_articles = articles
        _cached_title_tokens = title_documents
        _cached_summary_tokens = summary_documents
        _cached_doc_freq = doc_freq

        count = len(articles)

        _cached_avg_title_length = (
            total_title_length / count if count else 0
        )

        _cached_avg_summary_length = (
            total_summary_length / count if count else 0
        )

        _cached_signature = signature

    return (
        _cached_articles,
        _cached_title_tokens,
        _cached_summary_tokens,
        _cached_doc_freq,
        _cached_avg_title_length,
        _cached_avg_summary_length,
    )


def bm25_score(
    query_counts,
    document_tokens,
    doc_freq,
    total_docs,
    average_length,
    k1=1.5,
    b=0.75,
):
    if not document_tokens:
        return 0.0

    term_counts = Counter(document_tokens)
    doc_length = len(document_tokens)
    score = 0.0

    for term, query_count in query_counts.items():
        frequency = term_counts.get(term, 0)

        if frequency == 0:
            continue

        document_frequency = doc_freq.get(term, 0)

        idf = math.log(
            1 + (
                total_docs - document_frequency + 0.5
            ) / (document_frequency + 0.5)
        )

        length_norm = (
            1 - b + b * doc_length / average_length
            if average_length else 1
        )

        denominator = frequency + k1 * length_norm

        term_score = (
            idf * frequency * (k1 + 1) / denominator
        )

        score += term_score * query_count

    return score


def retrieve_news(query: str, top_k: int = 3) -> list[dict]:
    query = query.strip()

    if not query or top_k < 1:
        return []

    (
        articles,
        title_documents,
        summary_documents,
        doc_freq,
        avg_title_length,
        avg_summary_length,
    ) = get_article_data()

    if not articles:
        return []

    query_tokens = tokenize(query)

    if not query_tokens:
        return []

    query_counts = Counter(query_tokens)
    total_docs = len(articles)

    results = []

    for index, article in enumerate(articles):
        title_tokens = title_documents[index]
        summary_tokens = summary_documents[index]

        title_score = bm25_score(
            query_counts,
            title_tokens,
            doc_freq,
            total_docs,
            avg_title_length,
        )

        summary_score = bm25_score(
            query_counts,
            summary_tokens,
            doc_freq,
            total_docs,
            avg_summary_length,
        )

        # Give article titles more importance than summaries.
        score = (title_score * 2.0) + summary_score

        if score <= 0:
            continue

        similarity = score / (score + 5)

        results.append({
            "title": article.get("title", ""),
            "source": article.get("source", ""),
            "link": article.get("link", ""),
            "summary": article.get("summary", ""),
            "similarity": round(similarity, 4),
            "_score": score,
        })

    results.sort(
        key=lambda item: item["_score"],
        reverse=True
    )

    for result in results:
        result.pop("_score")

    return results[:top_k]


if __name__ == "__main__":
    question = input("What news topic do you want to explore? ")

    results = retrieve_news(question, top_k=10)

    for index, article in enumerate(results, start=1):
        print(f"\n{index}. {article['title']}")
        print(f"   Source: {article['source']}")
        print(f"   Similarity: {article['similarity']}")
        print(f"   Summary: {article['summary']}")
        print(f"   Link: {article['link']}")
