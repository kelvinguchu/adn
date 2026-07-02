import React from 'react'
import { BlogPost } from '@/payload-types'
import { BlockRenderer } from './BlockRenderer'
import { RecentNewsItem } from '@/components/home/RecentNewsItem'
import { getPostImageFromLayout } from '@/utils/postUtils'
import type { BlockType, RichTextBlockData, LexicalContent } from './blockrender/BlockUtils'
import type { CountryContentContext } from '@/lib/country-homepage-registry'
import {
  BiLogoWhatsapp,
  BiLogoYoutube,
  BiLogoTwitter,
  BiLogoFacebook,
  BiLogoTiktok,
  BiLogoTelegram,
} from 'react-icons/bi'
import { IoNewspaperOutline } from 'react-icons/io5'
import { SharePopover } from './SharePopover'
import { PodcastAd } from '@/components/ads/PodcastAd'

const renderEmptyContentMessage = () => (
  <div className="article-content prose prose-sm sm:prose-base lg:prose-lg max-w-none text-gray-800">
    <p>This article doesn&apos;t have any content blocks yet.</p>
  </div>
)

type RichTextSourceKey = 'content' | 'text' | 'value' | 'richText'

type ProcessedBlock = {
  block: BlockType
  blockId: string
  hideTextOverlay: boolean
}

type Segment = {
  node: React.ReactNode
  units: number
}

const SOCIAL_LINKS = [
  {
    label: 'WhatsApp Channel',
    href: 'https://whatsapp.com/channel/0029Va7QXRTHltYIpNUtRv32',
    icon: <BiLogoWhatsapp className="h-4 w-4" />,
    accent: true,
  },
  {
    label: 'Telegram',
    href: 'https://t.me/Dawan_Africa',
    icon: <BiLogoTelegram className="h-4 w-4" />,
  },
  {
    label: 'Google News',
    href: 'https://news.google.com/publications/CAAqJggKIiBDQklTRWdnTWFnNEtER1JoZDJGdUxtRm1jbWxqWVNnQVAB?ceid=KE:en&oc=3',
    icon: <IoNewspaperOutline className="h-4 w-4" />,
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com/@dawanafrica?si=MeDNmWJDGkFWiF45',
    icon: <BiLogoYoutube className="h-4 w-4" />,
  },
  {
    label: 'X (Twitter)',
    href: 'https://x.com/dawanafrica?s=11&t=cGgYbc_v8C1zcdmiZHSiRg',
    icon: <BiLogoTwitter className="h-4 w-4" />,
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/share/1DLeMnVa2e/?mibextid=wwXIfr',
    icon: <BiLogoFacebook className="h-4 w-4" />,
  },
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@dawanafrica?_t=ZS-8wXUI4l8QKX&_r=1',
    icon: <BiLogoTiktok className="h-4 w-4" />,
  },
]

const deepClone = <T,>(value: T): T => structuredClone(value)

const isRichTextBlock = (block: BlockType): block is RichTextBlockData => {
  const type = block.blockType?.toLowerCase()
  return type === 'richtext' || type === 'rich_text'
}

const resolveRichTextSource = (
  block: RichTextBlockData,
): { key: RichTextSourceKey; value: LexicalContent | string | null } => {
  if (block.content) {
    if (typeof block.content === 'string') {
      return { key: 'text', value: block.content }
    }
    return { key: 'content', value: block.content }
  }
  if (block.value) {
    if (typeof block.value === 'string') {
      return { key: 'text', value: block.value }
    }
    return { key: 'value', value: block.value }
  }
  if (block.richText) {
    if (typeof block.richText === 'string') {
      return { key: 'text', value: block.richText }
    }
    return { key: 'richText', value: block.richText }
  }
  if (typeof block.text === 'string') {
    return { key: 'text', value: block.text }
  }
  return { key: 'content', value: null }
}

const getRichTextUnits = (value: LexicalContent | string | null): number => {
  if (!value) {
    return 0
  }

  if (typeof value === 'string') {
    const paragraphMatches = value.match(/<p[\s\S]*?<\/p>/gi)
    if (paragraphMatches && paragraphMatches.length > 0) {
      return paragraphMatches.length
    }
    return value.trim() ? 1 : 0
  }

  const children = value.root?.children
  if (Array.isArray(children) && children.length > 0) {
    return children.length
  }

  return 0
}

