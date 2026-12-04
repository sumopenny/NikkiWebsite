// 官网与工具集共用现有 D1 like_counter 的 id=1，不创建或重置数据。
interface Env {
  DB: { prepare(sql: string): { first<T>(): Promise<T | null> } }
}
const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
export async function onRequestGet({ env }: { env: Env }): Promise<Response> {
  const row = await env.DB.prepare('SELECT count FROM like_counter WHERE id = 1').first<{ count: number }>()
  return Response.json({ count: row?.count ?? 0 }, { headers })
}
export async function onRequestPost({ env }: { env: Env }): Promise<Response> {
  const row = await env.DB.prepare(
    'INSERT INTO like_counter (id, count) VALUES (1, 1) ' +
    'ON CONFLICT(id) DO UPDATE SET count = count + 1 RETURNING count'
  ).first<{ count: number }>()
  return Response.json({ count: row?.count ?? 0 }, { headers })
}
export function onRequest(): Response {
  return Response.json({ error: 'method_not_allowed' }, { status: 405, headers: { ...headers, Allow: 'GET, POST' } })
}
