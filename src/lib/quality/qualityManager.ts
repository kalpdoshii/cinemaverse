export type QualityMode = 'auto' | 'ultra' | 'high' | 'low';
export type ResolvedQualityTier = 'ultra' | 'high' | 'medium' | 'low' | 'fallback';

export interface EffectToggles {
  grain: boolean;
  volumetrics: boolean;
  shaders: boolean;
  dof: boolean;
}

export interface QualityConfig {
  tier: ResolvedQualityTier;
  particleCount: number;
  dprCap: number;
  postprocessing: boolean;
  shadows: boolean;
  fluidDistortion: boolean;
  fps: number;
  effects: EffectToggles;
}

const FRAME_BUDGET_MS = 22;
const DEGRADE_WINDOW_MS = 2000;

export class QualityManager {
  private mode: QualityMode = 'auto';
  private isMobile = false;
  private currentTier: ResolvedQualityTier = 'high';
  private overBudgetSince: number | null = null;
  private listeners = new Set<(config: QualityConfig) => void>();
  private fpsSamples: number[] = [];
  private currentFps = 60;
  private effects: EffectToggles = {
    grain: true,
    volumetrics: true,
    shaders: true,
    dof: true,
  };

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

    if (this.mode === 'ultra') {
      this.currentTier = 'ultra';
      return;
    }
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
    const cores = nav.hardwareConcurrency ?? 4;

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

  setFallbackTier() {
    this.currentTier = 'fallback';
    this.emit();
  }

  setEffectToggle(key: keyof EffectToggles, enabled: boolean) {
    this.effects = { ...this.effects, [key]: enabled };
    this.emit();
  }

  setIsMobile(mobile: boolean) {
    if (this.isMobile === mobile) return;
    this.isMobile = mobile;
    this.detectBaseline();
    this.emit();
  }

  getFps(): number {
    return this.currentFps;
  }

  recordFrameDelta(deltaSeconds: number, nowMs: number = performance.now()) {
    const dtMs = deltaSeconds * 1000;
    if (dtMs > 0.5 && dtMs < 500) {
      this.fpsSamples.push(1000 / dtMs);
      if (this.fpsSamples.length > 30) this.fpsSamples.shift();
      const avg = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
      this.currentFps = Math.round(avg);
    }

    if (this.mode !== 'auto' || this.currentTier === 'low' || this.currentTier === 'fallback') {
      this.overBudgetSince = null;
      return;
    }

    if (dtMs > FRAME_BUDGET_MS && dtMs < 250) {
      if (this.overBudgetSince === null) {
        this.overBudgetSince = nowMs;
      } else if (nowMs - this.overBudgetSince >= DEGRADE_WINDOW_MS) {
        this.currentTier =
          this.currentTier === 'ultra'
            ? 'high'
            : this.currentTier === 'high'
              ? 'medium'
              : 'low';
        this.overBudgetSince = null;
        this.emit();
      }
    } else {
      this.overBudgetSince = null;
    }
  }

  getConfig(): QualityConfig {
    const tier: ResolvedQualityTier =
      this.mode === 'ultra'
        ? 'ultra'
        : this.mode === 'high'
          ? 'high'
          : this.mode === 'low'
            ? 'low'
            : this.currentTier;

    if (tier === 'ultra') {
      return {
        tier,
        particleCount: this.isMobile ? 10000 : 24000,
        dprCap: this.isMobile ? 1.5 : 2,
        postprocessing: !this.isMobile,
        shadows: true,
        fluidDistortion: true,
        fps: this.currentFps,
        effects: this.effects,
      };
    }

    if (tier === 'high') {
      return {
        tier,
        particleCount: this.isMobile ? 8000 : 20000,
        dprCap: this.isMobile ? 1.5 : 2,
        postprocessing: !this.isMobile,
        shadows: !this.isMobile,
        fluidDistortion: true,
        fps: this.currentFps,
        effects: this.effects,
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
        fps: this.currentFps,
        effects: this.effects,
      };
    }

    return {
      tier,
      particleCount: this.isMobile ? 3000 : 6000,
      dprCap: 1.2,
      postprocessing: false,
      shadows: false,
      fluidDistortion: false,
      fps: this.currentFps,
      effects: this.effects,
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
