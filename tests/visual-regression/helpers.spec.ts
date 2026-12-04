import { expect, test } from '@playwright/test';
import { PRODUCTION_BASE_URL, buildPageUrl } from './config';
import {
  blockVercelToolbar,
  setColorScheme,
  waitForPageReady,
} from './helpers';

test.describe('Visual helper', () => {
  test('color scheme switch should update root color variables', async ({
    page,
  }) => {
    await page.goto(buildPageUrl(PRODUCTION_BASE_URL, '/404'));

    await setColorScheme(page, 'light');
    const lightColor = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--color-bg-base')
        .trim(),
    );

    await setColorScheme(page, 'dark');
    const darkColor = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--color-bg-base')
        .trim(),
    );

    await setColorScheme(page, 'light');
    const revertedLightColor = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--color-bg-base')
        .trim(),
    );

    expect(lightColor).toBe('#f5f5f5');
    expect(darkColor).toBe('#1f2937');
    expect(revertedLightColor).toBe(lightColor);
  });

  test('waitForPageReady should wait until fonts are loaded', async ({
    page,
  }) => {
    await page.goto(buildPageUrl(PRODUCTION_BASE_URL, '/'));
    await waitForPageReady(page);

    const fontStatus = await page.evaluate(() => document.fonts.status);
    expect(fontStatus).toBe('loaded');
  });

  test('blockVercelToolbar should stop only Vercel Toolbar requests', async ({
    page,
  }) => {
    const pageOrigin = 'https://preview.example.test';
    const reachedUrls: string[] = [];

    // 後から登録したハンドラが先に動くため、リクエストを受け取る側を先に登録する
    await page.route('**/*', route => {
      reachedUrls.push(route.request().url());
      return route.fulfill({ status: 200, contentType: 'text/html', body: '' });
    });
    await blockVercelToolbar(page);

    await page.goto(`${pageOrigin}/404`);
    const toolbarFetched = await page.evaluate(async () => {
      try {
        await fetch('https://vercel.live/_next-live/feedback/feedback.js', {
          mode: 'no-cors',
        });
        return true;
      } catch {
        return false;
      }
    });

    expect(toolbarFetched).toBe(false);
    expect(reachedUrls).toEqual([`${pageOrigin}/404`]);
  });
});
