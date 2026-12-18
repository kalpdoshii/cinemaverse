'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, Clock, HelpCircle, Trophy, RotateCcw } from 'lucide-react';
import type { Franchise, Question } from '@/data/schema';
import { calculateArenaScore } from '@/lib/arena/scoring';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { useAnnouncer } from '@/lib/a11y/AnnouncerProvider';
import { getStorageAdapter, type LeaderboardEntry } from '@/lib/storage';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { SilhouetteVisual } from './SilhouetteVisual';

const GAME_LABELS: Record<Question['game'], string> = {
  clue: 'Guess the Subject (Clues)',
  silhouette: 'Character & Relic Silhouettes',
  dialogue: 'Paraphrased Dialogue Trial',
  timeline: 'Timeline Reconstruction',
  quiz: 'Franchise Lore Quiz',
};

export function ArenaGameClient({
  game,
  questions,
  franchises,
  initialUniverse = 'all',
}: {
  game: Question['game'];
  questions: Question[];
  franchises: Franchise[];
  initialUniverse?: string;
}) {
  const timersDisabled = useCinemaverseStore((s) => s.timersDisabled);
  const setTimersDisabled = useCinemaverseStore((s) => s.setTimersDisabled);
  const recordArenaRun = useCinemaverseStore((s) => s.recordArenaRun);
  const unlockAchievement = useCinemaverseStore((s) => s.unlockAchievement);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const { announce } = useAnnouncer();

  const [universe, setUniverse] = useState(initialUniverse);
  const [difficulty, setDifficulty] = useState<0 | 1 | 2 | 3>(0); // 0 = All
  const [roundOffset, setRoundOffset] = useState(0);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [cluesShown, setCluesShown] = useState(1);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const fullFilteredPool = useMemo(() => {
    const byGame = questions.filter((q) => q.game === game);
    const filtered = byGame.filter((q) => {
      if (universe !== 'all' && q.franchise !== universe) return false;
      if (difficulty !== 0 && q.difficulty !== difficulty) return false;
      return true;
    });
    return filtered.length > 0 ? filtered : byGame;
  }, [difficulty, game, questions, universe]);

  const pool = useMemo(() => {
    if (fullFilteredPool.length <= 9) return fullFilteredPool;
    const start = roundOffset % fullFilteredPool.length;
    const slice = fullFilteredPool.slice(start, start + 8);
    if (slice.length < 8) {
      return [...slice, ...fullFilteredPool.slice(0, 8 - slice.length)];
    }
    return slice;
  }, [fullFilteredPool, roundOffset]);

  const currentQuestion = pool[index];

  const [timelineOrder, setTimelineOrder] = useState<string[]>(() =>
    currentQuestion?.game === 'timeline' && currentQuestion.options
      ? [...currentQuestion.options].reverse()
      : []
  );

  const resetForQuestion = (q: Question | undefined) => {
    setTimelineOrder(
      q?.game === 'timeline' && q.options ? [...q.options].reverse() : []
    );
    setCluesShown(1);
    setHintsUsed(0);
    setElapsedSeconds(0);
    setFeedback(null);
  };

  useEffect(() => {
    if (currentQuestion) {
      announce(`Question ${index + 1} of ${pool.length}: ${currentQuestion.prompt}`);
    }
  }, [currentQuestion, index, pool.length, announce]);

  useEffect(() => {
    if (timersDisabled || finished || feedback) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [feedback, finished, timersDisabled]);

  useEffect(() => {
    void getStorageAdapter().getLeaderboard(5).then(setLeaderboard);
  }, [finished]);

  const submitAnswer = (answer: string | string[]) => {
    if (!currentQuestion || feedback) return;

    const isCorrect = Array.isArray(currentQuestion.answer)
      ? Array.isArray(answer) &&
        answer.length === currentQuestion.answer.length &&
        answer.every((v, i) => v === currentQuestion.answer[i])
      : answer === currentQuestion.answer;

    const result = calculateArenaScore({
      correct: isCorrect,
      difficulty: currentQuestion.difficulty,
      streakBefore: streak,
      elapsedSeconds,
      hintsUsed,
      timersDisabled,
    });

    const updatedScore = score + result.pointsEarned;
    const updatedBestStreak = Math.max(bestStreak, result.newStreak);
    setScore(updatedScore);
    setStreak(result.newStreak);
    setBestStreak(updatedBestStreak);
    if (isCorrect) setCorrectCount((c) => c + 1);

    if (result.newStreak >= 3) {
      unlockSecret('secret-arena-streak-3');
    }

    const msg = isCorrect
      ? `Correct! +${result.pointsEarned} pts. ${currentQuestion.explanation}`
      : `Not quite. ${currentQuestion.explanation}`;
    setFeedback({ correct: isCorrect, message: msg });
    announce(msg, 'assertive');
  };

  const advance = async () => {
    if (index + 1 < pool.length) {
      const nextIdx = index + 1;
      setIndex(nextIdx);
      resetForQuestion(pool[nextIdx]);
    } else {
      setFinished(true);
      recordArenaRun({
        id: `run-${Date.now()}`,
        game,
        franchise: universe,
        difficulty: (difficulty || 2) as 1 | 2 | 3,
        score,
        streak: bestStreak,
        accuracy: pool.length > 0 ? correctCount / pool.length : 0,
        playedAt: new Date().toISOString(),
      });
      unlockAchievement('ach-arena-challenger');
      if (score >= 400) unlockAchievement('ach-arena-ace');
      if (universe === 'mcu' && correctCount >= 4) {
        unlockSecret('secret-marvel-arena-trial');
      }
      await getStorageAdapter().submitScore({
        alias: 'Observatory Challenger',
        score,
        game,
      });
      const updatedBoard = await getStorageAdapter().getLeaderboard(5);
      setLeaderboard(updatedBoard);
    }
  };

  const restart = (nextSet = false) => {
    const nextOffset = nextSet && fullFilteredPool.length > 9 ? (roundOffset + 8) % fullFilteredPool.length : roundOffset;
    if (nextSet) setRoundOffset(nextOffset);
    setIndex(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setFinished(false);
    resetForQuestion(fullFilteredPool[nextOffset] ?? pool[0]);
  };

  const moveTimelineItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= timelineOrder.length) return;
    const copy = [...timelineOrder];
    const tmp = copy[idx]!;
    copy[idx] = copy[target]!;
    copy[target] = tmp;
    setTimelineOrder(copy);
  };

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-24 pb-16 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Module G · Fan Challenge Arena
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,3rem)] text-[#F3F4FF]">
            {GAME_LABELS[game]}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            aria-pressed={timersDisabled}
            onClick={() => setTimersDisabled(!timersDisabled)}
          >
            <Clock className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>{timersDisabled ? 'Untimed Mode' : `Timer: ${elapsedSeconds}s`}</span>
          </Button>
          <Link
            href="/arena"
            className="min-h-[38px] px-4 inline-flex items-center rounded-full cv-glass border border-white/15 text-xs font-mono text-[#9EA3C7] hover:text-[#F3F4FF]"
          >
            All Modes
          </Link>
        </div>
      </div>

      {/* Mode Filters & Live Scoreboard */}
      <GlassPanel className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter questions by universe"
            value={universe}
            onChange={(e) => {
              const nextU = e.target.value;
              setUniverse(nextU);
              setIndex(0);
              const nextPool = questions.filter((q) => {
                if (q.game !== game) return false;
                if (nextU !== 'all' && q.franchise !== nextU) return false;
                if (difficulty !== 0 && q.difficulty !== difficulty) return false;
                return true;
              });
              resetForQuestion(nextPool[0] ?? questions.find((q) => q.game === game));
            }}
            className="min-h-[40px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-xs text-[#F3F4FF]"
          >
            <option value="all">All Universes</option>
            {franchises.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter questions by difficulty"
            value={difficulty}
            onChange={(e) => {
              const nextD = Number(e.target.value) as 0 | 1 | 2 | 3;
              setDifficulty(nextD);
              setIndex(0);
              const nextPool = questions.filter((q) => {
                if (q.game !== game) return false;
                if (universe !== 'all' && q.franchise !== universe) return false;
                if (nextD !== 0 && q.difficulty !== nextD) return false;
                return true;
              });
              resetForQuestion(nextPool[0] ?? questions.find((q) => q.game === game));
            }}
            className="min-h-[40px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-xs text-[#F3F4FF]"
          >
            <option value={0}>All Difficulties</option>
            <option value={1}>Difficulty 1 (Initiate)</option>
            <option value={2}>Difficulty 2 (Archivist)</option>
            <option value={3}>Difficulty 3 (Watcher)</option>
          </select>
        </div>

        <div className="flex items-center gap-5 font-mono text-xs">
          <span className="text-[#D4AF37]">Score: {score}</span>
          <span className="text-[#2D6BFF]">Streak: {streak}x</span>
          <span className="text-[#9EA3C7]">
            Round: {Math.min(index + 1, pool.length)} / {pool.length}
          </span>
        </div>
      </GlassPanel>

      {/* Main Game Stage */}
      {finished ? (
        <GlassPanel strong goldTop className="p-8 text-center space-y-6">
          <Trophy className="w-12 h-12 text-[#D4AF37] mx-auto" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
              Trial Complete
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#F3F4FF]">
              Final Score: {score}
            </h2>
            <p className="mt-2 text-sm text-[#9EA3C7]">
              Accuracy: {correctCount}/{pool.length} · Best Streak: {bestStreak}
            </p>
          </div>

          <div className="max-w-md mx-auto text-left rounded-2xl bg-white/5 p-4 border border-white/10">
            <p className="font-mono text-xs uppercase text-[#D4AF37] mb-2">
              Observatory Leaderboard
            </p>
            <ul className="space-y-1.5 text-sm">
              {leaderboard.map((entry, idx) => (
                <li key={entry.id} className="flex justify-between">
                  <span className="text-[#F3F4FF]">
                    #{idx + 1} {entry.alias}
                  </span>
                  <span className="font-mono text-[#D4AF37]">{entry.score}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => restart(false)}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Play Again</span>
            </Button>
            {fullFilteredPool.length > 9 && (
              <Button variant="secondary" onClick={() => restart(true)}>
                <span>Next Question Set</span>
              </Button>
            )}
            <Link
              href="/arena"
              className="min-h-[44px] px-5 inline-flex items-center rounded-full cv-glass border border-white/15 text-sm text-[#F3F4FF]"
            >
              Choose Another Mode
            </Link>
          </div>
        </GlassPanel>
      ) : currentQuestion ? (
        <GlassPanel strong goldTop className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-2 text-xs font-mono">
            <span className="text-[#D4AF37] uppercase">
              {currentQuestion.franchise} · Tier {currentQuestion.difficulty}
            </span>
            <button
              type="button"
              onClick={() => setHintsUsed((h) => Math.min(currentQuestion.hints.length, h + 1))}
              disabled={hintsUsed >= currentQuestion.hints.length || Boolean(feedback)}
              className="min-h-[36px] px-3 inline-flex items-center gap-1.5 rounded-full cv-glass border border-white/15 text-xs text-[#9EA3C7] hover:text-[#F3F4FF] disabled:opacity-40 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Use Hint (-25 pts)</span>
            </button>
          </div>

          <h2 className="font-display text-2xl text-[#F3F4FF]">{currentQuestion.prompt}</h2>

          {/* Clues progressive display */}
          {currentQuestion.clues && (
            <div className="space-y-2">
              {currentQuestion.clues.slice(0, cluesShown).map((clue, idx) => (
                <div
                  key={clue}
                  className="rounded-xl bg-white/5 px-4 py-2.5 border border-white/10 text-sm text-[#F3F4FF]"
                >
                  <span className="font-mono text-xs text-[#D4AF37] mr-2">Clue {idx + 1}:</span>
                  {clue}
                </div>
              ))}
              {cluesShown < currentQuestion.clues.length && !feedback && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setCluesShown((c) => c + 1)}
                >
                  Reveal Next Clue
                </Button>
              )}
            </div>
          )}

          {/* Silhouette Motif */}
          {currentQuestion.game === 'silhouette' && (
            <SilhouetteVisual motif={currentQuestion.silhouetteMotif} />
          )}

          {/* Hints Revealed */}
          {hintsUsed > 0 && (
            <div className="rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/40 p-3 text-xs text-[#F3F4FF]">
              Hint: {currentQuestion.hints.slice(0, hintsUsed).join(' ')}
            </div>
          )}

          {/* Timeline Ordering vs Multiple Choice */}
          {currentQuestion.game === 'timeline' ? (
            <div className="space-y-3">
              {timelineOrder.map((item, idx) => (
                <div
                  key={item}
                  draggable={!feedback}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', String(idx))}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const fromIdx = Number(e.dataTransfer.getData('text/plain'));
                    if (Number.isNaN(fromIdx) || fromIdx === idx) return;
                    const copy = [...timelineOrder];
                    const [moved] = copy.splice(fromIdx, 1);
                    if (moved) {
                      copy.splice(idx, 0, moved);
                      setTimelineOrder(copy);
                    }
                  }}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 border border-white/15"
                >
                  <span className="text-sm text-[#F3F4FF]">
                    <span className="font-mono text-xs text-[#D4AF37] mr-2">#{idx + 1}</span>
                    {item}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Move ${item} earlier`}
                      disabled={idx === 0 || Boolean(feedback)}
                      onClick={() => moveTimelineItem(idx, -1)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-white/10 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${item} later`}
                      disabled={idx === timelineOrder.length - 1 || Boolean(feedback)}
                      onClick={() => moveTimelineItem(idx, 1)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-white/10 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
              {!feedback && (
                <Button onClick={() => submitAnswer(timelineOrder)}>Lock Chronology</Button>
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {(currentQuestion.options ?? []).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => submitAnswer(opt)}
                  className={`min-h-[48px] px-4 py-3 rounded-xl text-left text-sm font-medium border transition-colors cursor-pointer ${
                    feedback && opt === currentQuestion.answer
                      ? 'bg-[#10B981]/20 border-[#10B981] text-[#F3F4FF]'
                      : 'bg-white/5 border-white/15 text-[#F3F4FF] hover:border-[#D4AF37]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {feedback && (
            <div className="rounded-2xl bg-white/5 p-4 border border-[#D4AF37]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#F3F4FF]">{feedback.message}</p>
              <Button onClick={advance}>
                {index + 1 < pool.length ? 'Next Challenge' : 'Finish Trial'}
              </Button>
            </div>
          )}
        </GlassPanel>
      ) : null}
    </div>
  );
}
