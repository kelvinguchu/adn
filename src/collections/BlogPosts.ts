import type {
  CollectionConfig,
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  CollectionAfterDeleteHook,
  Access,
  TypedUser,
} from 'payload'
import { addDays } from 'date-fns'
import { RichText } from '../blocks/richText/schema.ts'
import { Cover } from '../blocks/cover/schema.ts'
import { Image } from '../blocks/image/schema.ts'
import { Video } from '../blocks/video/schema.ts'
import { PDF } from '../blocks/pdf/schema.ts'
import { Embed } from '../blocks/embed/schema.ts'
import slugify from 'slugify'
import { PUBLIC_SITE_URL } from '@/lib/public-site-url'
import { deleteAudioBeforeDelete } from '../components/audio/audioHooks.ts'
import { sendNewPostNotification } from '../lib/push-notifications.ts'
import { revalidateBlogPost, revalidateHomepage } from '../lib/cache-revalidation'
import { normalizeExternalUrl } from '@/utils/externalUrl'

const CONTENT_CREATOR_ROLES = ['analyst', 'columnist', 'reporter', 'contributor'] as const
const ADMIN_ROLE = 'admin' as const

const COUNTRY_OPTIONS = [
  'International',
  'Somalia',
  'Kenya',
  'Djibouti',
  'Ethiopia',
  'Eritrea',
] as const

const isAdmin = (user: TypedUser | null): boolean => {
  return Boolean(user?.roles?.includes(ADMIN_ROLE))
}

const isContentCreator = (user: TypedUser | null): boolean => {
  return Boolean(
    user?.roles?.some((role: string) =>
      CONTENT_CREATOR_ROLES.includes(role as (typeof CONTENT_CREATOR_ROLES)[number]),
    ),
  )
}

const isAuthorizedUser = (user: TypedUser | null): boolean => {
  return isAdmin(user) || isContentCreator(user)
}

const mapBlogStatusToStagingStatus = (blogStatus: string): string => {
  switch (blogStatus) {
    case 'pending':
      return 'pending'
    case 'published':
      return 'published'
    default:
      return 'pending'
  }
}

const createAccess: Access = ({ req }) => {
  return isAuthorizedUser(req.user)
}

const readAccess = (({ req }) => {
  const user = req.user

  if (isAdmin(user)) {
    return true
  }

  if (isContentCreator(user)) {
    return {
      or: [
        { status: { equals: 'published' } },
        {
          and: [{ status: { equals: 'pending' } }, { author: { equals: user?.id } }],
        },
      ],
    }
  }

  return { status: { equals: 'published' } }
}) as Access

const updateAccess: Access = ({ req }) => {
  return isAdmin(req.user)
}

const deleteAccess: Access = ({ req }) => {
  return isAdmin(req.user)
}

const workflowAfterChangeHook: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
  context,
}) => {
  const user = req.user

  if (context?.skipWorkflowSync || context?.internalTask) {
    return doc
  }

  if (!isAuthorizedUser(user)) {
    return doc
  }

  try {
    if (operation === 'create' && doc.status === 'pending') {
      await req.payload.create({
        collection: 'staging',
        data: {
          blogPost: doc.id,
          status: 'pending',
          submittedBy: doc.author,
          submittedAt: new Date().toISOString(),
        },
        req,
      })
    }

    if (isAdmin(user) && operation === 'update' && doc.status !== previousDoc?.status) {
      const stagingResult = await req.payload.find({
        collection: 'staging',
        where: {
          blogPost: { equals: doc.id },
        },
        limit: 1,
      })

      if (stagingResult.totalDocs > 0) {
        const stagingDoc = stagingResult.docs[0]
        const stagingStatus = mapBlogStatusToStagingStatus(doc.status)

        const updateData: Record<string, unknown> = {
          status: stagingStatus,
          reviewedBy: user?.id,
        }

        if (stagingStatus === 'published') {
          updateData.reviewedAt = new Date().toISOString()
        }

        await req.payload.update({
          collection: 'staging',
          id: stagingDoc.id,
          data: updateData,
          req,
        })
      }
    }
  } catch (error) {
    console.error(`❌ [WORKFLOW] Error managing staging workflow:`, error)
    // Don't throw error to avoid breaking the main operation
  }

  return doc
}

