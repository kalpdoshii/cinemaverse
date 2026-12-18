'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Character, Franchise } from '@/data/schema';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

interface NodeSim {
  slug: string;
  name: string;
  franchise: string;
  accent: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface RelationshipGraphCanvasProps {
  characters: Character[];
  franchises: Franchise[];
  selectedSlug: string | null;
  onSelectCharacter: (slug: string) => void;
}

export function RelationshipGraphCanvas({
  characters,
  franchises,
  selectedSlug,
  onSelectCharacter,
}: RelationshipGraphCanvasProps) {
  const { reducedMotion } = useMotionPreferences();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const nodesRef = useRef<NodeSim[]>([]);

  useEffect(() => {
    const accentMap = new Map(franchises.map((f) => [f.slug, f.theme.accent]));
    const count = Math.max(characters.length, 1);

    nodesRef.current = characters.map((c, idx) => {
      const angle = (idx / count) * Math.PI * 2;
      const radius = 140 + (idx % 3) * 48;
      return {
        slug: c.slug,
        name: c.name,
        franchise: c.franchise,
        accent: accentMap.get(c.franchise) ?? '#2D6BFF',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
      };
    });
  }, [characters, franchises]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    // Build edge pairs from explicit relationships & shared franchise proximity
    const edges: Array<[number, number, boolean]> = [];
    const indexBySlug = new Map(characters.map((c, idx) => [c.slug, idx]));

    characters.forEach((c, i) => {
      c.relationships.forEach((r) => {
        const j = indexBySlug.get(r.target);
        if (j !== undefined && i < j) {
          edges.push([i, j, true]);
        }
      });
    });

    // Run deterministic relaxation steps upfront so reduced-motion still displays clean layout
    const stepPhysics = () => {
      const nodes = nodesRef.current;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]!;
        // Gentle pull to origin
        a.vx += -a.x * 0.0025;
        a.vy += -a.y * 0.0025;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.max(Math.hypot(dx, dy), 14);
          if (dist < 140) {
            const repulse = ((140 - dist) / dist) * 0.28;
            a.vx -= dx * repulse;
            a.vy -= dy * repulse;
            b.vx += dx * repulse;
            b.vy += dy * repulse;
          }
        }
      }

      edges.forEach(([i, j]) => {
        const a = nodes[i];
        const b = nodes[j];
        if (!a || !b) return;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.max(Math.hypot(dx, dy), 1);
        const pull = (dist - 95) * 0.008;
        a.vx += (dx / dist) * pull;
        a.vy += (dy / dist) * pull;
        b.vx -= (dx / dist) * pull;
        b.vy -= (dy / dist) * pull;
      });

      nodes.forEach((n) => {
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;
      });
    };

    for (let k = 0; k < 45; k++) stepPhysics();

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      if (!reducedMotion) {
        stepPhysics();
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      ctx.translate(width / 2 + pan.x, height / 2 + pan.y);
      ctx.scale(zoom, zoom);

      const nodes = nodesRef.current;

      // Draw edges
      edges.forEach(([i, j]) => {
        const a = nodes[i];
        const b = nodes[j];
        if (!a || !b) return;
        const highlighted = a.slug === selectedSlug || b.slug === selectedSlug;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = highlighted ? '#D4AF37' : 'rgba(158, 163, 199, 0.25)';
        ctx.lineWidth = highlighted ? 1.8 : 1;
        ctx.stroke();
      });

      // Draw nodes
      nodes.forEach((n) => {
        const active = n.slug === selectedSlug;
        ctx.beginPath();
        ctx.arc(n.x, n.y, active ? 11 : 7.5, 0, Math.PI * 2);
        ctx.fillStyle = n.accent;
        ctx.fill();

        if (active) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 17, 0, Math.PI * 2);
          ctx.strokeStyle = '#D4AF37';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        ctx.font = '12px sans-serif';
        ctx.fillStyle = active ? '#F3F4FF' : '#9EA3C7';
        ctx.textAlign = 'center';
        ctx.fillText(n.name, n.x, n.y + 22);
      });

      ctx.restore();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [characters, pan, reducedMotion, selectedSlug, zoom]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left - rect.width / 2 - pan.x) / zoom;
    const cy = (e.clientY - rect.top - rect.height / 2 - pan.y) / zoom;

    for (const node of nodesRef.current) {
      if (Math.hypot(node.x - cx, node.y - cy) <= 22) {
        onSelectCharacter(node.slug);
        break;
      }
    }
  };

  return (
    <div className="relative h-[420px] w-full rounded-3xl overflow-hidden cv-glass border border-white/15">
      <canvas
        ref={canvasRef}
        aria-label="Force-directed character relationship constellation"
        onClick={handleCanvasClick}
        onWheel={(e) => {
          e.preventDefault();
          setZoom((z) => Math.min(2.2, Math.max(0.55, z - e.deltaY * 0.001)));
        }}
        onMouseDown={(e) => {
          dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
        }}
        onMouseMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
        }}
        onMouseUp={() => {
          dragRef.current.active = false;
        }}
        onMouseLeave={() => {
          dragRef.current.active = false;
        }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      <div className="absolute bottom-3 right-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.2, z + 0.2))}
          aria-label="Zoom in constellation"
          className="min-h-[38px] min-w-[38px] rounded-full cv-glass-strong border border-white/15 text-sm text-[#F3F4FF] cursor-pointer"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.55, z - 0.2))}
          aria-label="Zoom out constellation"
          className="min-h-[38px] min-w-[38px] rounded-full cv-glass-strong border border-white/15 text-sm text-[#F3F4FF] cursor-pointer"
        >
          -
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="min-h-[38px] px-3 rounded-full cv-glass-strong border border-white/15 text-xs font-mono text-[#9EA3C7] cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
