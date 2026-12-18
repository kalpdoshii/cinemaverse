import React from 'react';

export function SilhouetteVisual({ motif }: { motif?: string }) {
  return (
    <div className="w-full max-w-[240px] mx-auto aspect-square rounded-2xl cv-glass border border-[#D4AF37]/30 flex items-center justify-center p-6">
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full text-[#F3F4FF]"
        role="img"
        aria-label={`Abstract silhouette motif: ${motif ?? 'artifact'}`}
      >
        {motif === 'shield-star' && (
          <g fill="none" stroke="currentColor" strokeWidth="3">
            <circle cx="60" cy="60" r="44" />
            <circle cx="60" cy="60" r="28" stroke="#D4AF37" />
            <polygon points="60,36 66,53 84,53 69,63 75,80 60,70 45,80 51,63 36,53 54,53" fill="currentColor" />
          </g>
        )}
        {motif === 'bat-cowl' && (
          <path
            d="M32 88 L32 45 L40 20 L48 40 L72 40 L80 20 L88 45 L88 88 Q60 74 32 88 Z"
            fill="currentColor"
          />
        )}
        {motif === 'hooded-bow' && (
          <g fill="none" stroke="currentColor" strokeWidth="3.5">
            <path d="M35 20 Q85 60 35 100" stroke="#10B981" />
            <line x1="35" y1="20" x2="35" y2="100" />
            <line x1="25" y1="60" x2="90" y2="60" stroke="#D4AF37" />
            <polygon points="90,60 80,54 80,66" fill="#D4AF37" stroke="none" />
          </g>
        )}
        {motif === 'deathly-hallows' && (
          <g fill="none" stroke="currentColor" strokeWidth="3.5">
            <polygon points="60,18 100,96 20,96" />
            <circle cx="60" cy="70" r="24" stroke="#D4AF37" />
            <line x1="60" y1="18" x2="60" y2="96" />
          </g>
        )}
        {motif === 'd20-die' && (
          <g fill="none" stroke="currentColor" strokeWidth="3">
            <polygon points="60,14 98,38 98,82 60,106 22,82 22,38" />
            <polygon points="60,14 98,38 22,38" stroke="#EF4444" />
            <polygon points="60,106 98,82 22,82" stroke="#EF4444" />
            <line x1="22" y1="38" x2="60" y2="106" />
            <line x1="98" y1="38" x2="60" y2="106" />
          </g>
        )}
        {motif === 'x-wing' && (
          <g fill="none" stroke="currentColor" strokeWidth="3.5">
            <line x1="22" y1="26" x2="98" y2="94" />
            <line x1="98" y1="26" x2="22" y2="94" />
            <rect x="52" y="42" width="16" height="36" rx="4" fill="currentColor" />
            <circle cx="60" cy="60" r="6" fill="#38BDF8" stroke="none" />
          </g>
        )}
        {motif === 'wolf-sword' && (
          <g fill="none" stroke="currentColor" strokeWidth="3.5">
            <line x1="60" y1="14" x2="60" y2="90" />
            <line x1="40" y1="78" x2="80" y2="78" stroke="#D4AF37" />
            <circle cx="60" cy="98" r="8" fill="currentColor" />
          </g>
        )}
        {motif === 'one-ring' && (
          <g fill="none">
            <circle cx="60" cy="60" r="34" stroke="#D4AF37" strokeWidth="10" />
            <circle cx="60" cy="60" r="34" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 4" />
          </g>
        )}
        {(!motif || motif === 'magnifying-lens') && (
          <g fill="none" stroke="currentColor" strokeWidth="3.5">
            <circle cx="52" cy="50" r="28" stroke="#A78BFA" />
            <line x1="72" y1="70" x2="98" y2="96" stroke="#D4AF37" strokeWidth="6" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
}