const pushNotificationAfterChangeHook: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req: _req,
  context,
}) => {
  if (context?.skipWorkflowSync || context?.internalTask) {
    return doc
  }

  try {
    const isNewlyPublished =
      (operation === 'create' && doc.status === 'published') ||
      (operation === 'update' && doc.status === 'published' && previousDoc?.status !== 'published')

    if (isNewlyPublished && !doc.isSponsored) {
      const result = await sendNewPostNotification(doc.id)
      if (!result.success) {
        console.warn(`⚠️ [PUSH] New article notification was not sent: ${result.error}`)
      } else {
        console.log(`✅ [PUSH] New article notification sent`, result)
      }
    }
  } catch (error) {
    console.error(`❌ [PUSH] Error sending new article notification:`, error)
  }

  return doc
}

/**
 * Revalidate cache when a blog post is deleted
 * This ensures deleted articles are removed from the site immediately
 */
const cacheRevalidationAfterDeleteHook: CollectionAfterDeleteHook = async ({ doc }) => {
  try {
    if (doc?.slug) {
      // Run in background to not block the delete operation
      setImmediate(async () => {
        await revalidateBlogPost(doc.slug)
        await revalidateHomepage()
      })
    }
  } catch (_error) {
    // Silent fail - don't block delete operation
  }
  return doc
}

