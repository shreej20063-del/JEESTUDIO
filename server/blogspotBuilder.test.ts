import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBloggerThemeXml,
  buildBlogspotEmbedJs,
  extractBuiltAssetEntries,
} from './blogspotBuilder.ts';

test('extractBuiltAssetEntries parses Vite stylesheet and module script tags', () => {
  const html = `
    <head>
      <link rel="stylesheet" crossorigin href="/assets/index-abc123.css">
    </head>
    <body>
      <script type="module" crossorigin src="/assets/index-xyz789.js"></script>
    </body>
  `;
  const parsed = extractBuiltAssetEntries(html);
  assert.deepEqual(parsed.styles, ['/assets/index-abc123.css']);
  assert.deepEqual(parsed.scripts, ['/assets/index-xyz789.js']);
});

test('buildBlogspotEmbedJs sets Blogspot host mode and API base origin', () => {
  const js = buildBlogspotEmbedJs('https://jeestudio.run.app/', {
    styles: ['/assets/app.css'],
    scripts: ['/assets/app.js'],
  });
  assert.ok(js.includes('window.__JEESTUDIO_API_BASE__ = "https://jeestudio.run.app"'));
  assert.ok(js.includes("window.__JEESTUDIO_HOST_MODE__ = 'blogspot'"));
  assert.ok(js.includes('https://jeestudio.run.app/assets/app.css'));
  assert.ok(js.includes('https://jeestudio.run.app/assets/app.js'));
});

test('buildBloggerThemeXml emits valid Blogger XML with AdSense slots and embed loader', () => {
  const xml = buildBloggerThemeXml('https://jeestudio.run.app/');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8" ?>'));
  assert.ok(xml.includes("<b:section id='adsense-top'"));
  assert.ok(xml.includes("<b:section id='adsense-bottom'"));
  assert.ok(xml.includes("<b:section id='main'"));
  assert.ok(xml.includes("src='https://jeestudio.run.app/blogspot-embed.js'"));
});
