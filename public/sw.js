// tminasen.dev の Service Worker（MTH-142）
// 記事はデプロイのたびに増えるため、ページとデータは network-first で最新を優先し、
// オフラインのときだけキャッシュを返す。ハッシュ付きの /_next/static は cache-first。
// キャッシュの中身の形を変えたときは VERSION を上げる（古いキャッシュは activate で消える）。
const VERSION = 'v1';
const PAGE_CACHE = `pages-${VERSION}`;
const STATIC_CACHE = `static-${VERSION}`;
const IMAGE_CACHE = `images-${VERSION}`;
const CURRENT_CACHES = [PAGE_CACHE, STATIC_CACHE, IMAGE_CACHE];

// キャッシュが際限なく増えないよう、種類ごとに上限を設ける（古い順に消す）
const MAX_ENTRIES = {
  [PAGE_CACHE]: 100,
  [STATIC_CACHE]: 200,
  [IMAGE_CACHE]: 200,
};

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(PAGE_CACHE)
      .then(cache => cache.add('/'))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => !CURRENT_CACHES.includes(key))
            .map(key => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Google Analytics などの外部リクエストには触らない
  if (url.origin !== self.location.origin) return;

  if (
    request.mode === 'navigate' ||
    url.pathname.startsWith('/_next/data/') ||
    url.pathname.startsWith('/articles/')
  ) {
    event.respondWith(networkFirst(request, PAGE_CACHE));
    return;
  }
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }
  if (url.pathname.startsWith('/images/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(staleWhileRevalidate(event, IMAGE_CACHE));
  }
  // それ以外（RSS・sitemap・llms.txt など）はブラウザに任せる
});

// 正常な同一オリジンの応答だけをキャッシュする（リダイレクトやエラーは入れない）
const isCacheable = response =>
  response.ok && response.type === 'basic' && !response.redirected;

const put = async (cacheName, request, response) => {
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
  const keys = await cache.keys();
  const overflow = keys.length - MAX_ENTRIES[cacheName];
  for (let i = 0; i < overflow; i += 1) {
    await cache.delete(keys[i]);
  }
};

const networkFirst = async (request, cacheName) => {
  try {
    const response = await fetch(request);
    if (isCacheable(response)) {
      await put(cacheName, request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    throw error;
  }
};

const cacheFirst = async (request, cacheName) => {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (isCacheable(response)) {
    await put(cacheName, request, response.clone());
  }
  return response;
};

const staleWhileRevalidate = async (event, cacheName) => {
  const { request } = event;
  const cached = await caches.match(request);
  const update = fetch(request).then(async response => {
    if (isCacheable(response)) {
      await put(cacheName, request, response.clone());
    }
    return response;
  });
  if (cached) {
    // 裏で取り直し、失敗しても表示中のキャッシュはそのまま使う
    event.waitUntil(update.catch(() => undefined));
    return cached;
  }
  return update;
};