const sponsorshipBeforeChangeHook: CollectionBeforeChangeHook = ({ data, originalDoc, context }) => {
  if (!data) return data

  const hasSponsorshipFieldChange =
    'isSponsored' in data ||
    'sponsorName' in data ||
    'sponsorUrl' in data ||
    'sponsorActive' in data ||
    'sponsorDays' in data ||
    'sponsorOriginalDays' in data ||
    'sponsorAddedDays' in data ||
    'sponsorStartDate' in data ||
    'sponsorEndDate' in data ||
    'sponsorAddDays' in data

  if (
    !hasSponsorshipFieldChange &&
    (context?.internalTask || context?.skipValidation || context?.skipViewTracking)
  ) {
    return data
  }

  // When isSponsored is toggled OFF, clear all sponsorship fields
  if (data.isSponsored === false) {
    data.sponsorName = undefined
    data.sponsorUrl = undefined
    data.sponsorDays = 0
    data.sponsorOriginalDays = 0
    data.sponsorAddedDays = 0
    data.sponsorStartDate = undefined
    data.sponsorEndDate = undefined
    data.sponsorAddDays = undefined
    data.sponsorActive = false
    return data
  }

  const isSponsored = data.isSponsored ?? originalDoc?.isSponsored
  if (!isSponsored) {
    if ('sponsorAddDays' in data) {
      data.sponsorAddDays = undefined
    }
    return data
  }

  const toNumber = (value: unknown): number | null => {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value
    }

    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value)
      return Number.isFinite(parsed) ? parsed : null
    }

    return null
  }

  const now = new Date()
  const addDaysValue = toNumber(data.sponsorAddDays) ?? 0
  const submittedTotalDays = toNumber(data.sponsorDays)
  const currentTotalDays = toNumber(originalDoc?.sponsorDays) ?? 0
  const existingStartDate = originalDoc?.sponsorStartDate
    ? new Date(originalDoc.sponsorStartDate)
    : null
  const existingEndDate = originalDoc?.sponsorEndDate ? new Date(originalDoc.sponsorEndDate) : null
  const isExpired = existingEndDate && existingEndDate < now
  const hasExistingWindow = Boolean(existingStartDate)

  if (!hasExistingWindow) {
    const initialDays = Math.max(
      0,
      submittedTotalDays && submittedTotalDays > 0 ? submittedTotalDays : addDaysValue,
    )

    if (initialDays <= 0) {
      data.sponsorDays = 0
      data.sponsorOriginalDays = 0
      data.sponsorAddedDays = 0
      data.sponsorStartDate = undefined
      data.sponsorEndDate = undefined
      data.sponsorActive = false
    } else {
      const startDate = now
      data.sponsorDays = initialDays
      data.sponsorOriginalDays = initialDays
      data.sponsorAddedDays = 0
      data.sponsorStartDate = startDate.toISOString()
      data.sponsorEndDate = addDays(startDate, initialDays).toISOString()
      data.sponsorActive = data.sponsorActive ?? true
    }

    data.sponsorAddDays = undefined
    return data
  }

  const currentOriginalDays =
    toNumber(originalDoc?.sponsorOriginalDays) ??
    (existingStartDate ? currentTotalDays : 0)
  const currentAddedDays =
    toNumber(originalDoc?.sponsorAddedDays) ??
    Math.max(0, currentTotalDays - currentOriginalDays)
  const directTotalDelta =
    submittedTotalDays !== null && submittedTotalDays !== currentTotalDays
      ? submittedTotalDays - currentTotalDays
      : 0
  const adjustmentDays = addDaysValue !== 0 ? addDaysValue : directTotalDelta

  if (adjustmentDays === 0) {
    data.sponsorDays = currentTotalDays
    data.sponsorOriginalDays = currentOriginalDays
    data.sponsorAddedDays = currentAddedDays
    data.sponsorStartDate = existingStartDate?.toISOString()
    data.sponsorEndDate = existingEndDate?.toISOString()
    data.sponsorAddDays = undefined
    return data
  }

  const nextSponsorDays = Math.max(0, currentTotalDays + adjustmentDays)
  const nextOriginalDays = Math.max(0, currentOriginalDays)
  const nextAddedDays = currentAddedDays + adjustmentDays

  if (nextSponsorDays <= 0) {
    data.sponsorDays = 0
    data.sponsorOriginalDays = nextOriginalDays
    data.sponsorAddedDays = nextAddedDays
    data.sponsorStartDate = undefined
    data.sponsorEndDate = undefined
    data.sponsorActive = false
  } else if (isExpired && adjustmentDays > 0) {
    const newWindowDays = Math.max(0, adjustmentDays)
    const startDate = now
    data.sponsorDays = nextSponsorDays
    data.sponsorOriginalDays = nextOriginalDays
    data.sponsorAddedDays = nextAddedDays
    data.sponsorStartDate = startDate.toISOString()
    data.sponsorEndDate = addDays(startDate, newWindowDays).toISOString()
    data.sponsorActive = newWindowDays > 0 ? (data.sponsorActive ?? true) : false
  } else {
    data.sponsorDays = nextSponsorDays
    data.sponsorOriginalDays = nextOriginalDays
    data.sponsorAddedDays = nextAddedDays
    data.sponsorStartDate = existingStartDate?.toISOString()
    data.sponsorEndDate = addDays(existingEndDate || now, adjustmentDays).toISOString()
  }

  data.sponsorAddDays = undefined
  return data
}

const publishedAtBeforeChangeHook: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (!data) return data

  const wasPublished = originalDoc?.status === 'published'
  const isPublished = data.status === 'published'

  if (isPublished && !wasPublished && !data.publishedAt) {
    data.publishedAt = new Date().toISOString()
  }

  return data
}

