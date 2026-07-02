'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'

export interface ViewTrackingResult {
  success: boolean
  error?: string
  viewCount?: number
}

export async function incrementPostViewCount(postId: string): Promise<ViewTrackingResult> {
  try {
    const payload = await getPayload({ config })

    // Fetch only the views field to minimize data transfer
    const post = await payload.findByID({
      collection: 'blogPosts',
      id: postId,
      select: { views: true },
    })

    if (!post) {
      return {
        success: false,
        error: 'Post not found',
      }
    }

    const newViewCount = (post.views || 0) + 1

    // Update with minimal data, skip validation to avoid errors on legacy posts
    // that may be missing the required countryTags field
    await payload.update({
      collection: 'blogPosts',
      id: postId,
      data: { views: newViewCount },
      context: { skipViewTracking: true, skipValidation: true },
    })

    return {
      success: true,
      viewCount: newViewCount,
    }
  } catch (error) {
    console.error('Error incrementing view count:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function trackPageView(
  postId: string,
  _userAgent?: string,
): Promise<ViewTrackingResult> {
  try {
    return await incrementPostViewCount(postId)
  } catch (error) {
    console.error('Error tracking page view:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
