import { BlogPost, Media, User } from '@/payload-types'

type ImageSize = 'thumbnail' | 'card' | 'tablet'

type LayoutBlock = NonNullable<BlogPost['layout']>[number]

const STRUCTURED_DATA_ARTICLE_BODY_MAX_LENGTH = 5000

type LayoutBlockWithImage = {
  image?: Media | string | null
}

type LayoutBlockWithContent = {
  content?: {
    root?: {
      children?: LexicalNode[]
    }
  }
}

interface LexicalNode {
  text?: unknown
  children?: LexicalNode[]
}

const hasImage = (block: LayoutBlock): block is LayoutBlock & LayoutBlockWithImage => {
  return typeof block === 'object' && block !== null && 'image' in block
}

const hasContent = (block: LayoutBlock): block is LayoutBlock & LayoutBlockWithContent => {
  return typeof block === 'object' && block !== null && 'content' in block
}

const mediaFromBlockImage = (block: LayoutBlock): Media | null => {
  if (!hasImage(block)) {
    return null
  }

  const { image } = block
  if (!image || typeof image === 'string') {
    return null
  }

  return image
}

const resolveMediaUrl = (media: Media | null, size?: ImageSize): string | null => {
  if (!media) {
    return null
  }
  if (!size) {
    return media.url ?? null
  }
  return media.sizes?.[size]?.url ?? media.url ?? null
}

const findImageByType = (
  layout: BlogPost['layout'],
  blockType: string,
  size?: ImageSize,
): string | null => {
  if (!layout) {
    return null
  }

  for (const block of layout) {
    if (block.blockType === blockType) {
      const media = mediaFromBlockImage(block)
      const url = resolveMediaUrl(media, size)
      if (url) {
        return url
      }
    }
  }

  return null
}

export const getPostImageFromLayout = (
  layout: BlogPost['layout'],
  size?: ImageSize,
): string | null => {
  return findImageByType(layout, 'cover', size) ?? findImageByType(layout, 'image', size)
}

interface GetPostExcerptOptions {
  prioritizeCoverSubheading?: boolean
  maxLength?: number
}

const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) {
    return text
  }
  return `${text.slice(0, maxLength)}...`
}

const findCoverSubheading = (layout: BlogPost['layout'], maxLength: number): string | null => {
  if (!layout) {
    return null
  }

  for (const block of layout) {
    if (block.blockType === 'cover' && typeof block.subheading === 'string') {
      return truncate(block.subheading, maxLength)
    }
  }

  return null
}

const findFirstRichText = (layout: BlogPost['layout'], maxLength: number): string | null => {
  if (!layout) {
    return null
  }

  for (const block of layout) {
    if (block.blockType === 'richtext' && hasContent(block)) {
      const text = block.content?.root?.children?.[0]?.text
      if (typeof text === 'string' && text.trim()) {
        return truncate(text, maxLength)
      }
    }
  }

  return null
}

const extractPlainTextFromLexicalNodes = (nodes: LexicalNode[] = []): string => {
  return nodes
    .map((node) => {
      const ownText = typeof node.text === 'string' ? node.text : ''
      const childText = node.children ? extractPlainTextFromLexicalNodes(node.children) : ''
      return `${ownText}${childText}`
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export const getPostArticleBody = (
  post: BlogPost,
  maxLength: number = STRUCTURED_DATA_ARTICLE_BODY_MAX_LENGTH,
): string => {
  if (!post.layout) {
    return ''
  }

  const body = post.layout
    .map((block) => {
      if (block.blockType !== 'richtext' || !hasContent(block)) {
        return ''
      }

      return extractPlainTextFromLexicalNodes(block.content?.root?.children)
    })
    .filter(Boolean)
    .join('\n\n')
    .trim()

  return truncate(body, maxLength)
}

export const getPostExcerpt = (post: BlogPost, options?: GetPostExcerptOptions): string => {
  if (!post.layout) {
    return ''
  }

  const { prioritizeCoverSubheading = true, maxLength = 180 } = options ?? {}

  if (prioritizeCoverSubheading) {
    const coverExcerpt = findCoverSubheading(post.layout, maxLength)
    if (coverExcerpt) {
      return coverExcerpt
    }
  }

  return findFirstRichText(post.layout, maxLength) ?? ''
}

const userFromAuthor = (author: BlogPost['author']): User | null => {
  if (author && typeof author === 'object') {
    return author
  }
  return null
}

export const getAuthorDisplayName = (author: BlogPost['author']): string => {
  const user = userFromAuthor(author)
  if (!user) {
    return 'Unknown Author'
  }
  return user.name || user.email?.split('@')[0] || 'Unknown Author'
}

export const getAuthorName = (author: BlogPost['author']): string => {
  const user = userFromAuthor(author)
  if (!user) {
    return 'Unknown Author'
  }
  return user.name || 'Unknown Author'
}

export const getAuthorRole = (author: BlogPost['author']): string => {
  const user = userFromAuthor(author)
  if (!user?.roles || user.roles.length === 0) {
    return 'Contributor'
  }

  const roles = user.roles
  const contentCreatorRoles = new Set(['analyst', 'columnist', 'reporter', 'contributor'])
  const contentCreatorRole = roles.find((role) => contentCreatorRoles.has(role))
  const primaryRole = contentCreatorRole ?? roles.find((role) => role !== 'user') ?? roles[0]

  switch (primaryRole) {
    case 'admin':
      return 'Admin'
    case 'analyst':
      return 'Analyst'
    case 'columnist':
      return 'Columnist'
    case 'reporter':
      return 'Reporter'
    case 'contributor':
      return 'Contributor'
    default:
      return 'Contributor'
  }
}

export const getPostAuthorName = (post: BlogPost): string => {
  if (post.useManualReporter && post.manualReporter?.name) {
    return post.manualReporter.name
  }

  return getAuthorName(post.author)
}

export const getPostAuthorRole = (post: BlogPost): string => {
  if (post.useManualReporter && post.manualReporter) {
    if (post.manualReporter.useCustomRole && post.manualReporter.customRole) {
      return post.manualReporter.customRole
    }

    if (post.manualReporter.role) {
      const roleMapping: Record<string, string> = {
        reporter: 'Reporter',
        correspondent: 'Correspondent',
        freelance: 'Freelance Journalist',
        contributor: 'Contributing Writer',
        'special-correspondent': 'Special Correspondent',
        'field-reporter': 'Field Reporter',
        investigative: 'Investigative Journalist',
        analyst: 'News Analyst',
        'senior-correspondent': 'Senior Correspondent',
        'bureau-chief': 'Bureau Chief',
      }

      return roleMapping[post.manualReporter.role] || post.manualReporter.role
    }
  }

  return getAuthorRole(post.author)
}

export const getPostAuthorDisplayName = (post: BlogPost): string => {
  if (post.useManualReporter && post.manualReporter?.name) {
    return post.manualReporter.name
  }

  return getAuthorDisplayName(post.author)
}

export const getReporterUrl = (post: BlogPost): string => {
  const reporterName = getPostAuthorName(post)
  return `/news?reporter=${encodeURIComponent(reporterName)}`
}
