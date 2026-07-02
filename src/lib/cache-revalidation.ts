'use server'

import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * Revalidate cache for a specific blog post and related pages
 * Call this after creating, updating, or deleting a blog post
 */
export async function revalidateBlogPost(slug: string) {
  try {
    // Revalidate the specific article page
    revalidatePath(`/news/${slug}`)

    // Revalidate listing pages that might show this article
    revalidatePath('/news')
    revalidatePath('/')

    // Revalidate category pages (they list articles)
    revalidatePath('/categories/[slug]', 'page')

    console.log(`✅ [CACHE] Revalidated paths for article: ${slug}`)
    return { success: true }
  } catch (error) {
    console.error(`❌ [CACHE] Failed to revalidate article: ${slug}`, error)
    return { success: false, error: String(error) }
  }
}

/**
 * Revalidate homepage and main listing pages
 */
export async function revalidateHomepage() {
  try {
    revalidatePath('/')
    revalidatePath('/news')
    console.log('✅ [CACHE] Revalidated homepage and news listing')
    return { success: true }
  } catch (error) {
    console.error('❌ [CACHE] Failed to revalidate homepage', error)
    return { success: false, error: String(error) }
  }
}

/**
 * Revalidate all blog-related caches
 */
export async function revalidateAllBlogCaches() {
  try {
    revalidatePath('/', 'layout')
    revalidateTag('blog-posts')
    console.log('✅ [CACHE] Revalidated all blog caches')
    return { success: true }
  } catch (error) {
    console.error('❌ [CACHE] Failed to revalidate all blog caches', error)
    return { success: false, error: String(error) }
  }
}
