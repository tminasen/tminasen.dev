import fs from 'fs';
import path from 'path';
import type { Page } from '@playwright/test';

export type ColorScheme = 'light' | 'dark';

export type TakeScreenshotInput = {
  url: string;
  colorScheme: ColorScheme;
  outputPath: string;
};

export async function setColorScheme(
  page: Page,
  colorScheme: ColorScheme,
): Promise<void> {
  await page.emulateMedia({ colorScheme });
  await page.evaluate(
    () =>
      new Promise<void>(resolve => {
        requestAnimationFrame(() => resolve());
      }),
  );
}

export async function waitForPageReady(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

export const VERCEL_SKIP_TOOLBAR_HEADER = 'x-vercel-skip-toolbar';

/**
 * Vercel のプレビューにだけ出る Vercel Toolbar のボタンが差分にならないよう、
 * baseUrl と同じオリジンへのリクエストに x-vercel-skip-toolbar を付ける。
 * 他のオリジン（Google Analytics など）には付けない。カスタムヘッダーで CORS のプリフライトが起きないようにするため。
 * https://vercel.com/docs/vercel-toolbar/managing-toolbar#disable-toolbar-for-automation
 */
export async function skipVercelToolbar(
  page: Page,
  baseUrl: string,
): Promise<void> {
  const { origin } = new URL(baseUrl);
  await page.route(
    url => url.origin === origin,
    route =>
      route.fallback({
        headers: {
          ...route.request().headers(),
          [VERCEL_SKIP_TOOLBAR_HEADER]: '1',
        },
      }),
  );
}

export async function takeScreenshot(
  page: Page,
  input: TakeScreenshotInput,
): Promise<void> {
  await setColorScheme(page, input.colorScheme);
  await page.goto(input.url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await waitForPageReady(page);

  fs.mkdirSync(path.dirname(input.outputPath), { recursive: true });
  await page.screenshot({
    path: input.outputPath,
    fullPage: true,
    animations: 'disabled',
  });
}
