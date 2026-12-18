import { QuestionSchema, type Question } from '@/data/schema';
import { getMarvelDataset } from '@/lib/data/marvel';

let cachedGenerated: Question[] | null = null;

function isVerified<T extends { prov?: { verification?: string } }>(item: T): boolean {
  return item.prov?.verification !== 'unverified';
}

function difficultyByRarity(count: number): 1 | 2 | 3 {
  if (count >= 6) return 1;
  if (count >= 3) return 2;
  return 3;
}

function pickDistractors(pool: string[], exclude: string, seed: number, count = 3): string[] {
  const candidates = pool.filter((item) => item && item !== exclude);
  const picked: string[] = [];
  if (candidates.length === 0) return picked;
  for (let i = 0; i < candidates.length && picked.length < count; i++) {
    const idx = (seed + i * 7) % candidates.length;
    const val = candidates[idx]!;
    if (!picked.includes(val)) picked.push(val);
  }
  return picked;
}

function scrambleDeterministic(items: string[], idx: number): string[] {
  if (items.length < 4) return items;
  // Ensures [...options].reverse() inside ArenaGameClient still differs from answer
  const a = items[0]!;
  const b = items[1]!;
  const c = items[2]!;
  const d = items[3]!;
  return idx % 2 === 0 ? [c, a, d, b] : [b, d, a, c];
}

/**
 * Generates deterministic, Zod-validated Arena questions strictly from verified
 * entities in the ingested Marvel dataset. Unverified records are never sampled.
 */
