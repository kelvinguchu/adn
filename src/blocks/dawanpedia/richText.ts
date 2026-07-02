import type { Block } from 'payload'

import { createRichTextField, createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaRichText: Block = {
  slug: 'dawanpediaRichText',
  labels: {
    singular: 'Text Section',
    plural: 'Text Sections',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    createRichTextField({
      name: 'body',
      label: 'Body',
      required: true,
    }),
    subsectionsField,
  ],
}
