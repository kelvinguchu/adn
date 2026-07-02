'use client'

import { useEffect, useRef } from 'react'
import { trackPageView } from '@/lib/analytics'

interface ArticlePageTrackerProps {
  postId: string
}

export const ArticlePageTracker: React.FC<ArticlePageTrackerProps> = ({ postId }) => {
  const lastTrackedPostId = useRef<string | null>(null)

  useEffect(() => {
    if (postId && lastTrackedPostId.current !== postId) {
      const trackView = async () => {
        try {
          const userAgent = globalThis.navigator?.userAgent
          const result = await trackPageView(postId, userAgent)

          if (result.success) {
            lastTrackedPostId.current = postId
          } else {
            console.warn('Failed to track page view:', result.error)
          }
        } catch (error) {
          console.error('Error tracking page view:', error)
        }
      }

      const timeoutId = setTimeout(trackView, 100)

      return () => {
        clearTimeout(timeoutId)
      }
    }
  }, [postId])

  return null
}
