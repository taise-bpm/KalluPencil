/**
 * Automated test suite for About & Developer Info Page
 */

import assert from 'node:assert';
import fs from 'node:fs';

console.log('--- Running About Page Test Suite ---');

const aboutHtml = fs.readFileSync('about.html', 'utf8');
const aboutAppJs = fs.readFileSync('src/about-app.js', 'utf8');
const otherAppsRaw = fs.readFileSync('data/other-apps.json', 'utf8');

// 1. Zero CORS / file:/// compatibility
console.log('Test 1: Verifying zero CORS / file:/// protocol compatibility...');
assert.ok(!aboutHtml.includes('type="module"'), 'about.html must not use type="module"');
assert.ok(aboutHtml.includes('<script src="src/about-app.js"></script>'), 'about.html must load src/about-app.js');
console.log('✓ Zero CORS verified.');

// 2. DOM ID parity
console.log('Test 2: Verifying DOM ID parity between about-app.js and about.html...');
const idMatches = [...aboutAppJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)];
const ids = new Set(idMatches.map((m) => m[1]));
for (const id of ids) {
  assert.ok(aboutHtml.includes(`id="${id}"`) || aboutHtml.includes(`id='${id}'`), `Missing ID in about.html: ${id}`);
}
console.log(`✓ All ${ids.size} DOM IDs verified.`);

// 3. Required links and Buy Me a Coffee widget
console.log('Test 3: Verifying GitHub, Taise.in, and Buy Me a Coffee support links...');
assert.ok(aboutHtml.includes('https://github.com/taise-bpm/KalluPencil.git'), 'Includes clone URL');
assert.ok(aboutHtml.includes('https://buymeacoffee.com/taise'), 'Includes Buy Me a Coffee URL');
assert.ok(aboutHtml.includes('data-text="Buy me a Biriyani"'), 'Includes BMC Biriyani widget text');
assert.ok(aboutHtml.includes('data-slug="taise"'), 'Includes BMC slug');
assert.ok(aboutHtml.includes('https://taise.in'), 'Includes taise.in link');
assert.ok(aboutHtml.includes('Google Gemini Antigravity AI Editor'), 'Credits Antigravity AI Editor');
console.log('✓ All developer & support content verified.');

// 4. Validate data/other-apps.json structure
console.log('Test 4: Validating data/other-apps.json...');
const otherApps = JSON.parse(otherAppsRaw);
assert.ok(Array.isArray(otherApps) && otherApps.length >= 1, 'other-apps.json must be a non-empty array');
assert.ok(otherApps.some((a) => a.url === 'https://tamil.taise.in/'), 'Includes https://tamil.taise.in/');
for (const app of otherApps) {
  assert.ok(app.id && app.name && app.description && app.url, `App entry missing required fields: ${JSON.stringify(app)}`);
  assert.ok(/^https?:\/\//.test(app.url), `Invalid URL in other-apps.json: ${app.url}`);
}
console.log(`✓ Validated ${otherApps.length} app entry/entries in data/other-apps.json.`);

console.log('\n=======================================');
console.log('ALL ABOUT PAGE TESTS PASSED!');
console.log('=======================================');
