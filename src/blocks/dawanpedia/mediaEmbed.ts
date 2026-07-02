import type { Block } from 'payload'

import { createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaMediaEmbed: Block = {
  slug: 'dawanpediaMediaEmbed',
  labels: {
    singular: 'Media Embed',
    plural: 'Media Embeds',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    {
      name: 'embedType',
      label: 'Embed Type',
      type: 'select',
      required: true,
      defaultValue: 'video',
      options: [
        { label: 'Video', value: 'video' },
        { label: 'Audio', value: 'audio' },
        { label: 'Map', value: 'map' },
        { label: 'Custom', value: 'custom' },
      ],
    },
    {
      name: 'embedUrl',
      label: 'Embed URL',
      type: 'text',
      admin: {
        description: 'Required for YouTube, Vimeo, and other hosted embeds.',
      },
      validate: (
        value: unknown,
        options?: {
          siblingData?: {
            embedType?: string
          }
        },
      ) => {
        if (options?.siblingData?.embedType === 'custom') {
          return true
        }

        if (typeof value !== 'string' || value.trim().length === 0) {
          return 'Enter a valid URL.'
        }

        return /^https?:\/\//i.test(value.trim())
          ? true
          : 'Enter a valid URL starting with http or https.'
      },
    },
    {
      name: 'embedCode',
      label: 'Custom Embed Code',
      type: 'textarea',
      admin: {
        description: 'Paste iframe or custom HTML when using the Custom type.',
        rows: 6,
      },
      validate: (
        value: unknown,
        options?: {
          siblingData?: {
            embedType?: string
          }
        },
      ) => {
        if (options?.siblingData?.embedType !== 'custom') {
          return true
        }

        if (typeof value === 'string' && value.trim().length > 0) {
          return true
        }

        return 'Embed code is required when using the Custom embed type.'
      },
    },
    {
      name: 'caption',
      label: 'Caption',
      type: 'text',
    },
    subsectionsField,
  ],
}
