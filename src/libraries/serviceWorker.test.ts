import { describe, expect, it, vi } from 'vitest';
import { registerServiceWorker } from './serviceWorker';

describe('serviceWorker.ts', () => {
  describe('registerServiceWorker', () => {
    it('本番ビルドでは /sw.js をサイト全体のスコープで登録する', () => {
      // Given
      const register = vi.fn().mockResolvedValue({});
      // When
      const result = registerServiceWorker({ serviceWorker: { register } }, true);
      // Then
      expect(result).toBe(true);
      expect(register).toHaveBeenCalledWith('/sw.js', { scope: '/' });
    });

    it('本番ビルドでなければ登録しない', () => {
      // Given
      const register = vi.fn().mockResolvedValue({});
      // When
      const result = registerServiceWorker({ serviceWorker: { register } }, false);
      // Then
      expect(result).toBe(false);
      expect(register).not.toHaveBeenCalled();
    });

    it('Service Worker に対応していないブラウザでは何もしない', () => {
      // Given
      const host = {};
      // When
      const result = registerServiceWorker(host, true);
      // Then
      expect(result).toBe(false);
    });

    it('登録に失敗しても例外を投げずにエラーを記録する', async () => {
      // Given
      const error = new Error('failed');
      const register = vi.fn().mockRejectedValue(error);
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      // When
      registerServiceWorker({ serviceWorker: { register } }, true);
      await vi.waitFor(() => expect(consoleError).toHaveBeenCalled());
      // Then
      expect(consoleError).toHaveBeenCalledWith(
        'Service Worker の登録に失敗しました',
        error,
      );
      consoleError.mockRestore();
    });
  });
});
