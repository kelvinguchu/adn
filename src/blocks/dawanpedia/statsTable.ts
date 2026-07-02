import type { Block } from 'payload'

import { createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaStatsTable: Block = {
  slug: 'dawanpediaStatsTable',
  labels: {
    singular: 'Stats Table',
    plural: 'Stats Tables',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    {
      name: 'layout',
      label: 'Layout',
      type: 'select',
      defaultValue: 'two-column',
      options: [
        { label: 'Two Column', value: 'two-column' },
        { label: 'Three Column', value: 'three-column' },
        { label: 'Horizontal', value: 'horizontal' },
      ],
    },
    {
      name: 'rows',
      label: 'Rows',
      type: 'array',
      required: true,
      minRows: 1,
      labels: {
        singular: 'Row',
        plural: 'Rows',
      },
      fields: [
        {
          name: 'label',
          label: 'Label',
          type: 'text',
          required: true,
        },
        {
          name: 'value',
          label: 'Value',
          type: 'text',
          required: true,
        },
        {
          name: 'context',
          label: 'Context',
          type: 'textarea',
          admin: {
            rows: 2,
          },
        },
        {
          name: 'trend',
          label: 'Trend',
          type: 'select',
          options: [
            { label: 'Stable', value: 'stable' },
            { label: 'Up', value: 'up' },
            { label: 'Down', value: 'down' },
          ],
        },
      ],
    },
    subsectionsField,
  ],
}
