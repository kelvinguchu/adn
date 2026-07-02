const PLACEHOLDER_TOKEN = '__PLACEHOLDER__'

const ALLOWED_TAGS = new Set([
  'a',
  'br',
  'em',
  'strong',
  'p',
  'ul',
  'ol',
  'li',
  'span',
  'div',
  'h1',
  'h2',
  'h3',
])

const ALLOWED_ATTRS = new Set(['href', 'target', 'rel', 'class', 'style', 'data-newsletter'])

const EVENT_HANDLER_REGEX = /on[a-z]+\s*=\s*"[^"]*"/gi
const URL_REGEX = /(https?:\/\/[^\s"'<>]+)/g
const TAG_REGEX = /<(\w+)(\s[^>]*)?>/g

function stripDangerousAttributes(tag: string) {
  const attrRegex = /(\w+)=("[^"]*"|'[^']*')/gi
  let match
  let sanitizedTag = tag

  while ((match = attrRegex.exec(tag))) {
    const attrName = match[1].toLowerCase()

    if (!ALLOWED_ATTRS.has(attrName)) {
      sanitizedTag = sanitizedTag.replace(match[0], '')
    }
  }

  return sanitizedTag
}

export function sanitizeHTML(input: string) {
  if (!input) return ''

  let sanitized = input.replaceAll(URL_REGEX, (url) => {
    if (url.includes(PLACEHOLDER_TOKEN)) return url
    return `${PLACEHOLDER_TOKEN}${encodeURIComponent(url)}${PLACEHOLDER_TOKEN}`
  })

  sanitized = sanitized.replaceAll(EVENT_HANDLER_REGEX, '')

  sanitized = sanitized.replaceAll(TAG_REGEX, (fullMatch, tagName) => {
    const lowerTag = String(tagName).toLowerCase()

    if (!ALLOWED_TAGS.has(lowerTag)) {
      return ''
    }

    return stripDangerousAttributes(fullMatch)
  })

  sanitized = sanitized.replaceAll(PLACEHOLDER_TOKEN, '')

  return sanitized
}
