/**
 * Automated test suite for Home Hub & Unified Global Navigation Bar
 */

import assert from 'node:assert';
import fs from 'node:fs';

console.log('--- Running Home Hub & Unified Navbar Test Suite ---');

const pages = ['index.html', 'speedtest.html', 'tutor.html', 'editor.html', 'about.html'];
const homeHtml = fs.readFileSync('index.html', 'utf8');
const homeAppJs = fs.readFileSync('src/home-app.js', 'utf8');

// 1. Zero CORS / file:/// compatibility
console.log('Test 1: Verifying zero CORS on index.html...');
assert.ok(!homeHtml.includes('type="module"'), 'index.html must not use type="module"');
assert.ok(homeHtml.includes('<script src="src/home-app.js"></script>'), 'index.html must load src/home-app.js');
console.log('✓ Zero CORS verified.');

// 2. DOM ID parity for home-app.js
console.log('Test 2: Verifying DOM ID parity between home-app.js and index.html...');
const idMatches = [...homeAppJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)];
const ids = new Set(idMatches.map((m) => m[1]));
for (const id of ids) {
  assert.ok(homeHtml.includes(`id="${id}"`) || homeHtml.includes(`id='${id}'`), `Missing ID in index.html: ${id}`);
}
console.log(`✓ All ${ids.size} DOM IDs verified.`);

// 3. Home hub lists all 3 apps clearly
console.log('Test 3: Verifying Home hub app cards...');
assert.ok(homeHtml.includes('href="speedtest.html"'), 'Home links to Typing Test');
assert.ok(homeHtml.includes('href="tutor.html"'), 'Home links to Learn InScript Tutor');
assert.ok(homeHtml.includes('href="editor.html"'), 'Home links to Kallu Pencil Editor');
assert.ok(homeHtml.includes('href="about.html"'), 'Home links to About page');
console.log('✓ All 3 apps + About linked from Home hub.');

// 4. Unified navbar consistency across all 5 pages
console.log('Test 4: Verifying unified .kp-navbar across all 5 HTML pages...');
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  assert.ok(html.includes('css/ui.css'), `${page} must load css/ui.css`);
  assert.ok(html.includes('class="kp-navbar"'), `${page} must render unified .kp-navbar`);
  assert.ok(html.includes('aria-current="page"'), `${page} must mark the active nav link`);
  assert.ok(html.includes('id="themeToggleBtn"'), `${page} must include shared themeToggleBtn`);
  for (const target of pages) {
    assert.ok(html.includes(`href="${target}"`), `${page} navbar must link to ${target}`);
  }
}
console.log('✓ Unified sticky navbar verified across all 5 pages.');

console.log('\n=======================================');
console.log('ALL HOME HUB & NAVBAR TESTS PASSED!');
console.log('=======================================');
