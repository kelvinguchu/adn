import type { Block } from 'payload'

import { createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaExternalLinks: Block = {
  slug: 'dawanpediaExternalLinks',
  labels: {
    singular: 'External Links',
    plural: 'External Links Blocks',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    {
      name: 'links',
      label: 'Links',
      type: 'array',
      required: true,
      minRows: 1,
      labels: {
        singular: 'Link',
        plural: 'Links',
      },
      fields: [
        {
          name: 'label',
          label: 'Label',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
          admin: {
            rows: 2,
          },
        },
        {
          name: 'url',
          label: 'URL',
          type: 'text',
          required: true,
          validate: (value: unknown) => {
            if (typeof value !== 'string') {
              return 'Enter a valid URL.'
            }

            const trimmed = value.trim()

            if (trimmed.length === 0) {
              return 'URL is required.'
            }

            return /^https?:\/\//i.test(trimmed)
              ? true
              : 'Enter a valid URL starting with http or https.'
          },
        },
        {
          name: 'openInNewTab',
          label: 'Open in new tab',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
    subsectionsField,
  ],
}
