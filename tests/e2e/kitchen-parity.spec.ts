import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
}

async function assertSingleVisiblePrimaryNav(page: Page) {
  await expect(page.locator('nav[aria-label="Primary"]:visible')).toHaveCount(1);
}

async function assertTouchTargetsAtLeast48px(page: Page) {
  const undersized = await page.evaluate(() => {
    const selectors = [
      'button:not([hidden])',
      '[role="tab"]',
      '[role="switch"]',
      'nav[aria-label="Primary"] a',
      'nav[aria-label="Primary"] button',
      'label:has(input[type="checkbox"])',
    ].join(', ');

    const issues: string[] = [];
    const seen = new Set<Element>();

    for (const el of document.querySelectorAll(selectors)) {
      if (seen.has(el)) continue;
      seen.add(el);

      const style = window.getComputedStyle(el);
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        style.opacity === '0'
      ) {
        continue;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      if (rect.width < 47.5 || rect.height < 47.5) {
        const label =
          el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 40) ?? el.tagName;
        issues.push(`${label} (${Math.round(rect.width)}x${Math.round(rect.height)})`);
      }
    }
    return issues;
  });

  expect(undersized, `Interactive targets below 48x48px: ${undersized.join(', ')}`).toEqual([]);
}

async function assertZeroCriticalOrSeriousAxe(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  const severe = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(
    severe,
    `Axe critical/serious violations on ${contextLabel}: ${JSON.stringify(severe, null, 2)}`,
  ).toEqual([]);
}

test.describe('Layer 4: Kitchen Ergonomics, Desktop/Mobile Parity & WCAG 2.2 AA', () => {
  test('verifies zero overflow, 48px targets, 16px+ input, single primary nav, 15s flow, Cook Mode + Back, Undo, and axe across all views', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    const startTime = Date.now();
    await page.goto('/');

    // 1. Cold-start Match view ergonomics & accessibility
    await assertNoHorizontalOverflow(page);
    await assertSingleVisiblePrimaryNav(page);
    await assertTouchTargetsAtLeast48px(page);
    await assertZeroCriticalOrSeriousAxe(page, 'Match (cold start)');

    const searchInput = page.getByRole('combobox', { name: /search leftover/i });
    await expect(searchInput).toBeVisible();
    const inputFontSize = await searchInput.evaluate((el) =>
      parseFloat(window.getComputedStyle(el).fontSize),
    );
    expect(inputFontSize).toBeGreaterThanOrEqual(16);

    // 2. 15-second / <=2-tap flow -> tap niche chip -> actionable cards appear
    await page.getByRole('button', { name: /^miso paste$/i }).click();
    const fullMealsTab = page.getByRole('tab', { name: /full meals/i });
    await fullMealsTab.click();
    await expect(fullMealsTab).toHaveAttribute('aria-selected', 'true');

    const firstOpenBtn = page.getByRole('button', { name: /^view & cook$/i }).first();
    await expect(firstOpenBtn).toBeVisible();
    expect(Date.now() - startTime).toBeLessThan(15_000);

    await assertNoHorizontalOverflow(page);
    await assertTouchTargetsAtLeast48px(page);
    await assertZeroCriticalOrSeriousAxe(page, 'Match (with results)');

    // 3. Cook Mode + Back state restoration
    await firstOpenBtn.click();
    const backBtn = page.getByRole('button', { name: /back to matches/i });
    await expect(backBtn).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await assertTouchTargetsAtLeast48px(page);
    await assertZeroCriticalOrSeriousAxe(page, 'Cook Mode');

    await backBtn.click();
    await expect(fullMealsTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('button', { name: /remove miso paste/i })).toBeVisible();

    // 4. Dismiss & Undo toast restoration
    await page.getByRole('tab', { name: /^all/i }).click();
    const dismissButtons = page.getByRole('button', {
      name: /^dismiss (?!notification)/i,
    });
    const initialCount = await dismissButtons.count();
    await dismissButtons.first().click();

    const undoBtn = page.getByRole('button', { name: /undo/i });
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();
    await expect(dismissButtons).toHaveCount(initialCount);

    // 5. Navigate across Saved, Pantry, and Safety & Prefs views (with active badge)
    const nav = page.locator('nav[aria-label="Primary"]:visible');
    await page.getByRole('button', { name: /^save /i }).first().click();
    await expect(nav.getByRole('button', { name: /saved\s+1/i })).toBeVisible();

    const navIconSizes = await nav.locator('svg').evaluateAll((svgs) =>
      svgs.map((el) => {
        const rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
    );
    expect(navIconSizes.length).toBeGreaterThan(0);
    for (const size of navIconSizes) {
      expect(size.width).toBeGreaterThanOrEqual(16);
      expect(size.height).toBeGreaterThanOrEqual(16);
    }

    await nav.getByRole('button', { name: /saved/i }).click();
    await assertNoHorizontalOverflow(page);
    await assertSingleVisiblePrimaryNav(page);
    await assertTouchTargetsAtLeast48px(page);
    await assertZeroCriticalOrSeriousAxe(page, 'SavedView');

    await nav.getByRole('button', { name: /pantry/i }).click();
    await assertNoHorizontalOverflow(page);
    await assertSingleVisiblePrimaryNav(page);
    await assertTouchTargetsAtLeast48px(page);
    await assertZeroCriticalOrSeriousAxe(page, 'PantryView');

    await nav.getByRole('button', { name: /safety/i }).click();
    await assertNoHorizontalOverflow(page);
    await assertSingleVisiblePrimaryNav(page);
    await assertTouchTargetsAtLeast48px(page);
    await assertZeroCriticalOrSeriousAxe(page, 'SafetyPrefsView');

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('neutralizes XSS payloads in ?i= URL share parameters', async ({ page }) => {
    let dialogFired = false;
    page.on('dialog', () => {
      dialogFired = true;
    });

    await page.goto('/?i=%3Cscript%3Ealert(1)%3C%2Fscript%3E,__proto__,miso');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(dialogFired).toBe(false);
  });
});
