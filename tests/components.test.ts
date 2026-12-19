import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import FeatureShowcase from '../src/components/FeatureShowcase.vue'
import LikeCounter from '../src/components/LikeCounter.vue'
import { imageSource, imageSrcset } from '../src/imageAssets'
import { showcaseCategories } from '../src/data/showcase'

vi.mock('motion-v', () => ({
  motion: { button: defineComponent({ setup: (_, { slots, attrs }) => () => h('button', attrs, slots.default?.()) }) },
  useMotionValue: () => ({ set() {} }), useSpring: (v: unknown) => v, useTransform: () => 0
}))
const wrappers: { unmount(): void }[] = []
class FakeImage {
  static instances: FakeImage[] = []
  src = ''
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor() { FakeImage.instances.push(this) }
  setAttribute() {}
  removeAttribute() {}
}
beforeEach(() => {
  FakeImage.instances = []
  vi.stubGlobal('Image', FakeImage)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) { this.open = true } })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) {
    this.open = false; this.dispatchEvent(new Event('close'))
  } })
})
afterEach(() => {
  wrappers.splice(0).forEach(w => w.unmount())
  document.body.innerHTML = ''
  document.body.style.overflow = ''
  vi.useRealTimers(); vi.unstubAllGlobals()
})
async function showcase() {
  const wrapper = mount(FeatureShowcase, {
    props: { language: 'zh', reducedMotion: true, preloadReady: false },
    attachTo: document.body
  })
  wrappers.push(wrapper)
  return wrapper
}
it('renders no hidden original; opens with the thumbnail and releases it on close', async () => {
  const wrapper = await showcase()
  expect(document.querySelector('dialog img')).toBeNull()
  expect(FakeImage.instances).toHaveLength(0)
  expect(wrapper.html()).toContain('壁纸与入口') // also exercises test-utils HTML formatting dependencies
  const preview = wrapper.get('.showcase-image-button img')
  Object.defineProperty(preview.element, 'currentSrc', { value: '/thumbnail.webp' })
  await preview.trigger('load')
  await wrapper.get('.showcase-image-button').trigger('click')
  const dialog = document.querySelector('dialog')!
  expect(dialog.open).toBe(true)
  expect(dialog.querySelector('img')!.getAttribute('src')).toBe('/thumbnail.webp')
  FakeImage.instances[0]!.onload!()
  await flushPromises()
  expect(dialog.querySelector('img')!.getAttribute('src')).toBe(imageSource('/images/screenshots/desktop-home.webp'))
  ;(dialog.querySelector('.preview-close') as HTMLButtonElement).click()
  await flushPromises()
  expect(dialog.querySelector('img')).toBeNull()
  expect(document.body.style.overflow).toBe('')
})
it('skips failed originals reactively, retains the displayed image, and retries on reopening', async () => {
  const wrapper = await showcase()
  await wrapper.get('.showcase-image-button img').trigger('load')
  await wrapper.get('.showcase-image-button').trigger('click')
  FakeImage.instances[0]!.onload!(); await flushPromises()
  const dialog = document.querySelector('dialog')!
  for (const view of showcaseCategories[0]!.views.slice(1).filter(view => view.image)) {
    const firstAttempt = FakeImage.instances.length
    ;(dialog.querySelector('.preview-next') as HTMLButtonElement).click()
    await flushPromises()
    expect(FakeImage.instances[firstAttempt]!.src).toBe(imageSource(view.image!))
    FakeImage.instances[firstAttempt]!.onerror!()
    FakeImage.instances[firstAttempt + 1]!.onerror!()
    await flushPromises()
  }
  expect((dialog.querySelector('.preview-next') as HTMLButtonElement).disabled).toBe(true)
  expect(dialog.querySelector('img')!.getAttribute('src')).toBe(imageSource('/images/screenshots/desktop-home.webp'))
  ;(dialog.querySelector('.preview-close') as HTMLButtonElement).click()
  await flushPromises()
  await wrapper.get('.showcase-image-button').trigger('click')
  expect((dialog.querySelector('.preview-next') as HTMLButtonElement).disabled).toBe(false)
})
it('ignores stale navigation after close and allows a failed thumbnail to be revisited', async () => {
  const wrapper = await showcase()
  await wrapper.get('.showcase-image-button img').trigger('error')
  expect(wrapper.find('.showcase-schematic').exists()).toBe(true)
  await wrapper.get('[data-view="character-profile"]').trigger('click')
  await wrapper.get('[data-view="desktop-home"]').trigger('click')
  expect(wrapper.find('.showcase-image-button').exists()).toBe(true)
  await wrapper.get('.showcase-image-button img').trigger('load')
  await wrapper.get('.showcase-image-button').trigger('click')
  const stale = FakeImage.instances[0]!.onload!
  ;(document.querySelector('.preview-close') as HTMLButtonElement).click()
  stale(); await flushPromises()
  expect(document.querySelector('dialog img')).toBeNull()
})

