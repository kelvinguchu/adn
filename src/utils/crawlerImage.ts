export function resolveCrawlerImageUrl(
  imageUrl: string | null | undefined,
  siteUrl: string,
): string | null {
  if (!imageUrl) return null

  const absoluteUrl = /^https?:\/\//i.test(imageUrl)
    ? imageUrl
    : `${siteUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`

  try {
    const parsedImageUrl = new URL(absoluteUrl)
    const parsedSiteUrl = new URL(siteUrl)

    if (parsedImageUrl.origin === parsedSiteUrl.origin) {
      return parsedImageUrl.toString()
    }

    return `${parsedSiteUrl.origin}/news-image?url=${encodeURIComponent(parsedImageUrl.toString())}`
  } catch {
    return null
  }
}

export function resolveCrawlerImageUrlWithFallback(
  imageUrl: string | null | undefined,
  siteUrl: string,
  fallbackPath: string,
): string {
  return resolveCrawlerImageUrl(imageUrl, siteUrl) ?? `${siteUrl}${fallbackPath}`
}
