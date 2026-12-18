export interface PostCreditEntry {
  id: string;
  titleId: string;
  titleName: string;
  phase: number | string;
  timing: 'mid-credit' | 'post-credit';
  spoilerTier: 'moderate' | 'major';
  teaser: string;
  outcome: string;
}

export const POST_CREDITS_VAULT: PostCreditEntry[] = [
  {
    id: 'pc-im1',
    titleId: 'iron-man',
    titleName: 'Iron Man (2008)',
    phase: 1,
    timing: 'post-credit',
    spoilerTier: 'moderate',
    teaser: 'An unexpected visitor awaits Tony Stark inside his Malibu living room.',
    outcome: 'Nick Fury introduces himself as Director of S.H.I.E.L.D. and invites Stark to hear about the Avengers Initiative.',
  },
  {
    id: 'pc-avengers-1',
    titleId: 'the-avengers',
    titleName: 'The Avengers (2012)',
    phase: 1,
    timing: 'mid-credit',
    spoilerTier: 'moderate',
    teaser: 'The Other reports Earth’s defiance to a shadowy cosmic mastermind.',
    outcome: 'Thanos turns toward the camera and smiles at the prospect of courting death.',
  },
  {
    id: 'pc-ws',
    titleId: 'captain-america-the-winter-soldier',
    titleName: 'Captain America: The Winter Soldier (2014)',
    phase: 2,
    timing: 'mid-credit',
    spoilerTier: 'major',
    teaser: 'Inside a Sokovian Hydra vault, Baron Strucker inspects Loki’s Scepter.',
    outcome: 'Wanda and Pietro Maximoff are revealed as enhanced survivors experimenting inside glass cells.',
  },
  {
    id: 'pc-aou',
    titleId: 'avengers-age-of-ultron',
    titleName: 'Avengers: Age of Ultron (2015)',
    phase: 2,
    timing: 'mid-credit',
    spoilerTier: 'moderate',
    teaser: 'A cosmic vault opens aboard an orbiting starship.',
    outcome: 'Thanos dons an empty golden Gauntlet and vows to collect the Infinity Stones himself.',
  },
  {
    id: 'pc-iw',
    titleId: 'avengers-infinity-war',
    titleName: 'Avengers: Infinity War (2018)',
    phase: 3,
    timing: 'post-credit',
    spoilerTier: 'major',
    teaser: 'Nick Fury and Maria Hill witness chaos erupting on Atlanta streets.',
    outcome: 'As both agents turn to dust, Fury activates a modified pager displaying Captain Marvel’s insignia.',
  },
  {
    id: 'pc-wv',
    titleId: 'wandavision',
    titleName: 'WandaVision (2021)',
    phase: 4,
    timing: 'post-credit',
    spoilerTier: 'major',
    teaser: 'At a remote mountain cabin, Wanda brews tea on the porch.',
    outcome: 'Inside the cabin, her Scarlet Witch astral form studies the Darkhold and hears her sons calling for help.',
  },
  {
    id: 'pc-shang-chi',
    titleId: 'shang-chi-and-the-legend-of-the-ten-rings',
    titleName: 'Shang-Chi and the Legend of the Ten Rings (2021)',
    phase: 4,
    timing: 'mid-credit',
    spoilerTier: 'moderate',
    teaser: 'Wong brings Shang-Chi and Katy into Kamar-Taj to inspect the Ten Rings.',
    outcome: 'Bruce Banner and Carol Danvers examine the rings holographically and discover they are transmitting a beacon.',
  },
  {
    id: 'pc-nwh',
    titleId: 'spider-man-no-way-home',
    titleName: 'Spider-Man: No Way Home (2021)',
    phase: 4,
    timing: 'mid-credit',
    spoilerTier: 'major',
    teaser: 'At a beachfront bar in Mexico, Eddie Brock chats with a bartender about Earth-616 heroes.',
    outcome: 'Strange’s spell pulls Eddie back to Earth-688, leaving behind a small black symbiote droplet on the counter.',
  },
  {
    id: 'pc-marvels',
    titleId: 'the-marvels',
    titleName: 'The Marvels (2023)',
    phase: 5,
    timing: 'mid-credit',
    spoilerTier: 'major',
    teaser: 'Monica Rambeau regains consciousness in an unfamiliar infirmary beside Maria Rambeau.',
    outcome: 'Kelsey Grammer’s Beast enters an X-Men medical bay, confirming Monica crossed into a mutant universe.',
  },
  {
    id: 'pc-thunderbolts',
    titleId: 'thunderbolts',
    titleName: 'Thunderbolts* (2025)',
    phase: 5,
    timing: 'post-credit',
    spoilerTier: 'major',
    teaser: 'Inside Watchtower, the New Avengers debate Sam Wilson’s trademark dispute.',
    outcome: 'Long-range orbital sensors detect an interdimensional spacecraft bearing the Fantastic Four emblem entering Earth-616.',
  },
  {
    id: 'pc-ff',
    titleId: 'the-fantastic-four-first-steps',
    titleName: 'The Fantastic Four: First Steps (2025)',
    phase: 6,
    timing: 'mid-credit',
    spoilerTier: 'major',
    teaser: 'Four years after defeating Galactus, Sue Storm reads to young Franklin Richards in the Baxter Building.',
    outcome: 'A cloaked figure holding a metallic mask kneels beside Franklin—Doctor Doom has arrived.',
  },
];