const getBlockUnits = (block: BlockType): number => {
  if (isRichTextBlock(block)) {
    const { value } = resolveRichTextSource(block)
    return Math.max(getRichTextUnits(value), 1)
  }

  return 1
}

const buildRichTextBlockPart = (
  base: RichTextBlockData,
  sourceKey: RichTextSourceKey,
  value: LexicalContent | string,
  suffix: string,
): RichTextBlockData => {
  const resolvedId = suffix || `${base.id ?? base.blockName ?? 'richtext'}-part`
  const cloned: RichTextBlockData = {
    ...base,
    id: resolvedId,
  }

  cloned.content = undefined
  cloned.value = undefined
  cloned.richText = undefined
  cloned.text = undefined

  if (typeof value === 'string') {
    cloned.text = value
    return cloned
  }

  if (sourceKey === 'content') {
    cloned.content = value
  } else if (sourceKey === 'value') {
    cloned.value = value
  } else if (sourceKey === 'richText') {
    cloned.richText = value
  } else {
    cloned.content = value
  }

  return cloned
}

const splitRichTextBlock = (
  block: RichTextBlockData,
  blockId: string,
  unitsForFirstPart: number,
): {
  firstBlock: RichTextBlockData | null
  secondBlock: RichTextBlockData | null
  firstUnits: number
  secondUnits: number
  didSplit: boolean
} => {
  const { key, value } = resolveRichTextSource(block)
  const totalUnits = Math.max(getRichTextUnits(value), 1)

  if (!value || totalUnits <= 1) {
    return {
      firstBlock: block,
      secondBlock: null,
      firstUnits: totalUnits,
      secondUnits: 0,
      didSplit: false,
    }
  }

  const normalizedFirstUnits = Math.min(Math.max(unitsForFirstPart, 1), totalUnits - 1)

  if (typeof value === 'string') {
    const paragraphs = value.match(/<p[\s\S]*?<\/p>/gi)
    if (!paragraphs || paragraphs.length <= 1) {
      return {
        firstBlock: block,
        secondBlock: null,
        firstUnits: totalUnits,
        secondUnits: 0,
        didSplit: false,
      }
    }

    const firstHtml = paragraphs.slice(0, normalizedFirstUnits).join('')
    const secondHtml = paragraphs.slice(normalizedFirstUnits).join('')

    if (!firstHtml || !secondHtml) {
      return {
        firstBlock: block,
        secondBlock: null,
        firstUnits: totalUnits,
        secondUnits: 0,
        didSplit: false,
      }
    }

    const firstBlock = buildRichTextBlockPart(block, key, firstHtml, `${blockId}-part1`)
    const secondBlock = buildRichTextBlockPart(block, key, secondHtml, `${blockId}-part2`)

    return {
      firstBlock,
      secondBlock,
      firstUnits: normalizedFirstUnits,
      secondUnits: totalUnits - normalizedFirstUnits,
      didSplit: true,
    }
  }

  const lexicalContent = value
  const children = Array.isArray(lexicalContent.root?.children) ? lexicalContent.root.children : []

  if (!children.length || normalizedFirstUnits >= children.length) {
    return {
      firstBlock: block,
      secondBlock: null,
      firstUnits: totalUnits,
      secondUnits: 0,
      didSplit: false,
    }
  }

  const firstContent = deepClone(lexicalContent)
  const secondContent = deepClone(lexicalContent)

  firstContent.root.children = firstContent.root.children.slice(0, normalizedFirstUnits)
  secondContent.root.children = secondContent.root.children.slice(normalizedFirstUnits)

  if (!secondContent.root.children.length) {
    return {
      firstBlock: block,
      secondBlock: null,
      firstUnits: totalUnits,
      secondUnits: 0,
      didSplit: false,
    }
  }

  const firstBlock = buildRichTextBlockPart(block, key, firstContent, `${blockId}-part1`)
  const secondBlock = buildRichTextBlockPart(block, key, secondContent, `${blockId}-part2`)

  return {
    firstBlock,
    secondBlock,
    firstUnits: normalizedFirstUnits,
    secondUnits: totalUnits - normalizedFirstUnits,
    didSplit: true,
  }
}

