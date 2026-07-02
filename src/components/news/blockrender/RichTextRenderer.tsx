'use client'

import React from 'react'
import { RichText as RichTextConverter } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { jsxConverter } from './richTextConverters'

type RichTextRendererProps = {
  content?: SerializedEditorState | string | null
  className?: string
}

const defaultClassName = 'article-content'
const defaultHtmlClassName = 'prose prose-sm sm:prose-base lg:prose-lg max-w-none article-content'

export const RichTextRenderer: React.FC<RichTextRendererProps> = ({ content, className }) => {
  if (!content) {
    return null
  }

  if (typeof content === 'string') {
    const htmlClassName = [defaultHtmlClassName, className].filter(Boolean).join(' ')
    return <div className={htmlClassName} dangerouslySetInnerHTML={{ __html: content }} />
  }

  const containerClassName = [defaultClassName, className].filter(Boolean).join(' ')

  return (
    <RichTextConverter
      data={content}
      converters={jsxConverter}
      className={containerClassName}
    />
  )
}
