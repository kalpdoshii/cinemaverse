import fs from 'node:fs';
import path from 'node:path';

const dir = '.cache/marvel-ingest';

function extractFilmOverview(wt) {
  const results = [];
  const blockMatch = wt.match(/\{\{Film overview([\s\S]*?)\n\}\}/);
  const block = blockMatch ? blockMatch[1] : wt;
  for (let i = 1; i <= 25; i++) {
    const tRe = new RegExp(`\\|\\s*title${i}\\s*=\\s*(.+)`);
    const dRe = new RegExp(`\\|\\s*date${i}\\s*=\\s*(.+)`);
    const tM = block.match(tRe);
    if (!tM) continue;
    const dM = block.match(dRe);
    const clean = (s) =>
      s
        .replace(/<ref[\s\S]*?<\/ref>/g, '')
        .replace(/<ref[^>]*\/>/g, '')
        .replace(/\{\{#invoke:cite[\s\S]*?\}\}/g, '')
        .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
        .replace(/''+/g, '')
        .trim();
    const dateMatch = dM ? dM[1].match(/\{\{Start date\|(\d{4})\|(\d{1,2})\|(\d{1,2})/i) : null;
    const isoDate = dateMatch
      ? `${dateMatch[1]}-${dateMatch[2].padStart(2, '0')}-${dateMatch[3].padStart(2, '0')}`
      : dM
        ? clean(dM[1])
        : 'TBA';
    results.push({ title: clean(tM[1]), date: isoDate });
  }
  return results;
}

for (const p of ['One', 'Two', 'Three', 'Four', 'Five', 'Six']) {
  const wt = fs.readFileSync(path.join(dir, `Marvel_Cinematic_Universe__Phase_${p}.wikitext.txt`), 'utf8');
  console.log(`=== Phase ${p} ===`, extractFilmOverview(wt));
}

const msTv = fs.readFileSync(path.join(dir, 'List_of_Marvel_Cinematic_Universe_television_series__Marvel_Studios_.wikitext.txt'), 'utf8');
const tvTitles = [...msTv.matchAll(/''\[\[(?:[^|\]]*\|)?([^\]]+)\]\]''/g)].map((m) => m[1]);
console.log('MS TV sample links:', [...new Set(tvTitles)].slice(0, 30));
