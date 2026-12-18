export type SpoilerShieldMode = 'none' | 'watched-only' | 'full';

export function isSpoilerRedacted(
  spoilerTier: 'none' | 'moderate' | 'major' | undefined,
  shieldMode: SpoilerShieldMode,
  relatedTitleIds: string[] = [],
  watchedTitleIds: string[] = []
): boolean {
  if (shieldMode === 'none') return false;
  const tier = spoilerTier ?? 'none';
  if (tier === 'none') return false;

  if (shieldMode === 'full') return true;

  // 'watched-only': redact if the user hasn't marked any linked title as watched
  if (relatedTitleIds.length === 0) return tier === 'major';
  return !relatedTitleIds.some((tid) => watchedTitleIds.includes(tid));
}

export function applySpoilerShield(
  text: string,
  spoilerTier: 'none' | 'moderate' | 'major' | undefined,
  shieldMode: SpoilerShieldMode,
  relatedTitleIds: string[] = [],
  watchedTitleIds: string[] = []
): { text: string; redacted: boolean } {
  const redacted = isSpoilerRedacted(spoilerTier, shieldMode, relatedTitleIds, watchedTitleIds);
  if (!redacted) return { text, redacted: false };
  return {
    text: '[REDACTED BY SPOILER SHIELD — Mark linked title as watched or lower Spoiler Shield in Settings to reveal.]',
    redacted: true,
  };
}
