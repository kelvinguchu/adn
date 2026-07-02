import type { Block } from 'payload'

import { createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaGallery: Block = {
  slug: 'dawanpediaGallery',
  labels: {
    singular: 'Gallery',
    plural: 'Galleries',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    {
      name: 'variant',
      label: 'Layout',
      type: 'select',
      defaultValue: 'grid',
      options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Carousel', value: 'carousel' },
        { label: 'Masonry', value: 'masonry' },
      ],
    },
    {
      name: 'items',
      label: 'Gallery Items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: {
        singular: 'Item',
        plural: 'Items',
      },
      fields: [
        {
          name: 'media',
          label: 'Media',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          label: 'Caption',
          type: 'text',
        },
        {
          name: 'credit',
          label: 'Credit',
          type: 'text',
        },
      ],
    },
    subsectionsField,
  ],
}
