import React, { useEffect } from 'react';
import '../index.css';
import '../styles/highlight/shiki.css';
import { AppProps } from 'next/app';
import { HeadComponent } from '../components/HeadComponent';
import { registerServiceWorker } from '../libraries/serviceWorker';

export default function MyApp({ Component, pageProps }: AppProps) {
  useEffect(() => {
    registerServiceWorker(navigator, process.env.NODE_ENV === 'production');
  }, []);

  const hasCanonical = Boolean(pageProps.articleMetaData?.path || pageProps.path);
  return (
    <>
      {hasCanonical && (
        <HeadComponent
          title={pageProps.articleMetaData?.title || pageProps.title}
          ogpImage={pageProps.articleMetaData?.ogpImage}
          additionalMetaData={undefined}
          description={undefined}
          canonicalPath={pageProps.articleMetaData?.path || pageProps.path}
          ogType={pageProps.ogType}
        />
      )}
      <Component {...pageProps} />
    </>
  );
}
