import type { Block } from 'payload'

import { createRichTextField, createSectionMetaFields } from './common.ts'

const [titleField, anchorField, summaryField, subsectionsField] = createSectionMetaFields()

export const DawanpediaTimeline: Block = {
  slug: 'dawanpediaTimeline',
  labels: {
    singular: 'Timeline',
    plural: 'Timelines',
  },
  fields: [
    titleField,
    anchorField,
    summaryField,
    {
      name: 'events',
      label: 'Timeline Events',
      type: 'array',
      required: true,
      minRows: 1,
      labels: {
        singular: 'Event',
        plural: 'Events',
      },
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'title',
          label: 'Title',
          type: 'text',
          required: true,
        },
        {
          name: 'startDate',
          label: 'Start Date',
          type: 'date',
          required: true,
        },
        {
          name: 'endDate',
          label: 'End Date',
          type: 'date',
          admin: {
            description: 'Leave blank for single-day events.',
          },
        },
        {
          name: 'isOngoing',
          label: 'Ongoing Event',
          type: 'checkbox',
          defaultValue: false,
        },
        createRichTextField({
          name: 'description',
          label: 'Description',
        }),
        {
          name: 'media',
          label: 'Supporting Media',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Optional image, audio, or video to display with the event.',
          },
        },
        {
          name: 'links',
          label: 'Related Links',
          type: 'array',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'label',
              label: 'Label',
              type: 'text',
              required: true,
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
          ],
        },
      ],
    },
    subsectionsField,
  ],
}