const createProcessedBlocks = (post: BlogPost, firstBlockIsCover: boolean): ProcessedBlock[] => {
  if (!post.layout || post.layout.length === 0) {
    return []
  }

  return post.layout.reduce<ProcessedBlock[]>((acc, block, index) => {
    const blockType = block.blockType?.toLowerCase()
    if (index === 0 && (blockType === 'cover' || blockType === 'image')) {
      return acc
    }

    const identifier =
      typeof block === 'object' && block !== null && 'id' in block && block.id
        ? String(block.id)
        : `${post.id}-block-${index}`

    const processed: ProcessedBlock = {
      block: block as BlockType,
      blockId: identifier,
      hideTextOverlay: index === 0 && firstBlockIsCover,
    }

    return acc.concat(processed)
  }, [])
}

const buildSegmentKey = (primaryId: string | null | undefined, fallback: string): string => {
  return primaryId ? String(primaryId) : fallback
}

const createSegmentEntries = ({
  processedBlock,
  units,
  traversedUnits,
  halfUnits,
  hasMidRecommendation,
}: {
  processedBlock: ProcessedBlock
  units: number
  traversedUnits: number
  halfUnits: number
  hasMidRecommendation: boolean
}): Segment[] => {
  const { block, blockId, hideTextOverlay } = processedBlock

  const shouldSplit =
    hasMidRecommendation &&
    isRichTextBlock(block) &&
    traversedUnits < halfUnits &&
    traversedUnits + units > halfUnits &&
    units > 1

  if (shouldSplit) {
    const unitsNeeded = Math.min(Math.max(Math.round(halfUnits - traversedUnits), 1), units - 1)
    const splitResult = splitRichTextBlock(block, blockId, unitsNeeded)

    if (splitResult.didSplit && splitResult.firstBlock && splitResult.secondBlock) {
      const firstKey = buildSegmentKey(splitResult.firstBlock.id, `${blockId}-part1`)
      const secondKey = buildSegmentKey(splitResult.secondBlock.id, `${blockId}-part2`)

      return [
        {
          node: (
            <BlockRenderer
              key={firstKey}
              block={splitResult.firstBlock as unknown as BlockType}
              hideTextOverlay={hideTextOverlay}
            />
          ),
          units: splitResult.firstUnits,
        },
        {
          node: (
            <BlockRenderer
              key={secondKey}
              block={splitResult.secondBlock as unknown as BlockType}
              hideTextOverlay={false}
            />
          ),
          units: splitResult.secondUnits,
        },
      ]
    }
  }

  return [
    {
      node: <BlockRenderer key={blockId} block={block} hideTextOverlay={hideTextOverlay} />,
      units,
    },
  ]
}

const buildSegments = (
  processedBlocks: ProcessedBlock[],
  hasMidRecommendation: boolean,
): { segments: Segment[]; halfUnits: number } => {
  const totalUnits = processedBlocks.reduce((sum, item) => sum + getBlockUnits(item.block), 0)

  if (totalUnits === 0) {
    return { segments: [], halfUnits: 0 }
  }

  const halfUnits = totalUnits / 2
  let traversedUnits = 0
  let segments: Segment[] = []

  for (const processedBlock of processedBlocks) {
    const units = Math.max(getBlockUnits(processedBlock.block), 1)
    const entries = createSegmentEntries({
      processedBlock,
      units,
      traversedUnits,
      halfUnits,
      hasMidRecommendation,
    })
    segments = segments.concat(entries)
    traversedUnits += units
  }

  return { segments, halfUnits }
}

const splitSegmentsIntoHalves = (
  segments: Segment[],
  halfUnits: number,
  hasMidRecommendation: boolean,
): { firstHalfNodes: React.ReactNode[]; secondHalfNodes: React.ReactNode[] } => {
  if (!hasMidRecommendation) {
    return {
      firstHalfNodes: segments.map((segment) => segment.node),
      secondHalfNodes: [],
    }
  }

  let firstHalfNodes: React.ReactNode[] = []
  let secondHalfNodes: React.ReactNode[] = []
  let consumedUnits = 0

  for (const segment of segments) {
    if (consumedUnits < halfUnits) {
      if (consumedUnits + segment.units <= halfUnits || secondHalfNodes.length === 0) {
        firstHalfNodes = firstHalfNodes.concat(segment.node)
      } else {
        secondHalfNodes = secondHalfNodes.concat(segment.node)
      }
    } else {
      secondHalfNodes = secondHalfNodes.concat(segment.node)
    }

    consumedUnits += segment.units
  }

  return { firstHalfNodes, secondHalfNodes }
}

