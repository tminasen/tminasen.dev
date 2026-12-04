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

export const VERCEL_TOOLBAR_URL_PATTERN = 'https://vercel.live/**';

/**
 * Vercel のプレビューにだけ出る Vercel Toolbar のボタンが差分にならないよう、
 * ツールバーのスクリプト（vercel.live）を読み込ませない。
 * Vercel 公式の x-vercel-skip-toolbar ヘッダーも試したが、付けても vercel.live の
 * スクリプトが読み込まれてボタンが出たため（#129 の最初の VRT）、読み込み自体を止める。
 */
export async function blockVercelToolbar(page: Page): Promise<void> {
  await page.route(VERCEL_TOOLBAR_URL_PATTERN, route => route.abort());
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
