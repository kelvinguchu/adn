import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'

type TusErrorLog = {
  error?: {
    message?: string
    stack?: string
    name?: string
  }
  endpoint?: string
  headers?: Record<string, unknown>
  metadata?: Record<string, unknown>
  file?: {
    name?: string
    size?: number
    type?: string
  } | null
  timestamp?: string
}

const redactValue = (value: unknown): unknown => {
  if (typeof value === 'string' && value.length > 500) {
    return `${value.slice(0, 500)}...`
  }
  return value
}

const sanitizePayload = (payload: TusErrorLog): TusErrorLog => ({
  ...payload,
  headers: payload.headers
    ? Object.fromEntries(Object.entries(payload.headers).slice(0, 20))
    : undefined,
  metadata: payload.metadata
    ? Object.fromEntries(Object.entries(payload.metadata).slice(0, 20))
    : undefined,
  file: payload.file
    ? {
        name: payload.file.name,
        size: payload.file.size,
        type: payload.file.type,
      }
    : null,
  error: payload.error
    ? {
        message: redactValue(payload.error.message) as string | undefined,
        stack: redactValue(payload.error.stack) as string | undefined,
        name: payload.error.name,
      }
    : undefined,
})

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json().catch(() => ({}))) as TusErrorLog
    const sanitized = sanitizePayload(payload)
    const clientMeta = {
      ip: request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip') ?? 'unknown',
      userAgent: request.headers.get('user-agent') ?? 'unknown',
    }

    const payloadClient = await getPayload({ config })
    payloadClient.logger.error(
      `[Bunny TUS] ${sanitized.error?.message ?? 'Unknown upload failure'} | ${JSON.stringify({
        ...sanitized,
        ...clientMeta,
      })}`,
    )

    return NextResponse.json({ logged: true })
  } catch (error) {
    console.error('Failed to log Bunny TUS error', error)
    return NextResponse.json({ logged: false }, { status: 500 })
  }
}
