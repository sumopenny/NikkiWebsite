/** 超时覆盖响应体读取；POST 不自动重试，避免服务端已计数时重复提交。 */
export async function requestLikeCount(method: 'GET' | 'POST', signal: AbortSignal): Promise<number> {
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal.aborted) abort()
  else signal.addEventListener('abort', abort, { once: true })
  const timer = setTimeout(abort, 10000)
  try {
    const response = await fetch('/api/like', {
      method, signal: controller.signal, credentials: 'omit', headers: { accept: 'application/json' }
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json() as { count?: unknown }
    if (typeof data.count !== 'number' || !Number.isSafeInteger(data.count) || data.count < 0) {
      throw new Error('Invalid like count')
    }
    return data.count
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', abort)
  }
}
