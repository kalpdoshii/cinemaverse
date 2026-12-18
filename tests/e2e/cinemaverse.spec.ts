import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = [
  '/',
  '/universes',
  '/universes/mcu',
  '/characters',
  '/characters/tony-stark',
  '/actors/actor-robert-downey-jr',
  '/timeline',
  '/scenes',
  '/scenes/stark-observatory-rooftop',
  '/what-if',
  '/arena',
  '/arena/quiz',
  '/secrets',
  '/watch-order',
  '/stones',
  '/phases',
  '/matrix',
  '/variants',
  '/post-credits',
  '/profile',
  '/offline',
];

test.describe('CINEMAVERSE Full End-to-End & Accessibility Suite', () => {
  test('1. Intro skip, Hub navigation, and Universe entry', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    const skipBtn = page.getByRole('button', { name: /skip intro/i });
    await expect(skipBtn).toBeVisible();
    await skipBtn.click();
    await expect(page.getByRole('dialog', { name: /cinemaverse entry sequence/i })).toBeHidden();

    await expect(page.getByRole('button', { name: /enter universe/i })).toBeVisible();
    await page.getByRole('button', { name: /enter universe/i }).click();
    await expect(page).toHaveURL(/\/universes\/mcu/, { timeout: 10000 });
    await expect(page.getByRole('heading', { name: 'Marvel Cinematic Universe' })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('2. Character search, filter, and Compare Matrix', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('cinemaverse.intro.v1', 'skipped');
    });
    await page.goto('/characters');

    const search = page.getByLabel('Search characters');
    await search.fill('Tony Stark');
    await expect(page.getByRole('heading', { name: 'Tony Stark' }).first()).toBeVisible();
    await search.fill('');

    const compareButtons = page.getByRole('button', { name: /^compare$/i });
    await compareButtons.nth(0).click();
    await compareButtons.nth(0).click();

    await page.getByRole('button', { name: /compare \(2\/3\)/i }).click();
    await expect(page.getByRole('dialog', { name: /character comparison matrix/i })).toBeVisible();
    await expect(page.getByText('Shared Affiliations', { exact: true })).toBeVisible();
  });

  test('3. Multiverse Timeline filter and detail drawer', async ({ page }) => {
    await page.goto('/timeline');
    await page.getByLabel('Filter timeline by universe').selectOption('arrowverse');
    await page.getByLabel('Filter timeline by reality kind').selectOption('crossover');
    await expect(page.getByText('Dawn of Earth-Prime')).toBeVisible();

    await page.getByRole('button', { name: /dawn of earth-prime/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/in-universe date/i)).toBeVisible();
    await expect(dialog.getByText(/release reference/i)).toBeVisible();
  });

  test('4. Inside the Scene hotspot inspection and trivia unlock', async ({ page }) => {
    await page.goto('/scenes/stark-observatory-rooftop');
    await page.getByRole('button', { name: /clean-energy arc beacon/i }).click();
    await expect(page.getByText(/discoveries: 1 \/ 3/i)).toBeVisible();
    await expect(page.getByText(/unlocked scene trivia \(1\/2\)/i)).toBeVisible();
  });

  test('5. Fan Challenge Arena full round', async ({ page }) => {
    await page.goto('/arena/quiz');
    await page.getByLabel('Filter questions by universe').selectOption('mcu');
    await page.getByRole('button', { name: '14,000,605' }).click();
    await expect(page.locator('#main-content').getByText(/correct!/i)).toBeVisible();

    // Advance & complete remaining questions in the 8-question round
    for (let step = 0; step < 12; step++) {
      const finishBtn = page.getByRole('button', { name: /finish trial/i });
      if (await finishBtn.isVisible()) {
        await finishBtn.click();
        break;
      }
      const nextBtn = page.getByRole('button', { name: /next challenge/i });
      if (await nextBtn.isVisible()) {
        await nextBtn.click();
      }
      const optionBtns = page.locator('#main-content .grid.sm\\:grid-cols-2 button');
      if ((await optionBtns.count()) > 0 && (await optionBtns.first().isEnabled())) {
        await optionBtns.first().click();
      }
    }
    await expect(page.getByRole('heading', { name: /final score:/i })).toBeVisible();
  });

  test('6. What-If Machine synthesis with Fan Fiction / Hypothetical badge', async ({ page }) => {
    await page.goto('/what-if');
    await page.getByRole('button', { name: /synthesize hypothetical timeline/i }).click();
    await expect(page.getByText('Beat 1', { exact: false })).toBeVisible();
    await expect(page.getByText('Fan Fiction / Hypothetical').first()).toBeVisible();
  });

  test('7. Secret unlock via Konami sequence and Astrolabe calibration', async ({ page }) => {
    await page.goto('/secrets');
    const konami = [
      'ArrowUp',
      'ArrowUp',
      'ArrowDown',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'ArrowLeft',
      'ArrowRight',
      'b',
      'a',
    ];
    for (const k of konami) {
      await page.keyboard.press(k);
    }
    await expect(page.getByText(/unlocked secret 3d room/i)).toBeVisible();
    await page.getByRole('button', { name: /calibrate astrolabe orbit/i }).click();
    await expect(page.getByText('Celestial Navigator', { exact: false })).toBeVisible();
  });

  test('8. Keyboard Orbit Nav and Reduced Motion check', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      sessionStorage.setItem('cinemaverse.intro.v1', 'skipped');
    });
    await page.goto('/');
    await page.getByRole('button', { name: /open orbit navigation/i }).click();
    await expect(page.getByRole('dialog', { name: /orbit module navigation/i })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: /orbit module navigation/i })).toBeHidden();
  });

  test('9. Axe accessibility audit across all routes (no serious or critical violations)', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.addInitScript(() => {
      sessionStorage.setItem('cinemaverse.intro.v1', 'skipped');
    });

    for (const route of ROUTES) {
      const consoleErrors: string[] = [];
      page.on('pageerror', (e) => consoleErrors.push(e.message));
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('h1');

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical'
      );
      expect(
        seriousOrCritical,
        `Accessibility violations on ${route}: ${JSON.stringify(seriousOrCritical, null, 2)}`
      ).toEqual([]);
      expect(consoleErrors, `Page errors on ${route}`).toEqual([]);
    }
  });

  test('10. Responsive viewports & zero horizontal scroll + screenshots', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('cinemaverse.intro.v1', 'skipped');
    });

    const viewports = [
      { width: 360, height: 640, name: 'mobile-360' },
      { width: 390, height: 844, name: 'mobile-390' },
      { width: 768, height: 1024, name: 'tablet-768' },
      { width: 1366, height: 768, name: 'laptop-1366' },
      { width: 1920, height: 1080, name: 'desktop-1920' },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await page.waitForTimeout(300);

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow, `Horizontal overflow at ${vp.name}`).toBe(false);

      await page.screenshot({
        path: `docs/screenshots/hub-${vp.name}.png`,
        fullPage: false,
      });
    }
  });

  test('11. Repeated 30-route navigation stability, FPS & memory check', async ({ page }) => {
    test.setTimeout(180_000);
    await page.addInitScript(() => {
      sessionStorage.setItem('cinemaverse.intro.v1', 'skipped');
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const cycle = [
      '/universes',
      '/universes/mcu',
      '/characters',
      '/timeline',
      '/scenes',
      '/what-if',
      '/arena',
      '/secrets',
      '/watch-order',
      '/stones',
      '/phases',
      '/matrix',
      '/variants',
      '/post-credits',
      '/profile',
    ];

    const heapSamples: number[] = [];
    for (let i = 0; i < 30; i++) {
      await page.goto(cycle[i % cycle.length]!, { waitUntil: 'domcontentloaded' });
      const usedMb = await page.evaluate(() => {
        const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
        return mem ? Math.round((mem.usedJSHeapSize / (1024 * 1024)) * 10) / 10 : 0;
      });
      heapSamples.push(usedMb);
    }

    // Measure 45 frames on /universes/mcu for real FPS readout
    await page.goto('/universes/mcu', { waitUntil: 'networkidle' });
    const fps = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const times: number[] = [];
          const tick = (t: number) => {
            times.push(t);
            if (times.length >= 45) {
              const span = (times[times.length - 1]! - times[0]!) / 1000;
              resolve(Math.round(((times.length - 1) / span) * 10) / 10);
            } else {
              requestAnimationFrame(tick);
            }
          };
          requestAnimationFrame(tick);
        })
    );

    fs.mkdirSync(path.resolve(process.cwd(), 'docs/perf'), { recursive: true });
    fs.writeFileSync(
      path.resolve(process.cwd(), 'docs/perf/metrics.json'),
      JSON.stringify(
        {
          capturedAt: new Date().toISOString(),
          navigationLoops: 30,
          heapMbStart: heapSamples[0] ?? 0,
          heapMbEnd: heapSamples[heapSamples.length - 1] ?? 0,
          heapSamplesMb: heapSamples,
          mcuPageFps: fps,
          pageErrors: errors.length,
        },
        null,
        2
      ),
      'utf-8'
    );

    expect(errors).toEqual([]);
  });

  test('12. Command Palette search, Watch-Order, Multiverse Map, Pathfinder, Spoiler Shield & TVA Room', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.addInitScript(() => {
      sessionStorage.setItem('cinemaverse.intro.v1', 'skipped');
    });

    // Command Palette (Ctrl+K)
    await page.goto('/universes/mcu');
    await page.keyboard.press('Control+k');
    const cmdInput = page.getByLabel(/search cinemaverse titles/i);
    await expect(cmdInput).toBeVisible();
    await cmdInput.fill('Iron Man');
    await expect(page.getByRole('listbox').getByText('Iron Man').first()).toBeVisible({
      timeout: 10000,
    });
    await page.keyboard.press('Escape');

    // Watch-Order Engine
    await page.goto('/watch-order');
    await page.getByRole('radio', { name: /chronological/i }).click();
    const watchBtns = page.getByRole('button', { name: /mark as watched|watched/i });
    await watchBtns.first().click();

    // Multiverse Map Branch Filtering
    await page.goto('/timeline');
    const branchBtn = page.getByRole('button', { name: /tva|nexus|sacred/i }).first();
    await branchBtn.click();

    // Character Constellation Pathfinder
    await page.goto('/characters');
    await page.getByLabel('Origin Character').selectOption({ index: 2 });
    await expect(page.getByText(/hop(s)? found|no direct link/i)).toBeVisible();

    // Post-Credit Spoiler Shield
    await page.goto('/post-credits');
    await page.getByRole('button', { name: /hide all/i }).click();
    const revealBtn = page.getByRole('button', { name: /reveal outcome/i }).first();
    await expect(revealBtn).toBeVisible();
    await revealBtn.click();

    // TVA Secret 3D Room via PRUNE key sequence
    await page.goto('/secrets');
    for (const ch of ['p', 'r', 'u', 'n', 'e']) {
      await page.keyboard.press(ch);
    }
    await expect(page.getByRole('heading', { name: /tva time-theater sanctum/i })).toBeVisible();
  });

  test('13. Capture desktop & mobile screenshots for all upgraded modules', async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript(() => {
      sessionStorage.setItem('cinemaverse.intro.v1', 'skipped');
    });

    const captures = [
      { route: '/', name: 'hub' },
      { route: '/universes/mcu', name: 'universe-mcu' },
      { route: '/characters', name: 'characters' },
      { route: '/timeline', name: 'timeline' },
      { route: '/watch-order', name: 'watch-order' },
      { route: '/stones', name: 'stones' },
      { route: '/matrix', name: 'matrix' },
      { route: '/what-if', name: 'whatif' },
      { route: '/arena', name: 'arena' },
      { route: '/post-credits', name: 'post-credits' },
    ];

    fs.mkdirSync(path.resolve(process.cwd(), 'docs/screenshots/upgraded'), { recursive: true });

    for (const c of captures) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(c.route, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('h1');
      await page.waitForTimeout(250);
      await page.screenshot({ path: `docs/screenshots/upgraded/${c.name}-desktop.png` });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Mobile horizontal overflow on ${c.route}`).toBe(false);
      await page.screenshot({ path: `docs/screenshots/upgraded/${c.name}-mobile.png` });
    }
  });
});
