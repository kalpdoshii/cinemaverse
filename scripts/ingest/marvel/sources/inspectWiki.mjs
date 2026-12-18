import fs from 'node:fs';

const a = fs.readFileSync('.cache/marvel-ingest/Characters_of_the_Marvel_Cinematic_Universe__A_L.wikitext.txt', 'utf-8');
const m = fs.readFileSync('.cache/marvel-ingest/Characters_of_the_Marvel_Cinematic_Universe__M_Z.wikitext.txt', 'utf-8');
const c = fs.readFileSync('.cache/marvel-ingest/Characters_of_the_Marvel_Cinematic_Universe.wikitext.txt', 'utf-8');

const h3A = [...a.matchAll(/^===\s*([^=]+?)\s*===/gm)].map((x) => x[1].trim());
const h3M = [...m.matchAll(/^===\s*([^=]+?)\s*===/gm)].map((x) => x[1].trim());
const h3C = [...c.matchAll(/^===\s*([^=]+?)\s*===/gm)].map((x) => x[1].trim());
const bulletsA = [...a.matchAll(/^\*\s*'''([^']+)'''/gm)].map((x) => x[1].trim());
const bulletsM = [...m.matchAll(/^\*\s*'''([^']+)'''/gm)].map((x) => x[1].trim());

console.log('Main h3:', h3C.length, 'A-L h3:', h3A.length, 'M-Z h3:', h3M.length);
console.log('A-L bold bullets:', bulletsA.length, 'M-Z bold bullets:', bulletsM.length);
console.log('Sample A-L h3:', h3A.slice(0, 12));
console.log('Sample M-Z h3:', h3M.slice(0, 12));

const films = fs.readFileSync('.cache/marvel-ingest/List_of_Marvel_Cinematic_Universe_films.wikitext.txt', 'utf-8');
const filmRows = [...films.matchAll(/! scope="row"[^\n]*\|\s*([^\n]+)/g)].map((x) => x[1].trim());
console.log('Film rows:', filmRows.length, filmRows.slice(0, 8));
