import { expect, test } from '@playwright/test';

test.describe('Layer 4: Offline Kitchen PWA Smoke Test (ADV-10)', () => {
  test('matches ingredients, filters lanes, and runs Cook Mode checklists 100% offline', async ({
    page,
    context,
  }) => {
    await page.goto('/');

    const hasController = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false;
      await navigator.serviceWorker.ready;
      return Boolean(navigator.serviceWorker.controller);
    });

    if (!hasController) {
      await page.reload();
      await page.evaluate(async () => {
        if ('serviceWorker' in navigator) {
          await navigator.serviceWorker.ready;
        }
      });
    }

    // Disconnect network to simulate spotty kitchen Wi-Fi
    await context.setOffline(true);

    // Reload cached shell offline
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Tap niche chip & filter lanes offline
    await page.getByRole('button', { name: /^harissa paste$/i }).click();
    await page.getByRole('tab', { name: /quick ideas & boosts/i }).click();
    await expect(page.getByText(/5-Min Pivot/i).first()).toBeVisible();

    // Open Cook Mode and check off an ingredient offline
    await page.getByRole('button', { name: /^view & cook$/i }).first().click();
    await expect(page.getByRole('button', { name: /back to matches/i })).toBeVisible();

    const firstStepOrIng = page.getByRole('checkbox').first();
    await firstStepOrIng.click();
    await expect(firstStepOrIng).toBeChecked();

    await context.setOffline(false);
  });
});
