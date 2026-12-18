import Link from 'next/link';

export function Footer() {
  const usingMock = !process.env.TMDB_API_KEY;

  return (
    <footer className="relative z-20 mt-24 border-t border-white/10 bg-[#030308]/85 backdrop-blur-md">
      <div className="cv-hairline-gold" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="font-display text-lg tracking-wider text-[#F3F4FF]">CINEMAVERSE</p>
            <p className="mt-2 text-sm text-[#9EA3C7]">
              Beyond the Screen — an interactive fan observatory for interconnected worlds,
              characters, timelines, and speculative lore.
            </p>
          </div>

          <nav aria-label="Footer modules" className="grid grid-cols-2 gap-2 text-sm">
            <Link href="/universes" className="text-[#9EA3C7] hover:text-[#F3F4FF] py-1">
              Universes
            </Link>
            <Link href="/characters" className="text-[#9EA3C7] hover:text-[#F3F4FF] py-1">
              Characters
            </Link>
            <Link href="/timeline" className="text-[#9EA3C7] hover:text-[#F3F4FF] py-1">
              Multiverse Timeline
            </Link>
            <Link href="/scenes" className="text-[#9EA3C7] hover:text-[#F3F4FF] py-1">
              Inside the Scene
            </Link>
            <Link href="/what-if" className="text-[#9EA3C7] hover:text-[#F3F4FF] py-1">
              What-If Machine
            </Link>
            <Link href="/arena" className="text-[#9EA3C7] hover:text-[#F3F4FF] py-1">
              Fan Arena
            </Link>
            <Link href="/secrets" className="text-[#9EA3C7] hover:text-[#F3F4FF] py-1">
              Secrets Ledger
            </Link>
          </nav>

          <div className="text-xs text-[#9EA3C7] space-y-2">
            <p className="text-[#F3F4FF]/90 font-medium">Fan Project & Attribution Notice</p>
            <p>
              Unofficial fan project, not affiliated with or endorsed by any studio or rights holder.
              All trademarks, character names, and universe titles belong to their respective owners.
            </p>
            <p>
              {usingMock
                ? 'Media metadata running in local mock-data mode (no external TMDB credentials required).'
                : 'Film and television metadata sourced via TMDB API (not endorsed or certified by TMDB).'}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
