import { fetchJsonWithRetry } from './cache';

interface WikiParseResponse {
  parse?: {
    title: string;
    pageid: number;
    wikitext?: { '*': string };
  };
}

export interface WikiPageData {
  title: string;
  url: string;
  wikitext: string;
  retrievedAt: string;
}

export async function fetchWikipediaWikitext(
  pageTitle: string,
  refresh = false
): Promise<WikiPageData | null> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(
      pageTitle
    )}&prop=wikitext&format=json`;
    const res = await fetchJsonWithRetry<WikiParseResponse>(url, {
      cacheKey: `wiki-wikitext-${pageTitle}`,
      refresh,
    });
    const text = res.parse?.wikitext?.['*'];
    if (!text) return null;
    return {
      title: res.parse?.title ?? pageTitle,
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(pageTitle)}`,
      wikitext: text,
      retrievedAt: new Date().toISOString().slice(0, 10),
    };
  } catch {
    return null;
  }
}
