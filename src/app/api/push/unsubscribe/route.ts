import { NextRequest, NextResponse } from 'next/server'
import { unsubscribeUser, type PushSubscriptionData } from '@/lib/push-notifications'

export const dynamic = 'force-dynamic'

function isPushSubscriptionData(value: unknown): value is PushSubscriptionData {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<PushSubscriptionData>
  return (
    typeof candidate.endpoint === 'string' &&
    Boolean(candidate.endpoint) &&
    typeof candidate.keys?.p256dh === 'string' &&
    Boolean(candidate.keys.p256dh) &&
    typeof candidate.keys?.auth === 'string' &&
    Boolean(candidate.keys.auth)
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as unknown
    if (!isPushSubscriptionData(body)) {
      return NextResponse.json({ success: false, error: 'Invalid push subscription' }, { status: 400 })
    }

    const result = await unsubscribeUser(body)
    return NextResponse.json(result, { status: result.success ? 200 : 500 })
  } catch (error) {
    console.error('Push unsubscribe route failed:', error)
    return NextResponse.json({ success: false, error: 'Failed to unsubscribe user' }, { status: 500 })
  }
}
