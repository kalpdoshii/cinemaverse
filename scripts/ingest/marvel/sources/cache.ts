import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const CACHE_DIR = path.resolve(process.cwd(), '.cache', 'marvel-ingest');

export function getCacheFile(key: string): string {
  const hash = crypto.createHash('sha1').update(key).digest('hex').slice(0, 16);
  const safe = key.replace(/[^a-z0-9_-]/gi, '_').slice(0, 48);
  return path.join(CACHE_DIR, `${safe}-${hash}.json`);
}

export function readDiskCache<T>(key: string, maxAgeMs = 1000 * 60 * 60 * 24 * 7): T | null {
  try {
    const file = getCacheFile(key);
    if (!fs.existsSync(file)) return null;
    const stat = fs.statSync(file);
    if (Date.now() - stat.mtimeMs > maxAgeMs) return null;
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
  } catch {
    return null;
  }
}

export function writeDiskCache<T>(key: string, data: T): void {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(getCacheFile(key), JSON.stringify(data, null, 2), 'utf-8');
}

export async function fetchJsonWithRetry<T>(
  url: string,
  options: {
    cacheKey?: string;
    refresh?: boolean;
    headers?: Record<string, string>;
    retries?: number;
  } = {}
): Promise<T> {
  const { cacheKey, refresh = false, headers = {}, retries = 3 } = options;

  if (cacheKey && !refresh) {
    const cached = readDiskCache<T>(cacheKey);
    if (cached !== null) return cached;
  }

  let delay = 400;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: {
        'User-Agent': 'CinemaverseObservatory/2.0 (https://github.com/kalpdoshii/cinemaverse)',
        Accept: 'application/json',
        ...headers,
      },
    });
    if (res.ok) {
      const json = (await res.json()) as T;
      if (cacheKey) writeDiskCache(cacheKey, json);
      return json;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
      continue;
    }
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  throw new Error(`Exhausted retries for ${url}`);
}