interface SocialFollowBannerProps {
  postTitle: string
}

const SocialFollowBanner: React.FC<SocialFollowBannerProps> = ({ postTitle }) => {
  return (
    <div className="mb-6 border-b border-gray-200 pb-4">
      <div className="flex flex-wrap items-center justify-start gap-2">
        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-colors ${
              link.accent
                ? 'bg-[#2aaac6]/15 text-[#0d6c83] hover:bg-[#2aaac6]/25'
                : 'bg-gray-100 hover:bg-[#2aaac6]/15 hover:text-[#0d6c83]'
            }`}
            aria-label={link.label}
          >
            {link.icon}
          </a>
        ))}
        <div className="ml-1 border-l border-gray-200 pl-2 sm:pl-3">
          <SharePopover
            title={postTitle}
            buttonVariant="ghost"
            buttonSize="icon"
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-gray-100 hover:bg-[#2aaac6]/15 hover:text-[#0d6c83]"
          />
        </div>
      </div>
    </div>
  )
}

export interface ArticleBodyContentProps {
  post: BlogPost
  firstBlockIsCover: boolean
  midRecommendations?: BlogPost[]
  endRecommendations: BlogPost[]
  countryContext?: CountryContentContext | null
}

export const ArticleBodyContent: React.FC<ArticleBodyContentProps> = ({
  post,
  firstBlockIsCover,
  midRecommendations = [],
  endRecommendations = [],
  countryContext,
}) => {
  const processedBlocks = createProcessedBlocks(post, firstBlockIsCover)
  const midRecommendationItems = midRecommendations.slice(0, 2)
  const endRecommendationItems = endRecommendations.slice(0, 2)

  if (!processedBlocks.length) {
    return renderEmptyContentMessage()
  }

  const hasMidRecommendations = midRecommendationItems.length > 0
  const { segments, halfUnits } = buildSegments(processedBlocks, hasMidRecommendations)

  if (!segments.length) {
    return renderEmptyContentMessage()
  }

  const { firstHalfNodes, secondHalfNodes } = splitSegmentsIntoHalves(
    segments,
    halfUnits,
    hasMidRecommendations,
  )

  const isSponsored = (post as { isSponsored?: boolean }).isSponsored

  return (
    <>
      <SocialFollowBanner postTitle={post.name} />
      {firstHalfNodes.length > 0 ? <div className="article-content">{firstHalfNodes}</div> : null}
      {!isSponsored && (
        <div className="my-8">
          <PodcastAd />
        </div>
      )}{' '}
      {midRecommendationItems.length > 0 ? (
        <div className="mx-auto my-6 max-w-3xl rounded-lg border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-4 py-2 sm:px-5">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-gray-500">
              {countryContext?.countryName
                ? `More from ${countryContext.countryName}`
                : 'Related articles'}
            </p>
          </div>
          <div className="divide-y divide-gray-100">
            {midRecommendationItems.map((recommendation) => {
              const imageUrl = getPostImageFromLayout(recommendation.layout)
              return (
                <RecentNewsItem
                  key={`mid-rec-${recommendation.id}`}
                  post={recommendation}
                  imageUrl={imageUrl}
                />
              )
            })}
          </div>
        </div>
      ) : null}
      {secondHalfNodes.length > 0 ? (
        <div className="article-content mt-6">{secondHalfNodes}</div>
      ) : null}
      {endRecommendationItems.length > 0 ? (
        <div className="mx-auto my-6 max-w-3xl rounded-lg border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-4 py-2 sm:px-5">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-gray-500">
              {countryContext?.countryName
                ? `Discover more ${countryContext.countryName} updates`
                : 'More articles for you'}
            </p>
          </div>
          <div className="divide-y divide-gray-100">
            {endRecommendationItems.map((recommendation) => {
              const imageUrl = getPostImageFromLayout(recommendation.layout)
              return (
                <RecentNewsItem
                  key={`end-rec-${recommendation.id}`}
                  post={recommendation}
                  imageUrl={imageUrl}
                />
              )
            })}
          </div>
        </div>
      ) : null}
    </>
  )
}

export default ArticleBodyContent
