import { imageSource, setImageRequest } from './imageAssets'

/** 有界图片队列；成功结果复用，失败可再次请求，停止时释放所有等待者。 */
export function createImageQueue(concurrency: number, sizes?: string, timeout = 10000) {
  type Job = { src: string; priority: 'high' | 'low'; resolve: (ok: boolean) => void }
  const requests = new Map<string, Promise<boolean>>()
  const pending: Job[] = []
  const active = new Set<() => void>()
  let stopped = false

  function pump() {
    while (!stopped && active.size < concurrency && pending.length) {
      const job = pending.shift()!
      let attempts = 0
      let image: HTMLImageElement
      let timer: ReturnType<typeof setTimeout>
      let finished = false
      const cleanup = () => {
        clearTimeout(timer)
        if (image) image.onload = image.onerror = null
      }
      const finish = (ok: boolean) => {
        if (finished) return
        finished = true
        cleanup()
        active.delete(cancel)
        if (!ok) requests.delete(job.src)
        job.resolve(ok)
        pump()
      }
      const cancel = () => {
        finish(false)
        image?.removeAttribute('srcset')
        image?.removeAttribute('src')
      }
      const attempt = () => {
        cleanup()
        image = new Image()
        image.setAttribute('fetchpriority', job.priority)
        const fail = () => {
          if (finished) return
          // 单次请求只自动重试一次，避免错误资源无限占用队列。
          cleanup()
          image.removeAttribute('srcset')
          image.removeAttribute('src')
          if (++attempts < 2 && !stopped) attempt()
          else finish(false)
        }
        image.onload = () => {
          // 弹窗使用原尺寸图片，解码后再替换旧图；响应式预热只等待加载。
          if (!sizes && image.decode) void image.decode().then(() => finish(true), fail)
          else finish(true)
        }
        image.onerror = fail
        timer = setTimeout(fail, timeout)
        if (sizes) setImageRequest(image, job.src, sizes)
        else image.src = imageSource(job.src)
      }
      active.add(cancel)
      attempt()
    }
  }

  return {
    request(src: string, priority: 'high' | 'low' = 'low'): Promise<boolean> {
      if (stopped) return Promise.resolve(false)
      const existing = requests.get(src)
      if (existing) return existing
      let resolve!: Job['resolve']
      const promise = new Promise<boolean>(done => { resolve = done })
      requests.set(src, promise)
      const job = { src, priority, resolve }
      if (priority === 'high') pending.unshift(job)
      else pending.push(job)
      pump()
      return promise
    },
    retainPending(sources: Set<string>) {
      for (let index = pending.length - 1; index >= 0; index--) {
        const job = pending[index]!
        if (sources.has(job.src)) continue
        pending.splice(index, 1)
        requests.delete(job.src)
        job.resolve(false)
      }
    },
    stop() {
      stopped = true
      for (const cancel of [...active]) cancel()
      for (const job of pending.splice(0)) job.resolve(false)
      requests.clear()
    }
  }
}
