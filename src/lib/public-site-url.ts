export const normalizeSiteUrl = (value: string) => {
  const trimmedValue = value.trim()

  try {
    const url = new URL(trimmedValue)

    if (url.hostname === 'adntvnews.com') {
      url.hostname = 'www.adntvnews.com'
    }

    return url.toString().replace(/\/$/, '')
  } catch {
    return trimmedValue.replace(/\/$/, '')
  }
}

export const PUBLIC_SITE_URL = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    process.env.PAYLOAD_PUBLIC_SERVER_URL ||
    process.env.PAYLOAD_SERVER_URL ||
    'https://www.adntvnews.com',
)
