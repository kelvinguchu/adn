import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { User } from '@/payload-types'

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json({ error: 'Video ID is required' }, { status: 400 })
    }

    const payload = await getPayload({ config })

    // Get authenticated user from the request
    const { user } = await payload.auth({ headers: request.headers })

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Get current video
    const video = await payload.findByID({
      collection: 'headlineVideos',
      id,
    })

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    // Get user's current liked videos
    const currentUser = (await payload.findByID({
      collection: 'users',
      id: user.id,
    })) as User

    const likedVideos = (currentUser.likedVideos || []).map((v) =>
      typeof v === 'string' ? v : v.id,
    )

    // Toggle like
    const isLiked = likedVideos.includes(id)
    const updatedLikedVideos = isLiked
      ? likedVideos.filter((videoId) => videoId !== id)
      : [...likedVideos, id]

    // Update user's liked videos
    await payload.update({
      collection: 'users',
      id: user.id,
      data: {
        likedVideos: updatedLikedVideos,
      },
    })

    // Update video's like count
    const currentLikes = (video.likes as number) || 0
    const newLikeCount = isLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1

    await payload.update({
      collection: 'headlineVideos',
      id,
      data: {
        likes: newLikeCount,
      },
    })

    return NextResponse.json({
      success: true,
      liked: !isLiked,
      likeCount: newLikeCount,
    })
  } catch (error) {
    console.error('Error toggling like:', error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to toggle like',
      },
      { status: 500 },
    )
  }
}
