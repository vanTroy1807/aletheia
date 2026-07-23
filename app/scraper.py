"""
Thin wrapper around trafilatura for article extraction.

Fetches a URL and extracts the article title and body text.
Used by the FastAPI endpoint to scrape news articles before prediction.
"""

from urllib.parse import urlparse

from trafilatura import extract, extract_metadata, fetch_url


def extract_article(url: str) -> tuple[str, str]:
    """
    Download and extract article content from a URL.

    Returns (title, text) where title may be an empty string if
    trafilatura cannot determine one.

    Raises:
        ValueError: if the URL is malformed or no article content
            could be extracted from the page.
        ConnectionError: if the page could not be downloaded.
    """
    parsed = urlparse(url)
    if not parsed.scheme or not parsed.netloc:
        raise ValueError(f"Invalid URL: {url}")

    downloaded = fetch_url(url)
    if downloaded is None:
        raise ConnectionError(f"Failed to download: {url}")

    text = extract(
        downloaded,
        include_comments=False,
        include_tables=False,
    )
    if not text:
        raise ValueError(f"No article content found at: {url}")

    title = ""
    metadata = extract_metadata(downloaded)
    if metadata and metadata.title:
        title = metadata.title

    return title, text
