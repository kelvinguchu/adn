import type { CollectionConfig } from 'payload'

const MAX_IMAGE_SIZE_BYTES = 20_000_000
const MAX_PDF_SIZE_BYTES = 100_000_000

function sanitizeFilename(raw: string): string {
  const dotIdx = raw.lastIndexOf('.')
  const name = dotIdx > 0 ? raw.slice(0, dotIdx) : raw
  const ext = dotIdx > 0 ? raw.slice(dotIdx).toLowerCase() : ''

  const clean = name
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll(/[^\w\s-]/g, '')
    .replaceAll(/[\s_]+/g, '-')
    .replaceAll(/-+/g, '-')
    .replaceAll(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 120)

  const safeName = clean || `upload-${Date.now()}`

  return `${safeName}${ext}`
}

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Media Library',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alt Text',
      required: true,
      admin: {
        description: 'Alternative text for images (important for accessibility & SEO)',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Caption',
      admin: {
        description: 'Optional caption for the media file',
      },
    },
  ],
  upload: {
    disableLocalStorage: true,
    mimeTypes: ['image/*', 'application/pdf'],
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 1024,
        position: 'centre',
      },
      {
        name: 'tablet',
        width: 1024,
        height: undefined,
        position: 'centre',
      },
    ],
    adminThumbnail: 'thumbnail',
  },
  hooks: {
    beforeOperation: [
      ({ req, operation }) => {
        if ((operation === 'create' || operation === 'update') && req.file) {
          req.file.name = sanitizeFilename(req.file.name)
        }
      },
    ],
    beforeValidate: [
      ({ req }) => {
        if (req.file) {
          const { mimetype, size } = req.file

          if (mimetype?.startsWith('image/') && size > MAX_IMAGE_SIZE_BYTES) {
            throw new Error('Image files must be smaller than 20MB')
          }

          if (mimetype === 'application/pdf' && size > MAX_PDF_SIZE_BYTES) {
            throw new Error('PDF files must be smaller than 100MB')
          }

          if (!mimetype?.startsWith('image/') && mimetype !== 'application/pdf') {
            throw new Error('Only image and PDF uploads are allowed in the media library')
          }
        }
      },
    ],
  },
}
