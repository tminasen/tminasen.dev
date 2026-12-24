import fs from 'fs';
import path from 'path';
import { readImageSize } from '../../libraries/image';
import { describe, expect, it } from 'vitest';

const publicFile = (relativePath: string) =>
  path.join(process.cwd(), 'public', relativePath);

describe('public/images/XSocialIcon.webp', () => {
  it('表示サイズ(28px)の2倍の幅に縮小されている', () => {
    // Given
    const filePath = publicFile('images/XSocialIcon.webp');
    // When
    const { width, height, type } = readImageSize(filePath);
    // Then
    expect({ width, height, type }).toEqual({
      width: 56,
      height: 57,
      type: 'webp',
    });
  });
});

describe('public/favicon.ico', () => {
  it('16/32/48 の3サイズだけを含む', () => {
    // Given
    const ico = fs.readFileSync(publicFile('favicon.ico'));
    // When
    const count = ico.readUInt16LE(4);
    const widths = Array.from({ length: count }, (_, i) =>
      ico.readUInt8(6 + 16 * i),
    );
    // Then
    expect(count).toBe(3);
    expect(widths).toEqual([16, 32, 48]);
  });

  it('ファイルサイズが 20KB 未満', () => {
    // Given
    const filePath = publicFile('favicon.ico');
    // When
    const { size } = fs.statSync(filePath);
    // Then
    expect(size).toBeLessThan(20480);
  });
});

describe('public/manifest.webmanifest', () => {
  const manifest = JSON.parse(
    fs.readFileSync(publicFile('manifest.webmanifest'), 'utf-8'),
  ) as {
    start_url: string;
    display: string;
    icons: Array<{ src: string; sizes: string; type: string }>;
  };

  it('トップページから standalone で起動する', () => {
    // Given / When / Then
    expect(manifest.start_url).toBe('/');
    expect(manifest.display).toBe('standalone');
  });

  it('インストールに必要な 192px と 512px のアイコンを含む', () => {
    // Given / When
    const sizes = manifest.icons.map(icon => icon.sizes);
    // Then
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
  });

  it.each(manifest.icons)('$src の実サイズが sizes と一致する', icon => {
    // Given
    const filePath = publicFile(icon.src.replace(/^\//, ''));
    // When
    const { width, height, type } = readImageSize(filePath);
    // Then
    expect(`${width}x${height}`).toBe(icon.sizes);
    expect(`image/${type}`).toBe(icon.type);
  });
});
