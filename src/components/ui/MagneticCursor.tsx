'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

const MAGNET_RADIUS = 80;

function subscribeFinePointer(cb: () => void) {
  const mq = window.matchMedia('(pointer: fine)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getFinePointerSnapshot() {
  return window.matchMedia('(pointer: fine)').matches;
}

function getServerFinePointerSnapshot() {
  return false;
}

export function MagneticCursor() {
  const { reducedMotion } = useMotionPreferences();
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getServerFinePointerSnapshot
  );
  const enabled = !reducedMotion && finePointer;
  const [hiddenOnInput, setHiddenOnInput] = useState(false);
  const [magneticHover, setMagneticHover] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      setHiddenOnInput(Boolean(isTextInput));

      let tx = e.clientX;
      let ty = e.clientY;
      let magnetized = false;

      const magEl = target?.closest<HTMLElement>('[data-magnetic="true"]');
      if (magEl) {
        const rect = magEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = cx - e.clientX;
        const dy = cy - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist <= MAGNET_RADIUS) {
          tx = e.clientX + dx * 0.28;
          ty = e.clientY + dy * 0.28;
          magnetized = true;
        }
      }

      setMagneticHover(magnetized);
      targetPos.current = { x: tx, y: ty };
    };

    const tick = () => {
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.22;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.22;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetPos.current.x}px, ${targetPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled || hiddenOnInput) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full border transition-[width,height,border-color] duration-200 ${
          magneticHover
            ? 'w-11 h-11 border-[#D4AF37] bg-[#D4AF37]/10'
            : 'w-7 h-7 border-[#2D6BFF]/70'
        }`}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#F3F4FF]"
      />
    </div>
  );
}
