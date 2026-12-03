# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pages.spec.ts >> Visual regression >> T7: tags page should match screenshot in SP dark mode
- Location: tests/visual-regression/pages.spec.ts:169:9

# Error details

```
Error: diffRatio (0.003846521183852518) exceeded threshold (0.001) for T7

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0.001
Received:    0.003846521183852518
```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e3]:
    - link "本文へスキップ" [ref=f1e4] [cursor=pointer]:
      - /url: "#main-content"
    - banner [ref=f1e5]:
      - paragraph [ref=f1e6]:
        - link "水無瀬のプログラミング日記" [ref=f1e7] [cursor=pointer]:
          - /url: /
      - navigation "グローバルメニュー" [ref=f1e8]:
        - list [ref=f1e9]:
          - listitem [ref=f1e10]:
            - link "タグ" [ref=f1e11] [cursor=pointer]:
              - /url: /tags
          - listitem [ref=f1e12]:
            - link "RSS" [ref=f1e13] [cursor=pointer]:
              - /url: /rss/feed.xml
    - main [ref=f1e15]:
      - generic [ref=f1e16]:
        - heading "タグ一覧" [level=1] [ref=f1e17]
        - list [ref=f1e18]:
          - listitem [ref=f1e19]:
            - link "Angular 7" [ref=f1e20] [cursor=pointer]:
              - /url: /tags/Angular
          - listitem [ref=f1e21]:
            - link "React 7" [ref=f1e22] [cursor=pointer]:
              - /url: /tags/React
          - listitem [ref=f1e23]:
            - link "生成AI 4" [ref=f1e24] [cursor=pointer]:
              - /url: /tags/%E7%94%9F%E6%88%90AI
          - listitem [ref=f1e25]:
            - link "Next.js 4" [ref=f1e26] [cursor=pointer]:
              - /url: /tags/Next.js
          - listitem [ref=f1e27]:
            - link "Rust 3" [ref=f1e28] [cursor=pointer]:
              - /url: /tags/Rust
          - listitem [ref=f1e29]:
            - link "Firebase 3" [ref=f1e30] [cursor=pointer]:
              - /url: /tags/Firebase
          - listitem [ref=f1e31]:
            - link "作業ログ 2" [ref=f1e32] [cursor=pointer]:
              - /url: /tags/%E4%BD%9C%E6%A5%AD%E3%83%AD%E3%82%B0
          - listitem [ref=f1e33]:
            - link "TypeScript 2" [ref=f1e34] [cursor=pointer]:
              - /url: /tags/TypeScript
          - listitem [ref=f1e35]:
            - link "VSCode 1" [ref=f1e36] [cursor=pointer]:
              - /url: /tags/VSCode
          - listitem [ref=f1e37]:
            - link "JavaScript 1" [ref=f1e38] [cursor=pointer]:
              - /url: /tags/JavaScript
          - listitem [ref=f1e39]:
            - link "NestJS 1" [ref=f1e40] [cursor=pointer]:
              - /url: /tags/NestJS
          - listitem [ref=f1e41]:
            - link "Scully 1" [ref=f1e42] [cursor=pointer]:
              - /url: /tags/Scully
          - listitem [ref=f1e43]:
            - link "vue 1" [ref=f1e44] [cursor=pointer]:
              - /url: /tags/vue
    - contentinfo [ref=f1e45]:
      - list [ref=f1e46]:
        - listitem [ref=f1e47]:
          - link "RSS" [ref=f1e48] [cursor=pointer]:
            - /url: /rss/feed.xml
        - listitem [ref=f1e49]:
          - link "GitHub" [ref=f1e50] [cursor=pointer]:
            - /url: https://github.com/tminasen/
        - listitem [ref=f1e51]:
          - link "X" [ref=f1e52] [cursor=pointer]:
            - /url: https://x.com/tminasen
        - listitem [ref=f1e53]:
          - link "llms.txt" [ref=f1e54] [cursor=pointer]:
            - /url: /llms.txt
      - generic [ref=f1e55]: © 2026 tminasen ・ This site uses Google Analytics.
  - alert [ref=f1e56]
