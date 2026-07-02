import type { Block } from 'payload'

import { createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaQuote: Block = {
  slug: 'dawanpediaQuote',
  labels: {
    singular: 'Quote',
    plural: 'Quotes',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    {
      name: 'quote',
      label: 'Quote',
      type: 'textarea',
      required: true,
      admin: {
        rows: 4,
      },
    },
    {
      name: 'attribution',
      label: 'Attribution',
      type: 'text',
      required: true,
    },
    {
      name: 'attributionTitle',
      label: 'Attribution Title',
      type: 'text',
      admin: {
        description: 'Optional role or context for the person quoted.',
      },
    },
    {
      name: 'sourceUrl',
      label: 'Source URL',
      type: 'text',
      admin: {
        description: 'Optional external link for the quote source.',
      },
      validate: (value: unknown) => {
        if (!value) {
          return true
        }

        if (typeof value !== 'string') {
          return 'Enter a valid URL.'
        }

        const trimmed = value.trim()

        if (trimmed.length === 0) {
          return true
        }

        return /^https?:\/\//i.test(trimmed)
          ? true
          : 'Enter a valid URL starting with http or https.'
      },
    },
    subsectionsField,
  ],
}
