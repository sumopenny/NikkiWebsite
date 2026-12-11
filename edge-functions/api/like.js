const upstreamUrl = 'https://nikki3.pages.dev/api/like'
const headers = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
}

export async function onRequest({ request }) {
  const { method } = request
  if (method !== 'GET' && method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, {
      status: 405,
      headers: { ...headers, Allow: 'GET, POST' },
    })
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method,
      headers: { accept: 'application/json' },
      redirect: 'error',
    })
    if (upstream.ok && upstream.headers.get('content-type')?.includes('application/json')) {
      return new Response(await upstream.text(), { status: upstream.status, headers })
    }
  } catch {
    // A POST may already have updated D1 even if its response was lost.
  }

  return Response.json({ error: 'like_upstream_unavailable' }, { status: 502, headers })
}
