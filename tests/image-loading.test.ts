import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, onMounted, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createImageQueue } from '../src/imageQueue'
import { useHeroCarousel, type Theme } from '../src/composables/useHeroCarousel'
import { useGallery } from '../src/composables/useGallery'
import { screenshotSources } from '../src/screenshotPreload'
import { showcaseCategories } from '../src/data/showcase'

vi.mock('../src/imageAssets', () => ({
  hasImage: (src: string) => !src.includes('/hero/') || /\/(1|2|3|11|12)\.webp$/.test(src),
  imageSource: (src: string) => src,
  setImageRequest: (image: HTMLImageElement, src: string) => { image.src = src }
}))

class FakeImage {
  static instances: FakeImage[] = []
  src = ''
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor() { FakeImage.instances.push(this) }
  setAttribute() {}
  removeAttribute() {}
}
const wrappers: { unmount(): void }[] = []
beforeEach(() => { vi.useFakeTimers(); FakeImage.instances = []; vi.stubGlobal('Image', FakeImage) })
afterEach(() => { wrappers.splice(0).forEach(w => w.unmount()); vi.useRealTimers(); vi.unstubAllGlobals() })

describe('image queue', () => {
  it('deduplicates, bounds concurrency and continues after failure', async () => {
    const queue = createImageQueue(2)
    const first = queue.request('a')
    expect(queue.request('a')).toBe(first)
    const second = queue.request('b')
    const third = queue.request('c')
    expect(FakeImage.instances).toHaveLength(2)
    FakeImage.instances[0]!.onerror!()
    FakeImage.instances[2]!.onerror!()
    expect(await first).toBe(false)
    expect(FakeImage.instances[3]!.src).toBe('c')
    FakeImage.instances[1]!.onload!()
    FakeImage.instances[3]!.onload!()
    expect(await second).toBe(true)
    expect(await third).toBe(true)
    expect(queue.request('b')).toBe(second)
    const retry = queue.request('a')
    FakeImage.instances.at(-1)!.onload!()
    expect(await retry).toBe(true)
    queue.stop()
  })
  it('times out with one retry, and stop releases active and queued work', async () => {
    const queue = createImageQueue(1, undefined, 100)
    const result = queue.request('a')
    await vi.advanceTimersByTimeAsync(200)
    expect(await result).toBe(false)
    expect(FakeImage.instances).toHaveLength(2)
    const pending = [queue.request('b'), queue.request('c')]
    const stale = FakeImage.instances.at(-1)!.onload!
    queue.stop()
    expect(await Promise.all(pending)).toEqual([false, false])
    stale()
    expect(await queue.request('d')).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
  it('drops queued screenshots outside the current network policy without cancelling active work', async () => {
    const queue = createImageQueue(1)
    const first = queue.request('active')
    const removed = queue.request('other-category')
    const retained = queue.request('current-category')
    queue.retainPending(new Set(['current-category']))
    expect(await removed).toBe(false)
    FakeImage.instances[0]!.onload!()
    expect(await first).toBe(true)
    expect(FakeImage.instances[1]!.src).toBe('current-category')
    FakeImage.instances[1]!.onload!()
    expect(await retained).toBe(true)
    queue.stop()
  })
})

function heroHarness(savedTheme?: Theme) {
  const theme = ref<Theme>('light')
  const play = ref(true)
  let hero!: ReturnType<typeof useHeroCarousel>
  const wrapper = mount(defineComponent({ setup() {
    hero = useHeroCarousel(theme, play)
    if (savedTheme) onMounted(() => { theme.value = savedTheme })
    return () => null
  } }))
  wrappers.push(wrapper)
  return { theme, play, get hero() { return hero } }
}
const loadedEvent = (src: string) => ({ target: { getAttribute: () => src } }) as unknown as Event

describe('hero carousel with Vue lifecycle and watchers', () => {
  it('restores the theme before loading and never starts a group twice', async () => {
    const h = heroHarness('dark')
    await nextTick()
    expect(FakeImage.instances.map(i => i.src)).toEqual(['/images/hero/11.webp', '/images/hero/12.webp'])
    h.theme.value = 'light'; await nextTick()
    h.theme.value = 'dark'; await nextTick()
    expect(FakeImage.instances.filter(i => i.src === '/images/hero/11.webp')).toHaveLength(1)
  })
  it('returns to a loaded theme with a visible first image and no new requests', async () => {
    const h = heroHarness()
    await nextTick()
    for (let i = 0; i < 3; i++) { FakeImage.instances[i]!.onload!(); await flushPromises() }
    h.theme.value = 'dark'; await nextTick()
    FakeImage.instances[3]!.onload!(); FakeImage.instances[4]!.onload!()
    await flushPromises()
    expect(h.hero.current.value).toBe('/images/hero/11.webp')
    h.theme.value = 'light'; await nextTick()
    expect(h.hero.current.value).toBe('/images/hero/1.webp')
    h.theme.value = 'dark'; await nextTick()
    expect(h.hero.current.value).toBe('/images/hero/11.webp')
    expect(FakeImage.instances).toHaveLength(5)
  })
  it('releases the second image when the first fails, without waiting for later images', async () => {
    const h = heroHarness()
    await nextTick()
    FakeImage.instances[1]!.onload!()
    await flushPromises()
    expect(h.hero.ready.value).toBe(false)
    FakeImage.instances[0]!.onerror!()
    FakeImage.instances.at(-1)!.onerror!()
    await flushPromises()
    expect(h.hero.ready.value).toBe(true)
    expect(h.hero.current.value).toBe('/images/hero/2.webp')
    expect(h.hero.indexTotal.value).toBe('01')
  })
  it('ignores stale photo errors and skips a failed current image', async () => {
    const h = heroHarness()
    h.play.value = false
    await nextTick()
    for (let i = 0; i < 3; i++) { FakeImage.instances[i]!.onload!(); await flushPromises() }
    h.hero.fail(loadedEvent('/images/hero/3.webp'))
    await nextTick()
    expect(h.hero.indexTotal.value).toBe('03')
    h.hero.fail(loadedEvent('/images/hero/1.webp'))
    await nextTick()
    expect(h.hero.indexTotal.value).toBe('02')
    expect(h.hero.current.value).toBe('/images/hero/2.webp')
  })
  it('uses the displayed-image deadline, advances on late readiness, and pauses cleanly', async () => {
    const h = heroHarness()
    await nextTick()
    FakeImage.instances[0]!.onload!()
    await flushPromises()
    h.hero.imageLoaded(loadedEvent('/images/hero/1.webp'))
    await nextTick()
    await vi.advanceTimersByTimeAsync(2000)
    expect(h.hero.current.value).toBe('/images/hero/1.webp')
    FakeImage.instances[1]!.onload!()
    await flushPromises()
    expect(h.hero.current.value).toBe('/images/hero/2.webp')
    h.hero.imageLoaded(loadedEvent('/images/hero/1.webp'))
    await vi.advanceTimersByTimeAsync(2000)
    expect(h.hero.current.value).toBe('/images/hero/2.webp')
    h.hero.imageLoaded(loadedEvent('/images/hero/2.webp'))
    h.play.value = false; await nextTick()
    await vi.advanceTimersByTimeAsync(3000)
    h.play.value = true; await nextTick()
    await vi.advanceTimersByTimeAsync(1999)
    expect(h.hero.current.value).toBe('/images/hero/2.webp')
    await vi.advanceTimersByTimeAsync(1)
    expect(h.hero.current.value).toBe('/images/hero/1.webp')
  })
})

it('keeps ten gallery slots, defers loading, uses a five-image window and pauses playback', async () => {
  const play = ref(true)
  let gallery!: ReturnType<typeof useGallery>
  const wrapper = mount(defineComponent({ setup() { gallery = useGallery(play); return () => null } }))
  wrappers.push(wrapper)
  expect(gallery.slideCount).toBe(10)
  expect(FakeImage.instances).toHaveLength(0)
  gallery.startLoading()
  for (let i = 0; i < 5; i++) { FakeImage.instances[i]!.onload!(); await flushPromises() }
  expect(Object.keys(gallery.available.value)).toHaveLength(5)
  expect(FakeImage.instances).toHaveLength(5)
  await vi.advanceTimersByTimeAsync(2000)
  expect(gallery.index.value).toBe(1)
  play.value = false; await nextTick()
  await vi.advanceTimersByTimeAsync(5000)
  expect(gallery.index.value).toBe(1)
  gallery.setByUser(-1)
  expect(gallery.index.value).toBe(9)
})

it('preloads category defaults before remaining screenshots, without duplicates', () => {
  const current = showcaseCategories[0]!.views[0]!.image
  const images = screenshotSources(showcaseCategories, current)
  const defaults = showcaseCategories.slice(1).map(c => c.views[0]!.image).filter(Boolean)
  expect(images.slice(0, defaults.length)).toEqual(defaults)
  expect(new Set(images).size).toBe(images.length)
  expect(images).not.toContain(current)
  const slow = screenshotSources([showcaseCategories[0]!], current)
  expect(slow).toEqual(showcaseCategories[0]!.views.slice(1).map(v => v.image).filter(Boolean))
  expect(images).not.toContain(null)
})