it('shares category order and default view across layouts and keeps the selection on resize', async () => {
  const query = Object.assign(new EventTarget(), { matches: true })
  vi.stubGlobal('matchMedia', () => query)
  const wrapper = await showcase()
  await flushPromises()
  const selected = () => wrapper.get('.showcase-categories .active').attributes('data-category')
  const order = () => wrapper.findAll('[data-category]').map(button => button.attributes('data-category'))
  const initialOrder = order()
  expect(selected()).toBe('desktop')
  expect(wrapper.get('[data-view].active').attributes('data-view')).toBe('desktop-home')
  await wrapper.get('[data-category="album"]').trigger('click')
  query.matches = false
  query.dispatchEvent(new Event('change'))
  await flushPromises()
  expect(order()).toEqual(initialOrder)
  expect(selected()).toBe('album')
})

it('shows the long parameter image only when ready and reuses its thumbnail in the dialog', async () => {
  const wrapper = await showcase()
  await wrapper.get('[data-category="album"]').trigger('click')
  await wrapper.get('[data-view="image-parameters"]').trigger('click')
  expect(wrapper.find('.parameter-panel .showcase-image-loading').exists()).toBe(true)
  expect(wrapper.find('.parameter-panel button').exists()).toBe(false)
  const preview = wrapper.get('.parameter-scroll img')
  Object.defineProperty(preview.element, 'currentSrc', { value: '/parameters-small.webp' })
  await preview.trigger('load')
  await wrapper.get('.parameter-panel button').trigger('click')
  expect(document.querySelector('dialog img')?.getAttribute('src')).toBe('/parameters-small.webp')
})

function likeCounter() {
  const wrapper = mount(LikeCounter, {
    props: { messages: { like: 'Like', likeTooltip: 'Like' } },
    global: { stubs: { LikeDigit: { props: ['digit'], template: '<span>{{ digit }}</span>' } } }
  })
  wrappers.push(wrapper)
  return wrapper
}
const response = (count: unknown) => ({ ok: true, json: async () => ({ count }) })
it('bounds optimistic likes, times out a stalled request and sends the next without retrying POST', async () => {
  vi.useFakeTimers()
  let posts = 0
  const fetcher = vi.fn((_url: string, options: RequestInit) => {
    if (options.method === 'GET') return Promise.resolve(response(42))
    posts++
    if (posts === 1) return new Promise((_resolve, reject) => {
      options.signal!.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    })
    return Promise.resolve(response(42 + posts - 1))
  })
  vi.stubGlobal('fetch', fetcher)
  const wrapper = likeCounter()
  await flushPromises()
  await wrapper.get('button').trigger('click')
  await wrapper.get('button').trigger('click')
  expect(wrapper.get('button').attributes('aria-label')).toBe('Like 44')
  expect(posts).toBe(1)
  await vi.advanceTimersByTimeAsync(10000)
  await flushPromises()
  expect(posts).toBe(2)
  expect(wrapper.get('button').attributes('aria-label')).toBe('Like 43')
})
it('hides invalid initial counts and cancels outstanding work when unmounted', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => response(-1)))
  const invalid = likeCounter(); await flushPromises()
  expect(invalid.find('button').exists()).toBe(false)
  let signal!: AbortSignal
  vi.stubGlobal('fetch', vi.fn((_url: string, options: RequestInit) => {
    signal = options.signal!
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))))
  }))
  const pending = likeCounter()
  pending.unmount(); await flushPromises()
  expect(signal.aborted).toBe(true)
})
it('caps the pending likes and removes queued work on unmount', async () => {
  let posts = 0
  vi.stubGlobal('fetch', vi.fn((_url: string, options: RequestInit) => {
    if (options.method === 'GET') return Promise.resolve(response(42))
    posts++
    return new Promise((_resolve, reject) => options.signal!.addEventListener('abort', () => reject(new Error('aborted'))))
  }))
  const wrapper = likeCounter(); await flushPromises()
  for (let index = 0; index < 55; index++) await wrapper.get('button').trigger('click')
  expect(wrapper.get('button').attributes('aria-label')).toBe('Like 92')
  expect(wrapper.get('button').attributes('disabled')).toBeDefined()
  wrapper.unmount(); await flushPromises()
  expect(posts).toBe(1)
})
it('preserves root/base-aware responsive image resolution', () => {
  const logical = '/images/screenshots/desktop-home.webp'
  const resolved = imageSource(logical)
  expect(imageSource(resolved)).toBe(resolved)
  expect(imageSrcset(resolved)).toContain('960w')
})
