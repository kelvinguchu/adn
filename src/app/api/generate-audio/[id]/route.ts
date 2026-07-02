import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { generateAudioForPost } from '../../../../components/audio/audioUtils'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const AUDIO_GENERATION_TIMEOUT = 55 * 1000

const isAdminUser = (user: { roles?: string[] | null } | null | undefined): boolean => {
  return Boolean(user?.roles?.includes('admin'))
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const startTime = Date.now()
  let timeoutId: NodeJS.Timeout | null = null

  try {
    const { id } = await params
    const payload = await getPayload({ config })
    const authResult = await payload.auth({ headers: request.headers })

    if (!authResult.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    if (!isAdminUser(authResult.user)) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(
          new Error(`Audio generation timed out after ${AUDIO_GENERATION_TIMEOUT / 1000} seconds`),
        )
      }, AUDIO_GENERATION_TIMEOUT)
    })

    const post = await payload.findByID({
      collection: 'blogPosts',
      id,
      depth: 0,
    })

    if (!post) {
      console.log(`❌ [AUDIO API] Post not found with ID: ${id}`)
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    const audioUrl = await Promise.race([
      generateAudioForPost({
        id: post.id,
        name: post.name,
        slug: post.slug,
        layout: post.layout ?? undefined,
        audioUrl: post.audioUrl ?? undefined,
      }),
      timeoutPromise,
    ])

    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }

    const duration = Date.now() - startTime

    if (audioUrl) {
      await payload.update({
        collection: 'blogPosts',
        id: post.id,
        data: { audioUrl },
        context: {
          triggerAfterChange: false,
        },
      })

      return NextResponse.json({
        success: true,
        audioUrl,
        postId: id,
        postName: post.name,
        duration: duration,
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'No audio generated - post may not have sufficient content',
        postId: id,
        duration: duration,
      })
    }
  } catch (error) {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    const duration = Date.now() - startTime

    let errorMessage = 'Unknown error'
    let statusCode = 500

    if (error instanceof Error) {
      errorMessage = error.message

      if (error.message.includes('timed out')) {
        statusCode = 408
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        duration: duration,
      },
      { status: statusCode },
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST from an authenticated admin session.' },
    { status: 405, headers: { Allow: 'POST' } },
  )
}
