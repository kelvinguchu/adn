const SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z\d+.-]*:/

export const normalizeExternalUrl = (value?: string | null): string | null => {
  if (!value) return null

  const trimmedValue = value.trim()
  if (!trimmedValue) return null

  let candidate = trimmedValue

  if (trimmedValue.startsWith('//')) {
    candidate = `https:${trimmedValue}`
  } else if (!SCHEME_PATTERN.test(trimmedValue)) {
    candidate = `https://${trimmedValue}`
  }

  try {
    return new URL(candidate).toString()
  } catch {
    return null
  }
}