```

# Test source

```ts
  130 |   {
  131 |     id: 'T13',
  132 |     description: 'article page should match screenshot in SP light mode',
  133 |     project: 'sp',
  134 |     colorScheme: 'light',
  135 |     pagePath: '/blog/20200520',
  136 |     artifactName: 'article-sp-light',
  137 |   },
  138 |   {
  139 |     id: 'T14',
  140 |     description: 'article page should match screenshot in PC light mode',
  141 |     project: 'pc',
  142 |     colorScheme: 'light',
  143 |     pagePath: '/blog/20200520',
  144 |     artifactName: 'article-pc-light',
  145 |   },
  146 |   {
  147 |     id: 'T15',
  148 |     description: 'article page should match screenshot in SP dark mode',
  149 |     project: 'sp',
  150 |     colorScheme: 'dark',
  151 |     pagePath: '/blog/20200520',
  152 |     artifactName: 'article-sp-dark',
  153 |   },
  154 |   {
  155 |     id: 'T16',
  156 |     description: 'article page should match screenshot in PC dark mode',
  157 |     project: 'pc',
  158 |     colorScheme: 'dark',
  159 |     pagePath: '/blog/20200520',
  160 |     artifactName: 'article-pc-dark',
  161 |   },
  162 | ];
  163 | 
  164 | const DEFAULT_MAX_DIFF_RATIO = 0.001;
  165 | const previewBaseUrl = getPreviewBaseUrl();
  166 | 
  167 | test.describe('Visual regression', () => {
  168 |   for (const visualCase of cases) {
  169 |     test(`${visualCase.id}: ${visualCase.description}`, async ({ page }, testInfo) => {
  170 |       test.skip(
  171 |         testInfo.project.name !== visualCase.project,
  172 |         `${visualCase.id} is ${visualCase.project.toUpperCase()} only`,
  173 |       );
  174 | 
  175 |       if (previewBaseUrl.source === 'fallback-production') {
  176 |         testInfo.annotations.push({
  177 |           type: 'warning',
  178 |           description:
  179 |             'VERCEL_PREVIEW_URL is not set. Comparing production against production.',
  180 |         });
  181 |       }
  182 | 
  183 |       const productionUrl = buildPageUrl(PRODUCTION_BASE_URL, visualCase.pagePath);
  184 |       const previewUrl = buildPageUrl(previewBaseUrl.url, visualCase.pagePath);
  185 |       const productionPath = path.join(
  186 |         'test-results',
  187 |         'production',
  188 |         `${visualCase.artifactName}.png`,
  189 |       );
  190 |       const previewPath = path.join(
  191 |         'test-results',
  192 |         'preview',
  193 |         `${visualCase.artifactName}.png`,
  194 |       );
  195 |       const diffPath = path.join(
  196 |         'test-results',
  197 |         'diff',
  198 |         `${visualCase.artifactName}.png`,
  199 |       );
  200 |       const reportPath = path.join(
  201 |         'test-results',
  202 |         'diff',
  203 |         `${visualCase.artifactName}.json`,
  204 |       );
  205 |       const threshold = visualCase.maxDiffRatio ?? DEFAULT_MAX_DIFF_RATIO;
  206 | 
  207 |       await skipVercelToolbar(page, previewBaseUrl.url);
  208 |       await takeScreenshot(page, {
  209 |         url: productionUrl,
  210 |         colorScheme: visualCase.colorScheme,
  211 |         outputPath: productionPath,
  212 |       });
  213 |       await takeScreenshot(page, {
  214 |         url: previewUrl,
  215 |         colorScheme: visualCase.colorScheme,
  216 |         outputPath: previewPath,
  217 |       });
  218 | 
  219 |       const result = await compareScreenshots({
  220 |         productionPath,
  221 |         previewPath,
  222 |         diffPath,
  223 |         reportPath,
  224 |         comparisonThreshold: threshold,
  225 |       });
  226 | 
  227 |       expect(
  228 |         result.diffRatio,
  229 |         `diffRatio (${result.diffRatio}) exceeded threshold (${threshold}) for ${visualCase.id}`,
> 230 |       ).toBeLessThanOrEqual(threshold);
      |         ^ Error: diffRatio (0.003846521183852518) exceeded threshold (0.001) for T7
  231 |     });
  232 |   }
  233 | });
  234 | 
```