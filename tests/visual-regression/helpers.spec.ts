import { expect, test } from '@playwright/test';
import { PRODUCTION_BASE_URL, buildPageUrl } from './config';
import {
  setColorScheme,
  skipVercelToolbar,
  VERCEL_SKIP_TOOLBAR_HEADER,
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

  test('skipVercelToolbar should add the header only to the preview origin', async ({
    page,
  }) => {
    const previewOrigin = 'https://preview.example.test';
    const otherOrigin = 'https://other.example.test';
    const receivedHeaders = new Map<string, string | undefined>();

    // 後から登録したハンドラが先に動くため、ヘッダーを受け取る側を先に登録する
    await page.route('**/*', route => {
      const { origin } = new URL(route.request().url());
      receivedHeaders.set(
        origin,
        route.request().headers()[VERCEL_SKIP_TOOLBAR_HEADER],
      );
      return route.fulfill({ status: 200, contentType: 'text/html', body: '' });
    });
    await skipVercelToolbar(page, `${previewOrigin}/`);

    await page.goto(`${previewOrigin}/404`);
    await page.evaluate(async url => {
      await fetch(url, { mode: 'no-cors' });
    }, `${otherOrigin}/collect`);

    expect(receivedHeaders.get(previewOrigin)).toBe('1');
    expect(receivedHeaders.has(otherOrigin)).toBe(true);
    expect(receivedHeaders.get(otherOrigin)).toBeUndefined();
  });
});
