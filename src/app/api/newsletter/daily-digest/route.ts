import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { upsertDailyDigestCampaign } from '@/lib/newsletter/dailyDigestCampaign'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const UNAUTHORIZED_MESSAGE = 'Invalid or missing cron secret'

const getConfiguredSecret = (): string | undefined =>
  process.env.NEWSLETTER_CRON_SECRET || process.env.CRON_SECRET

const extractSecret = (request: NextRequest): string | null => {
  const headerSecret =
    request.headers.get('x-cron-secret') ||
    request.headers.get('x-api-key') ||
    request.headers.get('x-vercel-signature')

  if (headerSecret) {
    return headerSecret
  }

  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7)
  }

  return request.nextUrl.searchParams.get('secret')
}

const parseBody = async (request: NextRequest): Promise<Record<string, unknown>> => {
  if (request.method !== 'POST') return {}

  const contentLength = request.headers.get('content-length')
  if (!contentLength || Number.parseInt(contentLength, 10) === 0) {
    return {}
  }

  try {
    return (await request.json()) as Record<string, unknown>
  } catch (error) {
    console.warn('Failed to parse daily digest body payload:', error)
    return {}
  }
}

const handleDailyDigest = async (request: NextRequest) => {
  try {
    const configuredSecret = getConfiguredSecret()

    if (!configuredSecret) {
      return NextResponse.json(
        {
          error: 'NEWSLETTER_CRON_SECRET or CRON_SECRET is not configured',
          details: 'Define a cron secret to secure the daily digest endpoint.',
        },
        { status: 500 },
      )
    }

    const providedSecret = extractSecret(request)

    if (!providedSecret || providedSecret !== configuredSecret) {
      return NextResponse.json({ error: UNAUTHORIZED_MESSAGE }, { status: 401 })
    }

    const body = await parseBody(request)
    const dateKey = typeof body.dateKey === 'string' ? body.dateKey : undefined
    const dryRun = Boolean(body.dryRun)
    const sendImmediately = !(body.sendImmediately === false || body.sendNow === false)

    const payload = await getPayload({ config })
    const result = await upsertDailyDigestCampaign(payload, {
      dateKey,
      dryRun,
      sendImmediately,
    })

    const statusCode = result.action === 'skipped' ? 202 : 200
    return NextResponse.json(result, { status: statusCode })
  } catch (error) {
    console.error('Daily digest automation failed:', error)
    return NextResponse.json(
      {
        error: 'Failed to execute daily digest automation',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  return handleDailyDigest(request)
}

export async function POST(request: NextRequest) {
  return handleDailyDigest(request)
}
