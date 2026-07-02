'use client'

import type {
  SerializedAutoLinkNode,
  DefaultNodeTypes,
  SerializedBlockNode,
  SerializedHeadingNode,
  SerializedLinkNode,
  SerializedListItemNode,
  SerializedListNode,
  SerializedParagraphNode,
  SerializedUploadNode,
} from '@payloadcms/richtext-lexical'
import type { SerializedLexicalNode } from 'lexical'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import { LinkJSXConverter, RichText as RichTextConverter } from '@payloadcms/richtext-lexical/react'
import Image from 'next/image'
import { ExternalLink, FileText, Quote } from 'lucide-react'
import { EmbedBlock, PDFBlock } from './EmbedBlocks'
import { CoverBlock, ImageBlock, VideoBlock } from './MediaBlocks'
import { CopyButton } from '../CopyButton'

const buildHeadingId = (text: string) => {
  return text
    .toLowerCase()
    .replaceAll(/[^a-z0-9\s-]/g, '')
    .trim()
    .replaceAll(/\s+/g, '-')
}

const extractPlainText = (nodes: SerializedLexicalNode[]): string =>
  nodes
    .map((node) => {
      if (node.type === 'text') {
        return (node as { text?: string }).text ?? ''
      }
      if ('children' in node && Array.isArray(node.children)) {
        return extractPlainText(node.children)
      }
      return ''
    })
    .join('')

const getInternalDocSlug = (linkNode: SerializedLinkNode): string | null => {
  const doc = linkNode.fields?.doc
  if (!doc) return null

  const value = typeof doc.value === 'string' ? null : doc.value
  const slug = value?.slug
  if (!slug) return null
  if (typeof slug === 'string') return slug
  if (typeof slug === 'number') return String(slug)
  return null
}

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }): string => {
  const slug = getInternalDocSlug(linkNode)
  if (!slug) return ''

  const relationTo = linkNode.fields?.doc?.relationTo
  if (relationTo === 'blogPosts') {
    return `/news/${slug}`
  }

  if (relationTo === 'podcasts') {
    return `/podcasts/${slug}`
  }

  return `/${slug}`
}

type RichTextNodeTypes = DefaultNodeTypes | SerializedBlockNode<Record<string, unknown>>

