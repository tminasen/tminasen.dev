export const SERVICE_WORKER_PATH = '/sw.js';

type ServiceWorkerHost = {
  serviceWorker?: Pick<ServiceWorkerContainer, 'register'>;
};

/**
 * PWA（MTH-142）用の Service Worker を登録する。
 * 開発中は古いキャッシュで画面が更新されないと困るため、本番ビルドのときだけ登録する。
 * Service Worker に対応していないブラウザでは何もしない。
 * @returns 登録を試みたかどうか
 */
export const registerServiceWorker = (
  host: ServiceWorkerHost,
  isProduction: boolean,
): boolean => {
  if (!isProduction || !host.serviceWorker) return false;
  host.serviceWorker
    .register(SERVICE_WORKER_PATH, { scope: '/' })
    .catch((error: unknown) => {
      console.error('Service Worker の登録に失敗しました', error);
    });
  return true;
};
