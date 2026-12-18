import fs from 'node:fs';
import path from 'node:path';
import { fetchWikipediaWikitext } from './wikipedia';

const PAGES = [
  'Marvel_Cinematic_Universe:_Phase_One',
  'Marvel_Cinematic_Universe:_Phase_Two',
  'Marvel_Cinematic_Universe:_Phase_Three',
  'Marvel_Cinematic_Universe:_Phase_Four',
  'Marvel_Cinematic_Universe:_Phase_Five',
  'Marvel_Cinematic_Universe:_Phase_Six',
];

async function main() {
  const outDir = path.resolve(process.cwd(), '.cache', 'marvel-ingest');
  fs.mkdirSync(outDir, { recursive: true });
  for (const page of PAGES) {
    const res = await fetchWikipediaWikitext(page, false);
    if (res) {
      const safe = page.replace(/[^a-z0-9]/gi, '_');
      fs.writeFileSync(path.join(outDir, `${safe}.wikitext.txt`), res.wikitext, 'utf-8');
      console.log(`OK ${page}: ${res.wikitext.length} chars`);
    } else {
      console.log(`MISS ${page}`);
    }
  }
}

void main();
