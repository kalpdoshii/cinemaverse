import MiniSearch from 'minisearch';

export interface SearchDoc {
  id: string;
  kind: 'title' | 'character' | 'actor' | 'event' | 'artifact' | 'place';
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
}

let index: MiniSearch<SearchDoc> | null = null;
let docsCache: SearchDoc[] = [];

async function ensureIndex() {
  if (index) return;
  const res = await fetch('/data/marvel/search-docs.json');
  docsCache = (await res.json()) as SearchDoc[];
  index = new MiniSearch<SearchDoc>({
    fields: ['title', 'subtitle', 'keywords'],
    storeFields: ['id', 'kind', 'title', 'subtitle', 'href'],
  });
  index.addAll(docsCache);
}

self.onmessage = async (event: MessageEvent<{ requestId: number; query: string; kind?: string }>) => {
  const { requestId, query, kind } = event.data;
  try {
    await ensureIndex();
    const q = query.trim();
    if (!q) {
      const defaults = (kind && kind !== 'all'
        ? docsCache.filter((d) => d.kind === kind)
        : docsCache
      ).slice(0, 12);
      self.postMessage({ requestId, results: defaults });
      return;
    }

    const raw = index!.search(q, {
      prefix: true,
      fuzzy: 0.25,
      boost: { title: 3, subtitle: 1.4 },
    });

    const filtered = raw
      .filter((r) => !kind || kind === 'all' || r.kind === kind)
      .slice(0, 18)
      .map((r) => ({
        id: String(r.id),
        kind: r.kind as SearchDoc['kind'],
        title: String(r.title),
        subtitle: String(r.subtitle),
        href: String(r.href),
      }));

    self.postMessage({ requestId, results: filtered });
  } catch (err) {
    self.postMessage({
      requestId,
      results: [],
      error: err instanceof Error ? err.message : 'Search worker error',
    });
  }
};
