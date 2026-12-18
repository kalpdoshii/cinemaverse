import { fetchJsonWithRetry } from './cache';

interface WikidataSparqlResponse {
  results: {
    bindings: Array<Record<string, { value: string }>>;
  };
}

export interface WikidataFilmFact {
  title: string;
  wikidataId: string;
  publicationDate?: string;
}

export async function fetchWikidataMcuFacts(refresh = false): Promise<WikidataFilmFact[]> {
  const query = `
    SELECT ?item ?itemLabel ?pubDate WHERE {
      ?item wdt:P179 wd:Q642878 .
      OPTIONAL { ?item wdt:P577 ?pubDate . }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
    }
    LIMIT 150
  `;
  try {
    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`;
    const json = await fetchJsonWithRetry<WikidataSparqlResponse>(url, {
      cacheKey: 'wikidata-mcu-p179-q642878',
      refresh,
    });

    const seen = new Map<string, WikidataFilmFact>();
    for (const row of json.results.bindings) {
      const uri = row.item?.value ?? '';
      const qid = uri.split('/').pop() ?? '';
      const label = row.itemLabel?.value ?? '';
      const pubDate = row.pubDate?.value?.slice(0, 10);
      if (!qid || !label || label.startsWith('Q')) continue;
      if (!seen.has(qid)) {
        seen.set(qid, { title: label, wikidataId: qid, publicationDate: pubDate });
      }
    }
    return Array.from(seen.values());
  } catch {
    return [];
  }
}