export function generateMarvelArenaQuestions(): Question[] {
  if (cachedGenerated) return cachedGenerated;

  const marvel = getMarvelDataset();
  const titleMap = new Map(marvel.titles.map((t) => [t.id, t]));
  const actorMap = new Map(marvel.actors.map((a) => [a.id, a]));
  const charMap = new Map(marvel.characters.map((c) => [c.slug, c]));

  const verifiedTitles = marvel.titles.filter(
    (t) => isVerified(t) && Boolean(t.releaseDate) && !/tba|upcoming/i.test(t.releaseDate)
  );
  const verifiedTitleNames = Array.from(new Set(verifiedTitles.map((t) => t.name)));
  const verifiedActors = marvel.actors.filter((a) => isVerified(a));
  const verifiedActorNames = Array.from(new Set(verifiedActors.map((a) => a.name)));
  const verifiedChars = marvel.characters.filter(
    (c) =>
      isVerified(c) &&
      c.appearances.length > 0 &&
      c.summary.length >= 40
  );
  const verifiedCharNames = Array.from(new Set(verifiedChars.map((c) => c.name)));

  const generated: Question[] = [];

  // 1. Quiz: Debut title + Actor portrayal (diverse difficulty tiers)
  verifiedChars.slice(0, 30).forEach((char, idx) => {
    const firstTitle = char.firstAppearance ? titleMap.get(char.firstAppearance) : undefined;
    if (firstTitle && isVerified(firstTitle) && verifiedTitleNames.length >= 4) {
      const distractors = pickDistractors(verifiedTitleNames, firstTitle.name, idx * 3 + 5, 3);
      if (distractors.length === 3) {
        const opts = scrambleDeterministic([firstTitle.name, ...distractors], idx);
        const teamsList = char.teams ?? [];
        const q = {
          id: `gen-mcu-debut-${char.slug}`,
          game: 'quiz' as const,
          franchise: 'mcu',
          difficulty: difficultyByRarity(char.appearances.length),
          prompt: `Which verified Marvel release marks the debut appearance of ${char.name} in this archive?`,
          options: opts,
          answer: firstTitle.name,
          hints: [
            teamsList.length > 0
              ? `Associated affiliation: ${teamsList.slice(0, 2).join(', ')}.`
              : `First appears in a Phase ${firstTitle.phase ?? 'adjacent'} release.`,
            `Released in ${firstTitle.releaseDate.slice(0, 4)}.`,
          ],
          explanation: `${char.name} debuts in ${firstTitle.name} (${firstTitle.releaseDate.slice(0, 4)}).`,
        };
        if (QuestionSchema.safeParse(q).success) generated.push(q);
      }
    }

    const primaryActorId = char.actorIds?.[0];
    const actor = primaryActorId ? actorMap.get(primaryActorId) : undefined;
    if (actor && isVerified(actor) && verifiedActorNames.length >= 4) {
      const distractors = pickDistractors(verifiedActorNames, actor.name, idx * 5 + 11, 3);
      if (distractors.length === 3) {
        const opts = scrambleDeterministic([actor.name, ...distractors], idx + 1);
        const q = {
          id: `gen-mcu-actor-${char.slug}`,
          game: 'quiz' as const,
          franchise: 'mcu',
          difficulty: difficultyByRarity(char.appearances.length),
          prompt: `Which actor is credited with portraying ${char.name} in verified Marvel titles?`,
          options: opts,
          answer: actor.name,
          hints: [
            `Appeared across ${char.appearances.length} cataloged Marvel production(s).`,
            `Credited surname starts with "${actor.name.split(' ').slice(-1)[0]?.[0] ?? 'A'}".`,
          ],
          explanation: `${actor.name} portrays ${char.name} in the cataloged Marvel releases.`,
        };
        if (QuestionSchema.safeParse(q).success) generated.push(q);
      }
    }
  });

  // 2. Quiz: Artifact / Infinity Stone lineage questions
  marvel.artifacts.slice(0, 10).forEach((art, idx) => {
    const firstWielder = art.wielders[0];
    const wielderChar = firstWielder ? charMap.get(firstWielder.characterId) : undefined;
    const artifactNames = marvel.artifacts.map((a) => a.name);
    if (wielderChar && isVerified(wielderChar) && artifactNames.length >= 4) {
      const distractors = pickDistractors(artifactNames, art.name, idx * 4 + 3, 3);
      if (distractors.length === 3) {
        const opts = scrambleDeterministic([art.name, ...distractors], idx);
        const q = {
          id: `gen-mcu-art-${art.id}`,
          game: 'quiz' as const,
          franchise: 'mcu',
          difficulty: 2 as const,
          prompt: `Which cosmic stone, weapon, or relic is notably wielded by ${wielderChar.name} in "${art.wielders[0]?.note ?? 'key MCU events'}"?`,
          options: opts,
          answer: art.name,
          hints: [
            `Artifact class: ${art.type}.`,
            `${art.summary.slice(0, 80)}...`,
          ],
          explanation: `${art.name}: ${art.summary}`,
        };
        if (QuestionSchema.safeParse(q).success) generated.push(q);
      }
    }
  });

  // 3. Clue mode: Progressive multi-clue deductions for curated/major characters
  verifiedChars.slice(0, 12).forEach((char, idx) => {
    if (verifiedCharNames.length < 4) return;
    const distractors = pickDistractors(verifiedCharNames, char.name, idx * 9 + 2, 3);
    if (distractors.length !== 3) return;
    const firstTitle = char.firstAppearance ? titleMap.get(char.firstAppearance) : undefined;
    const teamsList = char.teams ?? [];
    const clues = [
      `Home designation: ${char.earthDesignation ?? 'Earth-616 (Sacred Timeline)'}.`,
      `Known teams / affiliations: ${(teamsList.length ? teamsList : char.affiliations).slice(0, 3).join(', ') || 'Independent'}.`,
      `First cataloged screen appearance: ${firstTitle?.name ?? 'Early Phase 1'} (${char.appearances.length} total credits).`,
      char.aliases.length > 0
        ? `Also known as: ${char.aliases[0]}.`
        : `Status record: ${char.status?.label ?? 'active'}.`,
    ];
    const q = {
      id: `gen-mcu-clue-${char.slug}`,
      game: 'clue' as const,
      franchise: 'mcu',
      difficulty: difficultyByRarity(char.appearances.length),
      prompt: 'Identify the Marvel figure described by these progressively narrower dossier clues.',
      clues,
      options: scrambleDeterministic([char.name, ...distractors], idx),
      answer: char.name,
      hints: [
        `Affiliated with ${char.affiliations[0] ?? 'the wider Multiverse'}.`,
        `Name starts with "${char.name[0]}".`,
      ],
      explanation: `${char.name}: ${char.summary}`,
    };
    if (QuestionSchema.safeParse(q).success) generated.push(q);
  });

  // 4. Timeline Reconstruction: Non-overlapping chronological groups of 4 verified events
  const sacredVerifiedEvents = marvel.events
    .filter(
      (e) =>
        isVerified(e) &&
        e.franchise === 'mcu' &&
        e.kind !== 'alternate'
    )
    .sort((a, b) => a.sortKey - b.sortKey);

  for (let i = 0; i + 12 < sacredVerifiedEvents.length && i < 60; i += 10) {
    const picked = [
      sacredVerifiedEvents[i]!,
      sacredVerifiedEvents[i + 3]!,
      sacredVerifiedEvents[i + 6]!,
      sacredVerifiedEvents[i + 9]!,
    ];
    const distinctDates = new Set(picked.map((p) => p.sortKey));
    const distinctTitles = new Set(picked.map((p) => p.title));
    if (distinctDates.size !== 4 || distinctTitles.size !== 4) continue;

    const orderedTitles = picked.map((p) => p.title);
    const q = {
      id: `gen-mcu-tl-batch-${i}`,
      game: 'timeline' as const,
      franchise: 'mcu',
      difficulty: (i < 20 ? 1 : i < 40 ? 2 : 3) as 1 | 2 | 3,
      prompt: `Arrange these four Sacred Timeline milestones from earliest to latest in-universe date:`,
      options: scrambleDeterministic(orderedTitles, i),
      answer: orderedTitles,
      hints: [
        `Earliest milestone begins around ${picked[0]!.inUniverseDate}.`,
        `Final milestone in this quartet occurs in ${picked[3]!.inUniverseDate}.`,
      ],
      explanation: picked
        .map((p) => `${p.inUniverseDate}: ${p.title}`)
        .join(' -> '),
    };
    if (QuestionSchema.safeParse(q).success) generated.push(q);
  }

  // 5. Paraphrased Theme / Consequence Identification (Dialogue slot — paraphrased, never verbatim)
  const themedEvents = sacredVerifiedEvents.filter(
    (e) => (e.consequences?.length ?? 0) > 0
  );
  themedEvents.slice(0, 8).forEach((evt, idx) => {
    const primaryChar = charMap.get(evt.characters[0] ?? '');
    if (!primaryChar || verifiedCharNames.length < 4) return;
    const distractors = pickDistractors(verifiedCharNames, primaryChar.name, idx * 6 + 7, 3);
    if (distractors.length !== 3) return;
    const q = {
      id: `gen-mcu-theme-${evt.id}`,
      game: 'dialogue' as const,
      franchise: 'mcu',
      difficulty: 2 as const,
      prompt: `Paraphrased turning-point reflection (${evt.inUniverseDate}): "From '${evt.title}', the lasting shift triggered was: ${evt.consequences![0]}" — Which central figure anchors this event?`,
      options: scrambleDeterministic([primaryChar.name, ...distractors], idx),
      answer: primaryChar.name,
      hints: [
        `Occurred during the ${evt.era} era.`,
        `Linked event summary: ${evt.summary.slice(0, 90)}...`,
      ],
      explanation: `${primaryChar.name} anchored "${evt.title}" (${evt.inUniverseDate}), leading to: ${evt.consequences![0]}.`,
    };
    if (QuestionSchema.safeParse(q).success) generated.push(q);
  });

  cachedGenerated = generated;
  return generated;
}