export const BlogPost: CollectionConfig = {
  slug: 'blogPosts',
  defaultSort: '-createdAt',
  access: {
    create: createAccess,
    read: readAccess,
    update: updateAccess,
    delete: deleteAccess,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        const hasAuthor = data?.author
        const hasManualReporter = data?.useManualReporter && data?.manualReporter?.name

        if (!hasAuthor && !hasManualReporter) {
          throw new Error(
            'Either an author must be selected or manual reporter information must be provided',
          )
        }

        return data
      },
    ],
    beforeChange: [sponsorshipBeforeChangeHook, publishedAtBeforeChangeHook],
    afterChange: [
      workflowAfterChangeHook,
      pushNotificationAfterChangeHook,
    ],
    beforeDelete: [deleteAudioBeforeDelete],
    afterDelete: [cacheRevalidationAfterDeleteHook],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Title',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug',
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'This is automatically generated from the title.',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            return data?.name ? slugify(data.name, { lower: true, strict: true }) : value
          },
        ],
      },
      required: true,
    },
    {
      name: 'articleUrl',
      type: 'text',
      label: 'Article URL',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Copy this link to share the article.',
        condition: (data) => Boolean(data?.slug),
      },
      hooks: {
        beforeChange: [
          ({ data }) => {
            if (data?.slug) {
              return `${PUBLIC_SITE_URL}/news/${encodeURIComponent(data.slug)}`
            }
            return undefined
          },
        ],
      },
    },
    {
      name: 'statusDisplay',
      type: 'text',
      label: 'Status',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Current status of your post. Contact an admin to change this.',
        condition: (_data, _siblingData, { user }) => {
          return !isAdmin(user)
        },
      },
      hooks: {
        beforeValidate: [
          ({ data }) => {
            return data?.status === 'published' ? '🚀 Published' : '⏳ Pending Review'
          },
        ],
      },
      access: {
        create: ({ req }) => isContentCreator(req.user),
        update: () => false,
      },
    },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      defaultValue: 'pending',
      options: [
        { label: '⏳ Pending Review', value: 'pending' },
        { label: '🚀 Published', value: 'published' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Change the publication status of this post.',
        condition: (_data, _siblingData, { user }) => {
          return isAdmin(user)
        },
      },
      access: {
        create: ({ req, data }) => {
          const user = req.user
          if (!user) return false

          if (isAdmin(user)) return true

          if (isContentCreator(user)) {
            return !data?.status || data.status === 'pending'
          }

          return false
        },
        update: ({ req }) => isAdmin(req.user),
      },
      required: true,
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Published At',
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Set automatically the first time this article is published.',
      },
    },
    {
      name: 'layout',
      type: 'blocks',
      label: 'Layout',
      blocks: [RichText, Cover, Image, Video, PDF, Embed],
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'blogCategories',
      hasMany: true,
      label: 'Categories',
      maxDepth: 1,
      admin: {
        position: 'sidebar',
        allowCreate: false,
      },
      validate: (value, { req }) => {
        if (req?.context?.skipValidation || req?.context?.internalTask) {
          return true
        }
        if (!value || (Array.isArray(value) && value.length === 0)) {
          return 'At least one category is required'
        }
        return true
      },
    },
    {
      name: 'countryTags',
      type: 'select',
      label: 'Countries',
      hasMany: true,
      options: COUNTRY_OPTIONS.map((country) => ({
        label: country,
        value: country,
      })),
      admin: {
        position: 'sidebar',
        description:
          'Select "International" for global coverage, or choose specific countries where this post should appear. At least one selection is required.',
        isSortable: true,
      },
      validate: (value, { req }) => {
        // Skip validation for internal operations (like view count updates)
        if (req?.context?.skipValidation || req?.context?.internalTask) {
          return true
        }
        // Require countryTags for create and regular update operations
        if (!value || (Array.isArray(value) && value.length === 0)) {
          return 'At least one country selection is required'
        }
        // Prevent selecting International alongside specific countries
        if (Array.isArray(value) && value.includes('International') && value.length > 1) {
          return 'When "International" is selected, no other countries can be chosen'
        }
        return true
      },
    },
    {
      name: 'useManualReporter',
      type: 'checkbox',
      label: 'Use Manual Reporter Info',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Check this to manually enter reporter details instead of selecting a user account.',
        condition: (_data, _siblingData, { user }) => {
          return isAdmin(user)
        },
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'manualReporter',
      type: 'group',
      label: 'Reporter Details',
      admin: {
        position: 'sidebar',
        description: 'Enter the details of the external reporter for this article.',
        condition: (data, _siblingData, { user }) => {
          return isAdmin(user) && data?.useManualReporter
        },
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Reporter Name',
          required: true,
          admin: {
            description: 'Full name of the reporter',
          },
        },
        {
          name: 'useCustomRole',
          type: 'checkbox',
          label: 'Use Custom Role',
          defaultValue: false,
          admin: {
            description:
              'Check this to enter a custom role instead of selecting from predefined options.',
          },
        },
        {
          name: 'role',
          type: 'select',
          label: 'Reporter Role',
          options: [
            { label: 'Reporter', value: 'reporter' },
            { label: 'Correspondent', value: 'correspondent' },
            { label: 'Freelance Journalist', value: 'freelance' },
            { label: 'Contributing Writer', value: 'contributor' },
            { label: 'Special Correspondent', value: 'special-correspondent' },
            { label: 'Field Reporter', value: 'field-reporter' },
            { label: 'Investigative Journalist', value: 'investigative' },
            { label: 'News Analyst', value: 'analyst' },
            { label: 'Senior Correspondent', value: 'senior-correspondent' },
            { label: 'Bureau Chief', value: 'bureau-chief' },
          ],
          defaultValue: 'reporter',
          admin: {
            condition: (_data, siblingData) => {
              if (siblingData.useCustomRole) {
                return false
              } else {
                return true
              }
            },
          },
        },
        {
          name: 'customRole',
          type: 'text',
          label: 'Custom Role Title',
          admin: {
            placeholder: 'e.g., Senior War Correspondent, Foreign Bureau Chief',
            description: 'Enter a custom role title for the reporter.',
            condition: (_data, siblingData) => {
              if (siblingData.useCustomRole) {
                return true
              } else {
                return false
              }
            },
          },
        },
      ],
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      label: 'Author',
      admin: {
        position: 'sidebar',
        allowCreate: false,
        description:
          'Select an author from content creators and admins. Regular users are excluded.',
        condition: (data, _siblingData, _user) => {
          return !data?.useManualReporter
        },
        components: {
          Cell: '@/components/admin/cells/AuthorCell',
        },
      },
      filterOptions: () => {
        return {
          or: [
            { roles: { contains: 'admin' } },
            { roles: { contains: 'analyst' } },
            { roles: { contains: 'columnist' } },
            { roles: { contains: 'reporter' } },
            { roles: { contains: 'contributor' } },
          ],
        }
      },
      access: {
        create: ({ req, data }) => {
          const user = req.user
          if (!user) return false

          if (isAdmin(user)) return true

          return data?.author === user.id
        },
        update: ({ req, data }) => {
          const user = req.user
          if (!user) return false

          if (isAdmin(user)) {
            return true
          }

          if (isContentCreator(user)) {
            return data?.author === user.id
          }

          return false
        },
      },

      hooks: {
        beforeChange: [
          ({ req, data }) => {
            const user = req.user

            if (isContentCreator(user) && !isAdmin(user)) {
              return user?.id
            }

            return data?.author
          },
        ],
      },
    },
    {
      name: 'likes',
      type: 'number',
      label: 'Likes',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
      access: {
        update: ({ req }) => {
          const user = req.user
          if (!user) return false
          return !isAdmin(user)
        },
      },
      validate: (value: unknown) => {
        if (typeof value === 'number' && value < 0) {
          return 'Likes cannot be negative'
        }
        return true
      },
    },
    {
      name: 'favoritesCount',
      type: 'number',
      label: 'Favorites Count',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
      access: {
        update: ({ req }) => {
          const user = req.user
          if (!user) return false
          return !isAdmin(user)
        },
      },
      validate: (value: unknown) => {
        if (typeof value === 'number' && value < 0) {
          return 'Favorites count cannot be negative'
        }
        return true
      },
    },
    {
      name: 'views',
      type: 'number',
      label: 'Views',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
      access: {
        update: ({ req }) => isAdmin(req.user),
      },
      validate: (value: unknown) => {
        if (typeof value === 'number' && value < 0) {
          return 'Views cannot be negative'
        }
        return true
      },
    },
    {
      name: 'isEditorsPick',
      type: 'checkbox',
      label: "Editor's Pick",
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
      access: {
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'featuredinhomepage',
      type: 'checkbox',
      label: 'Featured in Homepage',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Check this to feature this post on the homepage.',
      },
      access: {
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'isSponsored',
      type: 'checkbox',
      label: 'Sponsored Article',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Mark this as a sponsored article. Sponsored articles appear in a dedicated homepage section and are excluded from regular feeds.',
        condition: (_data, _siblingData, { user }) => isAdmin(user),
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'sponsorName',
      type: 'text',
      label: 'Sponsor Name',
      admin: {
        position: 'sidebar',
        description: 'Business/brand name displayed in place of the reporter.',
        condition: (data, _siblingData, { user }) => isAdmin(user) && data?.isSponsored,
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'sponsorUrl',
      type: 'text',
      label: 'Sponsor Website URL',
      admin: {
        position: 'sidebar',
        description: 'Optional link to the sponsor website. Makes the sponsor name clickable.',
        condition: (data, _siblingData, { user }) => isAdmin(user) && data?.isSponsored,
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
      hooks: {
        beforeChange: [
          ({ value }) => {
            if (typeof value !== 'string') {
              return value
            }

            const trimmedValue = value.trim()
            if (!trimmedValue) {
              return undefined
            }

            return normalizeExternalUrl(trimmedValue) ?? trimmedValue
          },
        ],
      },
    },
    {
      name: 'sponsorActive',
      type: 'checkbox',
      label: 'Sponsor Active',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description:
          'Uncheck to immediately stop showing this sponsored article, even if days remain.',
        condition: (data, _siblingData, { user }) => isAdmin(user) && data?.isSponsored,
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'sponsorDays',
      type: 'number',
      label: 'Total Sponsor Days',
      defaultValue: 0,
      min: 0,
      admin: {
        position: 'sidebar',
        description:
          'Enter the initial sponsorship days here. Start and end dates are generated on save.',
        condition: (data, _siblingData, { user }) => isAdmin(user) && data?.isSponsored,
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
      validate: (value: unknown) => {
        if (typeof value === 'number' && value < 0) {
          return 'Sponsor days cannot be negative'
        }
        return true
      },
    },
    {
      name: 'sponsorOriginalDays',
      type: 'number',
      label: 'Original Sponsor Days',
      defaultValue: 0,
      min: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'The first day allocation entered when this sponsorship started.',
        condition: (data, _siblingData, { user }) => isAdmin(user) && data?.isSponsored,
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'sponsorAddedDays',
      type: 'number',
      label: 'Net Added/Reduced Days',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Net days added or reduced after the original allocation.',
        condition: (data, _siblingData, { user }) => isAdmin(user) && data?.isSponsored,
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'sponsorStartDate',
      type: 'date',
      label: 'Sponsor Start Date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'When the sponsorship window began.',
        condition: (data, _siblingData, { user }) => isAdmin(user) && data?.isSponsored,
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'sponsorEndDate',
      type: 'date',
      label: 'Sponsor End Date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'When the sponsorship window expires.',
        condition: (data, _siblingData, { user }) => isAdmin(user) && data?.isSponsored,
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'sponsorAddDays',
      type: 'number',
      label: 'Add/Reduce Days',
      admin: {
        position: 'sidebar',
        description:
          'Available after the initial sponsorship days have been saved. Enter positive days to add or negative days to reduce. Resets after save.',
        condition: (data, _siblingData, { user }) =>
          isAdmin(user) && data?.isSponsored && Boolean(data?.sponsorStartDate),
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
    {
      name: 'audioUrl',
      type: 'text',
      label: 'Audio URL',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'URL of the generated audio file for this post.',
      },
    },
  ],

  admin: {
    useAsTitle: 'name',
    defaultColumns: [
      'name',
      'status',
      'author',
      'categories',
      'countryTags',
      'views',
      'isEditorsPick',
      'featuredinhomepage',
      'updatedAt',
    ],
    listSearchableFields: ['name', 'slug'],
    group: 'Content Management',
    pagination: {
      defaultLimit: 20,
    },
    description: 'Manage blog posts and content.',
  },
}
