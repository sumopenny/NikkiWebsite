import fs from 'node:fs'
import assert from 'node:assert/strict'

const base = process.env.SITE_BASE_PATH || '/'
const html = fs.readFileSync('dist/index.html', 'utf8')
for (const match of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
  const url = match[1].split(/[?#]/, 1)[0]
  if (url.startsWith('//')) continue
  assert.ok(url.startsWith(base), 'Resource outside deployment base: ' + url)
  assert.ok(fs.existsSync('dist/' + url.slice(base.length)), 'Missing deployed resource: ' + url)
}
assert.ok(html.includes(base + 'assets/'), 'Missing base-aware script')
assert.ok(html.includes(base + 'images/optimized/'), 'Missing base-aware images')
assert.ok(html.includes(base + 'favicon.svg'), 'Missing base-aware favicon')
console.log('Passed deployment base and published HTML resource references.')
