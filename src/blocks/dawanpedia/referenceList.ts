import type { Block } from 'payload'

import { referenceFields } from '../../collections/dawanpedia/referenceFields.ts'
import { createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaReferenceList: Block = {
  slug: 'dawanpediaReferenceList',
  labels: {
    singular: 'Reference List',
    plural: 'Reference Lists',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    {
      name: 'displayMode',
      label: 'Display Mode',
      type: 'select',
      defaultValue: 'entry',
      options: [
        {
          label: 'Use entry-level references',
          value: 'entry',
        },
        {
          label: 'Custom references for this section',
          value: 'custom',
        },
      ],
    },
    {
      name: 'customReferences',
      label: 'Custom References',
      type: 'array',
      admin: {
        condition: (_data, siblingData) => siblingData?.displayMode === 'custom',
        initCollapsed: true,
      },
      fields: referenceFields,
    },
    subsectionsField,
  ],
}
