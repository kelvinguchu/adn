import type { BlogPost } from '@/payload-types'

export const DEFAULT_RELATED_POST_LIMIT = 3

export const selectRelatedPosts = (
  posts: BlogPost[],
  {
    currentPostId,
    limit = DEFAULT_RELATED_POST_LIMIT,
  }: {
    currentPostId?: string
    limit?: number
  } = {},
): BlogPost[] => {
  if (!Array.isArray(posts) || posts.length === 0 || limit <= 0) {
    return []
  }

  const uniqueResults: BlogPost[] = []
  const seenIds = new Set<string>()

  for (const post of posts) {
    if (!post) continue
    const postId = typeof post.id === 'string' ? post.id : String(post.id ?? '')
    if (!postId) continue
    if (currentPostId && postId === currentPostId) continue
    if (seenIds.has(postId)) continue

    seenIds.add(postId)
    uniqueResults.push(post)

    if (uniqueResults.length >= limit) {
      break
    }
  }

  return uniqueResults
}
