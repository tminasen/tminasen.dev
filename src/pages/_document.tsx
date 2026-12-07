import React from 'react';
import Document, {
  Html,
  Main,
  Head,
  NextScript,
} from 'next/document';

export default class MyDocument extends Document {

  render() {
    return (
      <Html lang="ja">
        <Head>
          {/* PWA（MTH-142）: マニフェストとホーム画面用のアイコン・テーマ色 */}
          <link rel="manifest" href="/manifest.webmanifest" />
          <link rel="apple-touch-icon" href="/icons/favicon-180x180.png" />
          <meta name="apple-mobile-web-app-title" content="tminasen.dev" />
          <meta
            name="theme-color"
            content="#2563eb"
            media="(prefers-color-scheme: light)"
          />
          <meta
            name="theme-color"
            content="#1e40af"
            media="(prefers-color-scheme: dark)"
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
