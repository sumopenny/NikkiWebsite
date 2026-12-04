import { afterEach, expect, it, vi } from 'vitest'
import manifest from '../src/data/imageManifest.json'

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })

it.each(['/', '/NikkiWebsite/'])('resolves logical and hashed images exactly once under %s', async base => {
  vi.stubEnv('BASE_URL', base)
  vi.resetModules()
  const assets = await import('../src/imageAssets')
  const logical = Object.keys(manifest)[0] as keyof typeof manifest
  const expected = base + manifest[logical].src.slice(1)
  expect(assets.imageSource(logical)).toBe(expected)
  expect(assets.imageSource(expected)).toBe(expected)
  expect(assets.imageSource('/images/brand-mark.png')).toBe(base + 'images/brand-mark.png')
  expect(assets.imageSource('https://example.com/image.webp')).toBe('https://example.com/image.webp')
  const responsive = Object.keys(manifest).find(key => {
    const entry = manifest[key as keyof typeof manifest]
    return entry.width > entry.smallWidth
  })!
  expect(assets.imageSrcset(assets.imageSource(responsive))).toContain(base + 'images/optimized/')
})
