export type QualityMode = 'auto' | 'high' | 'low';
export type ResolvedQualityTier = 'high' | 'medium' | 'low';

export interface QualityConfig {
  tier: ResolvedQualityTier;
  particleCount: number;
  dprCap: number;
  postprocessing: boolean;
  shadows: boolean;
  fluidDistortion: boolean;
}

const FRAME_BUDGET_MS = 22; // ~45fps threshold before downgrading
const DEGRADE_WINDOW_MS = 2000;

export class QualityManager {
  private mode: QualityMode = 'auto';
  private isMobile = false;
  private currentTier: ResolvedQualityTier = 'high';
  private overBudgetSince: number | null = null;
  private listeners = new Set<(config: QualityConfig) => void>();

  constructor(initialMode: QualityMode = 'auto') {
    this.mode = initialMode;
    this.detectBaseline();
  }

  private detectBaseline() {
    if (typeof window === 'undefined') {
      this.currentTier = 'high';
      return;
    }

    this.isMobile = window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent);

    if (this.mode === 'high') {
      this.currentTier = 'high';
      return;
    }
    if (this.mode === 'low') {
      this.currentTier = 'low';
      return;
    }

    const nav = navigator as Navigator & { deviceMemory?: number };
    const memory = nav.deviceMemory ?? 8;
    const cores = navigator.hardwareConcurrency ?? 4;

    if (this.isMobile || memory <= 4 || cores <= 4) {
      this.currentTier = 'medium';
    } else {
      this.currentTier = 'high';
    }
  }

  setMode(mode: QualityMode) {
    this.mode = mode;
    this.overBudgetSince = null;
    this.detectBaseline();
    this.emit();
  }

  setIsMobile(mobile: boolean) {
    if (this.isMobile === mobile) return;
    this.isMobile = mobile;
    this.detectBaseline();
    this.emit();
  }

  /**
   * Called inside R3F useFrame with delta in seconds.
   * Automatically drops quality tier if frame time exceeds budget continuously for 2s.
   */
  recordFrameDelta(deltaSeconds: number, nowMs: number = performance.now()) {
    if (this.mode !== 'auto' || this.currentTier === 'low') {
      this.overBudgetSince = null;
      return;
    }

    const dtMs = deltaSeconds * 1000;
    if (dtMs > FRAME_BUDGET_MS && dtMs < 250) {
      if (this.overBudgetSince === null) {
        this.overBudgetSince = nowMs;
      } else if (nowMs - this.overBudgetSince >= DEGRADE_WINDOW_MS) {
        this.currentTier = this.currentTier === 'high' ? 'medium' : 'low';
        this.overBudgetSince = null;
        this.emit();
      }
    } else {
      this.overBudgetSince = null;
    }
  }

  getConfig(): QualityConfig {
    const tier = this.mode === 'high' ? 'high' : this.mode === 'low' ? 'low' : this.currentTier;

    if (tier === 'high') {
      return {
        tier,
        particleCount: this.isMobile ? 8000 : 20000,
        dprCap: this.isMobile ? 1.5 : 2,
        postprocessing: !this.isMobile,
        shadows: !this.isMobile,
        fluidDistortion: true,
      };
    }

    if (tier === 'medium') {
      return {
        tier,
        particleCount: this.isMobile ? 6000 : 12000,
        dprCap: this.isMobile ? 1.25 : 1.5,
        postprocessing: false,
        shadows: false,
        fluidDistortion: !this.isMobile,
      };
    }

    return {
      tier: 'low',
      particleCount: this.isMobile ? 3000 : 6000,
      dprCap: 1.2,
      postprocessing: false,
      shadows: false,
      fluidDistortion: false,
    };
  }

  subscribe(listener: (config: QualityConfig) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const cfg = this.getConfig();
    this.listeners.forEach((fn) => fn(cfg));
  }
}

export const qualityManager = new QualityManager('auto');
