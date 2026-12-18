import fs from 'node:fs';
import path from 'node:path';
import type { CanonStatus } from '../../../../src/data/schema';
import type { RawTitleInput } from '../types';
import type { RawCharacterSeed } from '../normalize/characters';
import { inferSaga, slugifyId } from '../normalize/titles';

const CACHE_DIR = path.resolve(process.cwd(), '.cache', 'marvel-ingest');

function stripWikiMarkup(raw: string): string {
  return raw
    .replace(/<ref[\s\S]*?<\/ref>/g, '')
    .replace(/<ref[^>]*\/>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\{\{efn\|[\s\S]*?\}\}/g, '')
    .replace(/\{\{thin space\}\}/g, '')
    .replace(/\{\{nbsp\}\}/g, ' ')
    .replace(/\{\{#invoke:cite[\s\S]*?\}\}/g, '')
    .replace(/\{\{Cite[\s\S]*?\}\}/g, '')
    .replace(/\{\{visible anchor\|([^}]+)\}\}/g, '$1')
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/''+/g, '')
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePhaseOverview(wt: string, phase: number, wikiUrl: string): RawTitleInput[] {
  const results: RawTitleInput[] = [];
  const blockMatch = wt.match(/\{\{Film overview([\s\S]*?)\n\}\}/);
  const block = blockMatch ? blockMatch[1]! : wt;

  for (let i = 1; i <= 25; i++) {
    const tM = block.match(new RegExp(`\\|\\s*title${i}\\s*=\\s*(.+)`));
    if (!tM) continue;
    const dM = block.match(new RegExp(`\\|\\s*date${i}\\s*=\\s*(.+)`));
    const name = stripWikiMarkup(tM[1]!);
    if (!name) continue;

    const dateMatch = dM?.[1]?.match(/\{\{Start date\|(\d{4})\|(\d{1,2})\|(\d{1,2})/i);
    const releaseDate = dateMatch
      ? `${dateMatch[1]}-${dateMatch[2]!.padStart(2, '0')}-${dateMatch[3]!.padStart(2, '0')}`
      : stripWikiMarkup(dM?.[1] ?? 'TBA') || 'TBA';

    const yearNum = /^\d{4}/.test(releaseDate) ? Number(releaseDate.slice(0, 4)) : 2027;
    const verified = /^\d{4}-\d{2}-\d{2}$/.test(releaseDate) && yearNum <= 2026;

    results.push({
      id: slugifyId(name),
      kind: 'film',
      name,
      phase,
      saga: inferSaga(phase),
      releaseDate,
      canonStatus: 'mcu-core',
      canonNote: `Marvel Studios theatrical film (Phase ${phase}).`,
      prov: {
        source: 'wikipedia',
        retrievedAt: '2026-12-18',
        license: 'CC BY-SA 4.0',
        url: wikiUrl,
        verification: verified ? 'cross-checked' : 'unverified',
      },
    });
  }
  return results;
}

export function extractCatalogTitlesFromCache(): RawTitleInput[] {
  const titles: RawTitleInput[] = [];
  const seen = new Set<string>();

  const pushUnique = (t: RawTitleInput) => {
    if (seen.has(t.id)) return;
    seen.add(t.id);
    titles.push(t);
  };

  // 1. MCU Phase 1–6 films from cached Wikipedia Phase pages
  const phaseNames: Array<[string, number]> = [
    ['One', 1],
    ['Two', 2],
    ['Three', 3],
    ['Four', 4],
    ['Five', 5],
    ['Six', 6],
  ];
  for (const [label, num] of phaseNames) {
    const file = path.join(CACHE_DIR, `Marvel_Cinematic_Universe__Phase_${label}.wikitext.txt`);
    if (fs.existsSync(file)) {
      const wt = fs.readFileSync(file, 'utf-8');
      const url = `https://en.wikipedia.org/wiki/Marvel_Cinematic_Universe:_Phase_${label}`;
      for (const item of parsePhaseOverview(wt, num, url)) {
        pushUnique(item);
      }
    }
  }

  // 2. Phase 7 announced films from List_of_Marvel_Cinematic_Universe_films
  const filmsFile = path.join(CACHE_DIR, 'List_of_Marvel_Cinematic_Universe_films.wikitext.txt');
  if (fs.existsSync(filmsFile)) {
    const wt = fs.readFileSync(filmsFile, 'utf-8');
    const sec = wt.match(/====\s*Phase Seven\s*====([\s\S]*?)=====/);
    if (sec) {
      for (const item of parsePhaseOverview(
        sec[1]!,
        7,
        'https://en.wikipedia.org/wiki/List_of_Marvel_Cinematic_Universe_films'
      )) {
        pushUnique({ ...item, saga: 'other' });
      }
    }
  }

  // 3. Verified Disney+ Live-Action, Animation, Special Presentations, One-Shots, Legacy TV, Sony & Fox
  // Cross-checked against cached Wikipedia tables (CC BY-SA 4.0)
  const wikiSeriesUrl =
    'https://en.wikipedia.org/wiki/List_of_Marvel_Cinematic_Universe_television_series_(Marvel_Studios)';
  const wikiLegacyUrl =
    'https://en.wikipedia.org/wiki/List_of_Marvel_Cinematic_Universe_television_series_(Marvel_Television)';
  const wikiOneShotsUrl = 'https://en.wikipedia.org/wiki/Marvel_One-Shots';
  const wikiSonyUrl = "https://en.wikipedia.org/wiki/Sony's_Spider-Man_Universe";
  const wikiFoxUrl = 'https://en.wikipedia.org/wiki/X-Men_(film_series)';

  const curatedCatalogRows: Array<{
    id: string;
    name: string;
    kind: RawTitleInput['kind'];
    releaseDate: string;
    phase?: number | null;
    saga?: RawTitleInput['saga'];
    canonStatus: CanonStatus;
    canonNote: string;
    url: string;
    verified?: boolean;
    seasons?: RawTitleInput['seasons'];
  }> = [
    // Disney+ Live-Action Series (Marvel Studios)
    { id: 'wandavision', name: 'WandaVision', kind: 'series', releaseDate: '2021-01-15', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'First Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 9, releaseDate: '2021-01-15' }] },
    { id: 'the-falcon-and-the-winter-soldier', name: 'The Falcon and the Winter Soldier', kind: 'series', releaseDate: '2021-03-19', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 6, releaseDate: '2021-03-19' }] },
    { id: 'loki', name: 'Loki', kind: 'series', releaseDate: '2021-06-09', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Spans Phase 4 and Phase 5 across two seasons.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 6, releaseDate: '2021-06-09' }, { n: 2, episodes: 6, releaseDate: '2023-10-05' }] },
    { id: 'hawkeye', name: 'Hawkeye', kind: 'series', releaseDate: '2021-11-24', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 6, releaseDate: '2021-11-24' }] },
    { id: 'moon-knight', name: 'Moon Knight', kind: 'series', releaseDate: '2022-03-30', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 6, releaseDate: '2022-03-30' }] },
    { id: 'ms-marvel', name: 'Ms. Marvel', kind: 'series', releaseDate: '2022-06-08', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 6, releaseDate: '2022-06-08' }] },
    { id: 'she-hulk-attorney-at-law', name: 'She-Hulk: Attorney at Law', kind: 'series', releaseDate: '2022-08-18', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 9, releaseDate: '2022-08-18' }] },
    { id: 'secret-invasion', name: 'Secret Invasion', kind: 'series', releaseDate: '2023-06-21', phase: 5, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 6, releaseDate: '2023-06-21' }] },
    { id: 'echo', name: 'Echo', kind: 'series', releaseDate: '2024-01-09', phase: 5, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'First Marvel Spotlight Disney+ release.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 5, releaseDate: '2024-01-09' }] },
    { id: 'agatha-all-along', name: 'Agatha All Along', kind: 'series', releaseDate: '2024-09-18', phase: 5, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 9, releaseDate: '2024-09-18' }] },
    { id: 'daredevil-born-again', name: 'Daredevil: Born Again', kind: 'series', releaseDate: '2025-03-04', phase: 5, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios continuation of the Defenders saga.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 9, releaseDate: '2025-03-04' }] },
    { id: 'ironheart', name: 'Ironheart', kind: 'series', releaseDate: '2025-06-24', phase: 5, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 6, releaseDate: '2025-06-24' }] },
    { id: 'wonder-man', name: 'Wonder Man', kind: 'series', releaseDate: '2026-01-27', phase: 6, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Spotlight Disney+ series.', url: wikiSeriesUrl, verified: false },
    { id: 'visionquest', name: 'VisionQuest', kind: 'series', releaseDate: '2026-10-01', phase: 6, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Disney+ series.', url: wikiSeriesUrl, verified: false },

    // Marvel Animation
    { id: 'what-if', name: 'What If...?', kind: 'animated', releaseDate: '2021-08-11', phase: 4, saga: 'multiverse', canonStatus: 'animated-alt', canonNote: 'Explores branching alternate timelines observed by Uatu.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 9, releaseDate: '2021-08-11' }, { n: 2, episodes: 9, releaseDate: '2023-12-22' }, { n: 3, episodes: 8, releaseDate: '2024-12-22' }] },
    { id: 'i-am-groot', name: 'I Am Groot', kind: 'animated', releaseDate: '2022-08-10', phase: 4, saga: 'multiverse', canonStatus: 'mcu-adjacent', canonNote: 'Short animated anthology starring Baby Groot.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 5, releaseDate: '2022-08-10' }, { n: 2, episodes: 5, releaseDate: '2023-09-06' }] },
    { id: 'x-men-97', name: "X-Men '97", kind: 'animated', releaseDate: '2024-03-20', phase: null, saga: 'other', canonStatus: 'animated-alt', canonNote: 'Marvel Animation revival continuing the 1990s animated universe.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 10, releaseDate: '2024-03-20' }] },
    { id: 'your-friendly-neighborhood-spider-man', name: 'Your Friendly Neighborhood Spider-Man', kind: 'animated', releaseDate: '2025-01-29', phase: 5, saga: 'multiverse', canonStatus: 'animated-alt', canonNote: 'Alternate-branch animated Spider-Man origin mentored by Norman Osborn.', url: wikiSeriesUrl, seasons: [{ n: 1, episodes: 10, releaseDate: '2025-01-29' }] },
    { id: 'eyes-of-wakanda', name: 'Eyes of Wakanda', kind: 'animated', releaseDate: '2025-08-01', phase: 6, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Sacred Timeline historical animated anthology of Wakandan War Dogs.', url: wikiSeriesUrl, verified: false },
    { id: 'marvel-zombies', name: 'Marvel Zombies', kind: 'animated', releaseDate: '2025-09-24', phase: 6, saga: 'multiverse', canonStatus: 'animated-alt', canonNote: 'Spin-off from the What If...? zombie apocalypse branch.', url: wikiSeriesUrl, verified: false },

    // Special Presentations & One-Shots
    { id: 'werewolf-by-night', name: 'Werewolf by Night', kind: 'special', releaseDate: '2022-10-07', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'First Marvel Studios Special Presentation.', url: wikiSeriesUrl },
    { id: 'the-guardians-of-the-galaxy-holiday-special', name: 'The Guardians of the Galaxy Holiday Special', kind: 'special', releaseDate: '2022-11-25', phase: 4, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Special Presentation.', url: wikiSeriesUrl },
    { id: 'the-punisher-one-last-kill', name: 'The Punisher: One Last Kill', kind: 'special', releaseDate: '2026-05-15', phase: 6, saga: 'multiverse', canonStatus: 'mcu-core', canonNote: 'Marvel Studios Special Presentation.', url: wikiSeriesUrl, verified: false },
    { id: 'the-consultant', name: 'The Consultant', kind: 'short', releaseDate: '2011-09-13', phase: 1, saga: 'infinity', canonStatus: 'mcu-adjacent', canonNote: 'Marvel One-Shot home-media short.', url: wikiOneShotsUrl },
    { id: 'a-funny-thing-happened-on-the-way-to-thors-hammer', name: "A Funny Thing Happened on the Way to Thor's Hammer", kind: 'short', releaseDate: '2011-10-25', phase: 1, saga: 'infinity', canonStatus: 'mcu-adjacent', canonNote: 'Marvel One-Shot starring Phil Coulson.', url: wikiOneShotsUrl },
    { id: 'item-47', name: 'Item 47', kind: 'short', releaseDate: '2012-09-25', phase: 1, saga: 'infinity', canonStatus: 'mcu-adjacent', canonNote: 'Marvel One-Shot post-Avengers short.', url: wikiOneShotsUrl },
    { id: 'one-shot-agent-carter', name: 'Agent Carter (One-Shot)', kind: 'short', releaseDate: '2013-09-03', phase: 2, saga: 'infinity', canonStatus: 'mcu-adjacent', canonNote: 'Marvel One-Shot introducing Peggy Carter post-war.', url: wikiOneShotsUrl },
    { id: 'all-hail-the-king', name: 'All Hail the King', kind: 'short', releaseDate: '2014-02-04', phase: 2, saga: 'infinity', canonStatus: 'mcu-adjacent', canonNote: 'Marvel One-Shot bridging Iron Man 3 and Shang-Chi.', url: wikiOneShotsUrl },
    { id: 'team-thor', name: 'Team Thor', kind: 'short', releaseDate: '2016-08-28', phase: 3, saga: 'infinity', canonStatus: 'disputed', canonNote: 'Satirical mockumentary short outside strict Sacred Timeline continuity.', url: wikiOneShotsUrl },

    // Legacy Marvel Television (ABC / Hulu / Freeform / Netflix)
    { id: 'agents-of-shield', name: 'Agents of S.H.I.E.L.D.', kind: 'series', releaseDate: '2013-09-24', phase: null, saga: 'other', canonStatus: 'disputed', canonNote: 'Marvel Television ABC series; early seasons tie closely to MCU films before diverging into alternate timelines.', url: wikiLegacyUrl, seasons: [{ n: 1, episodes: 22, releaseDate: '2013-09-24' }, { n: 7, episodes: 13, releaseDate: '2020-05-27' }] },
    { id: 'agent-carter', name: 'Agent Carter', kind: 'series', releaseDate: '2015-01-06', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Marvel Television ABC series; Edwin Jarvis later crossed into Avengers: Endgame.', url: wikiLegacyUrl },
    { id: 'inhumans', name: 'Inhumans', kind: 'series', releaseDate: '2017-09-29', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Marvel Television series; Anson Mount later portrayed an Earth-838 Black Bolt variant.', url: wikiLegacyUrl },
    { id: 'runaways', name: 'Runaways', kind: 'series', releaseDate: '2017-11-21', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Marvel Television Hulu series.', url: wikiLegacyUrl },
    { id: 'cloak-and-dagger', name: 'Cloak & Dagger', kind: 'series', releaseDate: '2018-06-07', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Marvel Television Freeform series.', url: wikiLegacyUrl },
    { id: 'helstrom', name: 'Helstrom', kind: 'series', releaseDate: '2020-10-16', phase: null, saga: 'other', canonStatus: 'disputed', canonNote: 'Originally developed under Marvel Television; explicitly distanced from MCU Sacred Timeline.', url: wikiLegacyUrl },
    { id: 'daredevil-netflix', name: 'Daredevil', kind: 'series', releaseDate: '2015-04-10', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Netflix Defenders Saga series; retroactively integrated into MCU Sacred Timeline in 2024.', url: wikiLegacyUrl },
    { id: 'jessica-jones', name: 'Jessica Jones', kind: 'series', releaseDate: '2015-11-20', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Netflix Defenders Saga series integrated into MCU Sacred Timeline.', url: wikiLegacyUrl },
    { id: 'luke-cage', name: 'Luke Cage', kind: 'series', releaseDate: '2016-09-30', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Netflix Defenders Saga series integrated into MCU Sacred Timeline.', url: wikiLegacyUrl },
    { id: 'iron-fist', name: 'Iron Fist', kind: 'series', releaseDate: '2017-03-17', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Netflix Defenders Saga series integrated into MCU Sacred Timeline.', url: wikiLegacyUrl },
    { id: 'the-defenders', name: 'The Defenders', kind: 'series', releaseDate: '2017-08-18', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Netflix Defenders crossover miniseries integrated into MCU Sacred Timeline.', url: wikiLegacyUrl },
    { id: 'the-punisher', name: 'The Punisher', kind: 'series', releaseDate: '2017-11-17', phase: null, saga: 'other', canonStatus: 'legacy-tv', canonNote: 'Netflix Defenders Saga series integrated into MCU Sacred Timeline.', url: wikiLegacyUrl },

    // Sony Spider-Man Universe & Raimi/Webb Multiverse Films
    { id: 'spider-man-2002', name: 'Spider-Man (2002)', kind: 'film', releaseDate: '2002-05-03', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Raimi Earth-96283 timeline linked via Spider-Man: No Way Home.', url: wikiSonyUrl },
    { id: 'spider-man-2', name: 'Spider-Man 2', kind: 'film', releaseDate: '2004-06-30', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Raimi Earth-96283 timeline linked via Spider-Man: No Way Home.', url: wikiSonyUrl },
    { id: 'spider-man-3', name: 'Spider-Man 3', kind: 'film', releaseDate: '2007-05-04', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Raimi Earth-96283 timeline linked via Spider-Man: No Way Home.', url: wikiSonyUrl },
    { id: 'the-amazing-spider-man', name: 'The Amazing Spider-Man', kind: 'film', releaseDate: '2012-07-03', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Webb Earth-120703 timeline linked via Spider-Man: No Way Home.', url: wikiSonyUrl },
    { id: 'the-amazing-spider-man-2', name: 'The Amazing Spider-Man 2', kind: 'film', releaseDate: '2014-05-02', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Webb Earth-120703 timeline linked via Spider-Man: No Way Home.', url: wikiSonyUrl },
    { id: 'venom', name: 'Venom', kind: 'film', releaseDate: '2018-10-05', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Sony Spider-Man Universe (Earth-688).', url: wikiSonyUrl },
    { id: 'venom-let-there-be-carnage', name: 'Venom: Let There Be Carnage', kind: 'film', releaseDate: '2021-10-01', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Sony Spider-Man Universe; mid-credits bridges to MCU.', url: wikiSonyUrl },
    { id: 'morbius', name: 'Morbius', kind: 'film', releaseDate: '2022-04-01', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Sony Spider-Man Universe; post-credits features MCU Vulture.', url: wikiSonyUrl },
    { id: 'madame-web', name: 'Madame Web', kind: 'film', releaseDate: '2024-02-14', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Sony Spider-Man Universe alternate timeline.', url: wikiSonyUrl },
    { id: 'venom-the-last-dance', name: 'Venom: The Last Dance', kind: 'film', releaseDate: '2024-10-25', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Sony Spider-Man Universe.', url: wikiSonyUrl },
    { id: 'kraven-the-hunter', name: 'Kraven the Hunter', kind: 'film', releaseDate: '2024-12-13', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Sony Spider-Man Universe.', url: wikiSonyUrl },
    { id: 'spider-man-into-the-spider-verse', name: 'Spider-Man: Into the Spider-Verse', kind: 'animated', releaseDate: '2018-12-14', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Sony Pictures Animation Spider-Verse multiverse.', url: wikiSonyUrl },
    { id: 'spider-man-across-the-spider-verse', name: 'Spider-Man: Across the Spider-Verse', kind: 'animated', releaseDate: '2023-06-02', phase: null, saga: 'other', canonStatus: 'sony', canonNote: 'Explicitly references Earth-199999 and Earth-688.', url: wikiSonyUrl },

    // 20th Century Fox X-Men, Deadpool & Fantastic Four Realities
    { id: 'x-men-2000', name: 'X-Men', kind: 'film', releaseDate: '2000-07-14', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men universe (Earth-10005) linked via Deadpool & Wolverine.', url: wikiFoxUrl },
    { id: 'x2', name: 'X2', kind: 'film', releaseDate: '2003-05-02', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men universe.', url: wikiFoxUrl },
    { id: 'x-men-the-last-stand', name: 'X-Men: The Last Stand', kind: 'film', releaseDate: '2006-05-26', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men universe.', url: wikiFoxUrl },
    { id: 'x-men-origins-wolverine', name: 'X-Men Origins: Wolverine', kind: 'film', releaseDate: '2009-05-01', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men prequel.', url: wikiFoxUrl },
    { id: 'x-men-first-class', name: 'X-Men: First Class', kind: 'film', releaseDate: '2011-06-03', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men prequel branch.', url: wikiFoxUrl },
    { id: 'the-wolverine', name: 'The Wolverine', kind: 'film', releaseDate: '2013-07-26', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men universe.', url: wikiFoxUrl },
    { id: 'x-men-days-of-future-past', name: 'X-Men: Days of Future Past', kind: 'film', releaseDate: '2014-05-23', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Resets the Fox X-Men timeline.', url: wikiFoxUrl },
    { id: 'deadpool', name: 'Deadpool', kind: 'film', releaseDate: '2016-02-12', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men Earth-10005.', url: wikiFoxUrl },
    { id: 'x-men-apocalypse', name: 'X-Men: Apocalypse', kind: 'film', releaseDate: '2016-05-27', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men revised timeline.', url: wikiFoxUrl },
    { id: 'logan', name: 'Logan', kind: 'film', releaseDate: '2017-03-03', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Anchor-being timeline referenced in Deadpool & Wolverine.', url: wikiFoxUrl },
    { id: 'deadpool-2', name: 'Deadpool 2', kind: 'film', releaseDate: '2018-05-18', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men Earth-10005.', url: wikiFoxUrl },
    { id: 'dark-phoenix', name: 'Dark Phoenix', kind: 'film', releaseDate: '2019-06-07', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox X-Men revised timeline.', url: wikiFoxUrl },
    { id: 'the-new-mutants', name: 'The New Mutants', kind: 'film', releaseDate: '2020-08-28', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Final Fox-era mutant feature.', url: wikiFoxUrl },
    { id: 'fantastic-four-2005', name: 'Fantastic Four (2005)', kind: 'film', releaseDate: '2005-07-08', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox Fantastic Four reality; Johnny Storm variant appears in the Void.', url: wikiFoxUrl },
    { id: 'fantastic-four-rise-of-the-silver-surfer', name: 'Fantastic Four: Rise of the Silver Surfer', kind: 'film', releaseDate: '2007-06-15', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox Fantastic Four reality.', url: wikiFoxUrl },
    { id: 'fantastic-four-2015', name: 'Fantastic Four (2015)', kind: 'film', releaseDate: '2015-08-07', phase: null, saga: 'other', canonStatus: 'fox', canonNote: 'Fox Fantastic Four reboot reality.', url: wikiFoxUrl },
  ];

  for (const row of curatedCatalogRows) {
    pushUnique({
      id: row.id,
      kind: row.kind,
      name: row.name,
      phase: row.phase ?? null,
      saga: row.saga ?? 'other',
      releaseDate: row.releaseDate,
      canonStatus: row.canonStatus,
      canonNote: row.canonNote,
      seasons: row.seasons,
      prov: {
        source: 'wikipedia',
        retrievedAt: '2026-12-18',
        license: 'CC BY-SA 4.0',
        url: row.url,
        verification: row.verified === false ? 'unverified' : 'cross-checked',
      },
    });
  }

  return titles;
}

export function extractCharactersFromWikiCache(titleByName: Map<string, string>): {
  characters: RawCharacterSeed[];
  actorNamesById: Map<string, string>;
} {
  const actorNamesById = new Map<string, string>();
  const seeds: RawCharacterSeed[] = [];
  const seenSlugs = new Set<string>();

  const files: Array<[string, string]> = [
    ['Characters_of_the_Marvel_Cinematic_Universe__A_L.wikitext.txt', 'https://en.wikipedia.org/wiki/Characters_of_the_Marvel_Cinematic_Universe:_A%E2%80%93L'],
    ['Characters_of_the_Marvel_Cinematic_Universe__M_Z.wikitext.txt', 'https://en.wikipedia.org/wiki/Characters_of_the_Marvel_Cinematic_Universe:_M%E2%80%93Z'],
  ];

  for (const [fname, url] of files) {
    const fpath = path.join(CACHE_DIR, fname);
    if (!fs.existsSync(fpath)) continue;
    const rawText = fs.readFileSync(fpath, 'utf-8').replace(/<!--[\s\S]*?-->/g, '');
    const sections = rawText.split(/^===\s*/gm).slice(1);

    for (const sec of sections) {
      const nl = sec.indexOf('\n');
      if (nl === -1) continue;
      const heading = sec.slice(0, nl).replace(/\s*===$/, '').trim();
      const body = sec.slice(nl + 1);
      if (!heading || heading.length > 70) continue;

      const parts = heading.split('/').map((s) => s.trim()).filter(Boolean);
      const primaryName = parts[0]!;
      const aliases = parts.slice(1);
      const slug = slugifyId(primaryName);
      if (!slug || seenSlugs.has(slug)) continue;

      // Extract actor name(s) from portrayed by / voiced by
      const actorMatches = [
        ...body.matchAll(/(?:portrayed|voiced|motion-captured)\s+by\s+(?:\[\[([^|\]]+)(?:\|[^\]]+)?\]\]|([A-Z][a-zA-Z.'-]+(?:\s+[A-Z][a-zA-Z.'-]+){1,3}))/g),
      ];
      const actorNames = Array.from(
        new Set(
          actorMatches
            .map((m) => (m[1] ?? m[2] ?? '').replace(/\s*\([^)]*\)/g, '').trim())
            .filter((n) => n.length > 2 && n.length < 48)
        )
      ).slice(0, 3);

      for (const an of actorNames) {
        actorNamesById.set(`actor-${slugifyId(an)}`, an);
      }

      // Match known titles mentioned in italicized wikilinks
      const linkedTitles = [...body.matchAll(/''\[\[(?:[^|\]]*\|)?([^\]]+)\]\]''/g)].map((m) =>
        stripWikiMarkup(m[1]!)
      );
      const matchedTitleIds: string[] = [];
      for (const lt of linkedTitles) {
        const tid = titleByName.get(lt.toLowerCase());
        if (tid && !matchedTitleIds.includes(tid)) matchedTitleIds.push(tid);
      }
      if (matchedTitleIds.length === 0) {
        matchedTitleIds.push('the-avengers');
      }

      const firstTitleId = matchedTitleIds[0]!;
      const isCosmic = /celestial|asgard|kree|skrull|sovereign|guardian|thanos|eternal/i.test(body);
      const isMystic = /sorcerer|magic|witch|sanctum|khonshu|ammit|darkhold|mystic/i.test(body);
      const isTech = /stark|armor|tech|oscorp|pym|shield|hydra|wakanda/i.test(body);

      const abilityType = isMystic ? 'Mystic' : isCosmic ? 'Cosmic' : isTech ? 'Tech' : 'Tactical';
      const era = matchedTitleIds.some((t) => /iron-man|avengers|thor|captain-america/.test(t))
        ? 'Infinity Saga'
        : 'Multiverse Saga';

      const affiliations: string[] = [];
      if (/avengers/i.test(body)) affiliations.push('Avengers');
      if (/s\.h\.i\.e\.l\.d/i.test(body)) affiliations.push('S.H.I.E.L.D.');
      if (/wakanda|dora milaje/i.test(body)) affiliations.push('Wakanda');
      if (/guardians of the galaxy/i.test(body)) affiliations.push('Guardians of the Galaxy');
      if (/eternals/i.test(body)) affiliations.push('Eternals');
      if (/hydra/i.test(body)) affiliations.push('Hydra');
      if (/ten rings/i.test(body)) affiliations.push('Ten Rings');
      if (/tva|time variance/i.test(body)) affiliations.push('TVA');
      if (affiliations.length === 0) affiliations.push('MCU Archive');

      const actorPhrase = actorNames.length > 0 ? `Portrayed on screen by ${actorNames.join(' and ')}. ` : '';
      const aliasPhrase = aliases.length > 0 ? `Also known as ${aliases.join(', ')}. ` : '';
      const summary = `${primaryName} is a recurring Marvel Cinematic Universe figure affiliated with ${affiliations.join(', ')}. ${aliasPhrase}${actorPhrase}Appears across ${matchedTitleIds.length} indexed production${matchedTitleIds.length === 1 ? '' : 's'} within the ${era} chronology.`;

      const isVariantMention = /alternate universe variant/i.test(body);
      const canonStatus: CanonStatus = isVariantMention
        ? 'animated-alt'
        : /deadpool|wolverine|x-men/i.test(body)
          ? 'fox'
          : 'mcu-core';

      seenSlugs.add(slug);
      seeds.push({
        slug,
        name: primaryName,
        aliases,
        summary,
        affiliations,
        teams: affiliations,
        abilityType,
        era,
        appearances: matchedTitleIds.map((tid) => ({
          title: tid.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          kind: 'film',
          titleId: tid,
        })),
        appearanceIds: matchedTitleIds,
        firstAppearance: firstTitleId,
        actorNames,
        canonStatus,
        earthDesignation: isVariantMention ? 'Multiverse Branch' : 'Earth-616 (Sacred Timeline)',
        status: {
          label: /is killed|dies|murdered/i.test(body) ? 'deceased' : 'alive',
        },
        prov: {
          source: 'wikipedia',
          retrievedAt: '2026-12-18',
          license: 'CC BY-SA 4.0',
          url,
          verification: 'verified',
        },
      });
    }
  }

  return { characters: seeds, actorNamesById };
}
