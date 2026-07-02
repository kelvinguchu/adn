import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const ALLOWED_IMAGE_HOSTS = ['utfs.io', 'ufs.sh', 'b-cdn.net', 'bunnycdn.com']

function isAllowedImageHost(hostname: string): boolean {
  return ALLOWED_IMAGE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get('url')

  if (!rawUrl) {
    return Response.json({ error: 'Missing image URL' }, { status: 400 })
  }

  let target: URL
  try {
    target = new URL(rawUrl)
  } catch {
    return Response.json({ error: 'Invalid image URL' }, { status: 400 })
  }

  if (!['http:', 'https:'].includes(target.protocol) || !isAllowedImageHost(target.hostname)) {
    return Response.json({ error: 'Unsupported image URL' }, { status: 400 })
  }

  const upstream = await fetch(target.toString(), { cache: 'no-store' })
  const contentType = upstream.headers.get('content-type') ?? ''

  if (!upstream.ok) {
    return Response.json({ error: 'Image not found' }, { status: upstream.status })
  }

  if (!contentType.startsWith('image/')) {
    return Response.json({ error: 'Unsupported media type' }, { status: 415 })
  }

  if (!upstream.body) {
    return Response.json({ error: 'Empty image response' }, { status: 502 })
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      'Content-Type': contentType,
      'X-Robots-Tag': 'index, follow',
    },
  })
}