export const jsxConverter: JSXConvertersFunction<RichTextNodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref }),
  paragraph: ({
    node,
    nodesToJSX,
  }: {
    node: SerializedParagraphNode
    nodesToJSX: (args: { nodes: SerializedParagraphNode['children'] }) => React.ReactNode[]
  }) => {
    const children = node.children ? nodesToJSX({ nodes: node.children }) : null
    return <p className="relative group">{children}</p>
  },
  list: ({
    node,
    nodesToJSX,
  }: {
    node: SerializedListNode
    nodesToJSX: (args: { nodes: SerializedListNode['children'] }) => React.ReactNode[]
  }) => {
    const isOrdered = node.listType === 'number' || node.tag === 'ol'
    const Tag = isOrdered ? 'ol' : 'ul'
    const className = `my-4 ml-6 space-y-2 ${isOrdered ? 'list-decimal' : 'list-disc'}`
    return <Tag className={className}>{nodesToJSX({ nodes: node.children ?? [] })}</Tag>
  },
  listitem: ({
    node,
    nodesToJSX,
  }: {
    node: SerializedListItemNode
    nodesToJSX: (args: { nodes: SerializedListItemNode['children'] }) => React.ReactNode[]
  }) => {
    return <li className="my-2">{nodesToJSX({ nodes: node.children ?? [] })}</li>
  },
  link: ({
    node,
    nodesToJSX,
  }: {
    node: SerializedLinkNode
    nodesToJSX: (args: { nodes: SerializedLinkNode['children'] }) => React.ReactNode[]
  }) => {
    const href = node.fields?.url || internalDocToHref({ linkNode: node })
    const isExternal = Boolean(href?.startsWith('http'))
    const children = nodesToJSX({ nodes: node.children ?? [] })

    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className="text-blue-600 hover:text-blue-800 underline inline-flex items-center"
      >
        {children}
        {isExternal && <ExternalLink className="ml-1 h-3 w-3" />}
      </a>
    )
  },
  autolink: ({
    node,
    nodesToJSX,
  }: {
    node: SerializedAutoLinkNode
    nodesToJSX: (args: { nodes: SerializedAutoLinkNode['children'] }) => React.ReactNode[]
  }) => {
    const href = node.fields?.url || ''
    const isExternal = Boolean(href?.startsWith('http'))
    const children = nodesToJSX({ nodes: node.children ?? [] })

    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className="text-blue-600 hover:text-blue-800 underline inline-flex items-center"
      >
        {children}
        {isExternal && <ExternalLink className="ml-1 h-3 w-3" />}
      </a>
    )
  },
  blocks: {
    richtext: ({
      node,
      converters,
    }: {
      node: SerializedBlockNode<Record<string, unknown>>
      converters: ReturnType<JSXConvertersFunction<RichTextNodeTypes>>
    }) => {
      const fields = node.fields as {
        content?: unknown
      }

      if (!fields?.content) {
        return null
      }

      return (
        <RichTextConverter
          data={fields.content as never}
          converters={converters}
          className="article-content"
        />
      )
    },
    cover: ({ node }: { node: SerializedBlockNode<Record<string, unknown>> }) => {
      const fields = node.fields as {
        heading?: unknown
        subheading?: string
        image?: unknown
        hideTextOverlay?: boolean
      }

      return (
        <CoverBlock
          image={fields.image as never}
          heading={fields.heading as never}
          subheading={fields.subheading}
          hideTextOverlay={fields.hideTextOverlay}
        />
      )
    },
    image: ({ node }: { node: SerializedBlockNode<Record<string, unknown>> }) => {
      const fields = node.fields as {
        image?: unknown
        alt?: string
        altText?: string
      }

      return <ImageBlock image={fields.image as never} altText={fields.altText ?? fields.alt} />
    },
    video: ({ node }: { node: SerializedBlockNode<Record<string, unknown>> }) => {
      const fields = node.fields as {
        video?: unknown
        autoplay?: boolean
        muted?: boolean
        controls?: boolean
        loop?: boolean
      }

      return (
        <VideoBlock
          video={fields.video as never}
          autoplay={fields.autoplay}
          muted={fields.muted}
          controls={fields.controls}
          loop={fields.loop}
        />
      )
    },
    pdf: ({ node }: { node: SerializedBlockNode<Record<string, unknown>> }) => {
      const fields = node.fields as {
        pdf?: unknown
        showDownloadButton?: boolean
        showPreview?: boolean
        previewHeight?: number
      }

      return (
        <PDFBlock
          pdf={fields.pdf as never}
          showDownloadButton={fields.showDownloadButton}
          showPreview={fields.showPreview}
          previewHeight={fields.previewHeight}
        />
      )
    },
    embed: ({ node }: { node: SerializedBlockNode<Record<string, unknown>> }) => {
      const fields = node.fields as {
        content?: string
        title?: string
        caption?: string
      }

      return <EmbedBlock content={fields.content} title={fields.title} caption={fields.caption} />
    },
  },
  upload: ({ node }: { node: SerializedUploadNode }) => {
    if (!node.value || typeof node.value !== 'object') {
      return null
    }

    const uploadDoc = node.value as {
      url?: string
      filename?: string
      mimeType?: string
      width?: number
      height?: number
      alt?: string
      caption?: string
    }

    const url = uploadDoc.url
    if (!url) {
      return null
    }

    const mimeType = uploadDoc.mimeType ?? ''
    const isImage = mimeType.startsWith('image')

    if (!isImage) {
      return (
        <a href={url} rel="noopener noreferrer">
          {uploadDoc.filename ?? 'Download'}
        </a>
      )
    }

    const altText = uploadDoc.alt ?? uploadDoc.filename ?? 'Image'

    return (
      <figure className="mt-8">
        <Image
          src={url}
          alt={altText}
          width={uploadDoc.width ?? 1200}
          height={uploadDoc.height ?? 800}
          className="block w-full h-auto"
        />
        {uploadDoc.caption && (
          <figcaption className="text-center text-sm text-gray-600 mt-3">
            {uploadDoc.caption}
          </figcaption>
        )}
      </figure>
    )
  },
  horizontalrule: () => {
    return <hr className="my-8 border-0 h-0.5 bg-gray-300 w-full" />
  },
  linebreak: () => <br />,
  quote: ({
    node,
    nodesToJSX,
  }: {
    node: { children?: SerializedParagraphNode['children'] }
    nodesToJSX: (args: { nodes: SerializedParagraphNode['children'] }) => React.ReactNode[]
  }) => {
    const children = nodesToJSX({ nodes: node.children ?? [] })

    return (
      <blockquote className="relative pl-6 py-2 my-8 text-gray-700 border-l-4 border-blue-500 bg-blue-50/50 rounded-r-lg">
        <Quote className="absolute left-4 top-4 text-blue-300/30 h-16 w-16 -z-10" />
        <div className="relative z-10">{children}</div>
      </blockquote>
    )
  },
  code: ({ node }: { node: { children?: Array<{ type?: string; text?: string }> } }) => {
    const codeText =
      node.children
        ?.map((child: { type?: string; text?: string }) =>
          child.type === 'text' ? child.text || '' : '',
        )
        .join('\n') ?? ''

    return (
      <div className="my-6">
        <div className="flex items-center justify-between bg-gray-800 text-gray-200 px-4 py-2 text-sm rounded-t-md">
          <div className="flex items-center">
            <FileText className="h-4 w-4 mr-2" />
            <span>Code</span>
          </div>
          <CopyButton text={codeText} />
        </div>
        <pre className="bg-gray-900 p-4 rounded-b-md overflow-auto text-gray-100">
          <code>{codeText}</code>
        </pre>
      </div>
    )
  },
  heading: ({
    node,
    nodesToJSX,
  }: {
    node: SerializedHeadingNode
    nodesToJSX: (args: { nodes: SerializedHeadingNode['children'] }) => React.ReactNode[]
  }) => {
    const Tag = node.tag || 'h2'
    const children = nodesToJSX({ nodes: node.children ?? [] })
    const plainText = extractPlainText(node.children ?? [])
    const id = buildHeadingId(plainText)

    if (Tag === 'h1' || Tag === 'h2' || Tag === 'h3') {
      return (
        <Tag className="scroll-mt-24 group" id={id}>
          <a href={`#${id}`} className="no-underline">
            {children}
            <span className="opacity-0 group-hover:opacity-100 ml-2 text-blue-500 transition-opacity">
              #
            </span>
          </a>
        </Tag>
      )
    }

    return (
      <Tag id={id} className="scroll-mt-24">
        {children}
      </Tag>
    )
  },
})
