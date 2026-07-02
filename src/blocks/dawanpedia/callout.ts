import type { Block } from 'payload'

import { createRichTextField, createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaCallout: Block = {
  slug: 'dawanpediaCallout',
  labels: {
    singular: 'Callout',
    plural: 'Callouts',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    {
      name: 'variant',
      label: 'Variant',
      type: 'select',
      defaultValue: 'info',
      options: [
        { label: 'Information', value: 'info' },
        { label: 'Spotlight', value: 'spotlight' },
        { label: 'Highlight', value: 'highlight' },
        { label: 'Warning', value: 'warning' },
      ],
    },
    createRichTextField({
      name: 'body',
      label: 'Body',
      required: true,
    }),
    {
      name: 'media',
      label: 'Optional Media',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Optional supporting media to display inside the callout.',
      },
    },
    subsectionsField,
  ],
}
