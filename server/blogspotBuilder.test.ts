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

test('buildBlogspotEmbedJs sets Blogspot host mode, favicon, and API base origin', () => {
  const js = buildBlogspotEmbedJs('https://jeestudio.onrender.com/', {
    styles: ['/assets/app.css'],
    scripts: ['/assets/app.js'],
  });
  assert.ok(js.includes('window.__JEESTUDIO_API_BASE__ = "https://jeestudio.onrender.com"'));
  assert.ok(js.includes("window.__JEESTUDIO_HOST_MODE__ = 'blogspot'"));
  assert.ok(js.includes('https://jeestudio.onrender.com/assets/aistudio/Favicon_4ba78456.png'));
  assert.ok(js.includes('https://jeestudio.onrender.com/assets/app.css'));
  assert.ok(js.includes('https://jeestudio.onrender.com/assets/app.js'));
});

test('buildBloggerThemeXml emits valid Blogger XML with AdSense slots, favicon, and embed loader', () => {
  const xml = buildBloggerThemeXml('https://jeestudio.onrender.com/');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8" ?>'));
  assert.ok(xml.includes('https://jeestudio.onrender.com/assets/aistudio/Favicon_4ba78456.png'));
  assert.ok(xml.includes("<b:section id='adsense-top'"));
  assert.ok(xml.includes("<b:section id='adsense-bottom'"));
  assert.ok(xml.includes("<b:section id='main'"));
  assert.ok(xml.includes("src='https://jeestudio.onrender.com/blogspot-embed.js'"));
});
