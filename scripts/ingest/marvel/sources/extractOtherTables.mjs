import fs from 'node:fs';
import path from 'node:path';

const dir = '.cache/marvel-ingest';
const charMain = fs.readFileSync(path.join(dir, 'Characters_of_the_Marvel_Cinematic_Universe.wikitext.txt'), 'utf8');
const mains = [...charMain.matchAll(/\{\{Main\|([^}]+)\}\}/g)].map((m) => m[1]);
console.log('Main char pages:', mains.length, mains);

const msTv = fs.readFileSync(path.join(dir, 'List_of_Marvel_Cinematic_Universe_television_series__Marvel_Studios_.wikitext.txt'), 'utf8');
const specialsMatch = msTv.match(/===\s*Special Presentations\s*===([\s\S]*?)==/);
console.log('Specials section len:', specialsMatch ? specialsMatch[1].length : 0);

const mtv = fs.readFileSync(path.join(dir, 'List_of_Marvel_Cinematic_Universe_television_series__Marvel_Television_.wikitext.txt'), 'utf8');
const mtvTitles = [...mtv.matchAll(/''\[\[(?:[^|\]]*\|)?([^\]]+)\]\]''/g)].map((m) => m[1]);
console.log('Marvel TV unique:', [...new Set(mtvTitles)].slice(0, 25));

const oneshots = fs.readFileSync(path.join(dir, 'Marvel_One_Shots.wikitext.txt'), 'utf8');
const osTitles = [...oneshots.matchAll(/===\s*''([^']+)''/g)].map((m) => m[1]);
console.log('One-Shots:', osTitles);

const sony = fs.readFileSync(path.join(dir, 'Sony_s_Spider_Man_Universe.wikitext.txt'), 'utf8');
const sonyTitles = [...sony.matchAll(/\|\s*title\d+\s*=\s*(.+)/g)].map((m) => m[1].replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1').replace(/''+/g, '').trim());
console.log('Sony titles:', sonyTitles);

const xmen = fs.readFileSync(path.join(dir, 'X_Men__film_series_.wikitext.txt'), 'utf8');
const xmenTitles = [...xmen.matchAll(/\|\s*title\d+\s*=\s*(.+)/g)].map((m) => m[1].replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1').replace(/''+/g, '').trim());
console.log('X-Men titles:', xmenTitles);
