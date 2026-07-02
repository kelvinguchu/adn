import type { CollectionConfig, PayloadRequest } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { PUBLIC_SITE_URL } from '@/lib/public-site-url'
import { buildUnsubscribeUrl } from '@/utils/unsubscribe.ts'
import {
  generateNewsletterCampaignEmailHTML,
  generateNewsletterCampaignEmailText,
} from '@/templates/newsletter-campaign-email.ts'

const SITE_URL = PUBLIC_SITE_URL

interface CampaignStorySnapshot {
  title: string
  url: string
  summary?: string
  views?: number
  imageUrl?: string
}

type NewsletterCampaignDoc = Record<string, unknown> & {
  id: string
  subject?: string
  content?: unknown
  status?: string
  digest?: { stories?: unknown[] }
  topArticles?: unknown
}

function redactEmail(email: string): string {
  if (!email || typeof email !== 'string') return '[REDACTED]'
  const [localPart, domain] = email.split('@')
  if (!localPart || !domain) return '[REDACTED]'
  const redactedLocal = localPart.substring(0, 2) + '*'.repeat(Math.max(0, localPart.length - 2))
  return `${redactedLocal}@${domain}`
}

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim()
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toStorySnapshot(story: unknown): CampaignStorySnapshot | undefined {
  if (!isRecord(story)) return undefined

  const title = typeof story.title === 'string' ? story.title : undefined
  const urlField = typeof story.url === 'string' ? story.url : undefined
  const slug = typeof story.slug === 'string' ? story.slug : undefined

  let summary: string | undefined
  if (typeof story.summary === 'string') {
    summary = story.summary
  } else if (typeof story.excerpt === 'string') {
    summary = story.excerpt
  }

  let views: number | undefined
  if (typeof story.viewsToday === 'number') {
    views = story.viewsToday
  } else if (typeof story.views === 'number') {
    views = story.views
  } else if (typeof story.totalViews === 'number') {
    views = story.totalViews
  }

  let imageUrl: string | undefined
  if (typeof story.heroImageUrl === 'string') {
    imageUrl = story.heroImageUrl
  } else if (typeof story.imageUrl === 'string') {
    imageUrl = story.imageUrl
  }

  const url = urlField || (slug ? `${SITE_URL}/news/${slug}` : undefined)
  if (!title || !url) return undefined

  return {
    title,
    url,
    summary,
    views,
    imageUrl,
  }
}

function extractCampaignStories(doc: NewsletterCampaignDoc): CampaignStorySnapshot[] | undefined {
  const digestStories =
    isRecord(doc.digest) && Array.isArray(doc.digest.stories) ? doc.digest.stories : undefined
  const legacyStories = Array.isArray(doc.topArticles) ? doc.topArticles : undefined
  const source = digestStories || legacyStories
  if (!source) return undefined

  const normalized = (source as unknown[])
    .map((story) => {
      return toStorySnapshot(story)
    })
    .filter(Boolean) as CampaignStorySnapshot[]

  return normalized.length > 0 ? normalized : undefined
}

const BATCH_SIZE = 10

function chunkArray<T>(array: T[], chunkSize: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize))
  }
  return chunks
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    return setTimeout(resolve, ms)
  })
}

async function updateCampaign({
  req,
  docId,
  data,
}: {
  req: PayloadRequest
  docId: string
  data: Record<string, unknown>
}) {
  await req.payload.update({
    collection: 'newsletterCampaigns',
    id: docId,
    data,
    context: { triggerAfterChange: false },
    overrideAccess: true,
  })
}

async function loadSubscribers(req: PayloadRequest) {
  const result = await req.payload.find({
    collection: 'newsletter',
    limit: 10000,
  })
  return result.docs
}

type SendResult = {
  success: boolean
  subscriber: string
  error?: string
}

async function sendNewsletterEmail({
  subscriber,
  doc,
  req,
  total,
  index,
}: {
  subscriber: { email: string }
  doc: NewsletterCampaignDoc
  req: PayloadRequest
  total: number
  index: number
}): Promise<SendResult> {
  const redactedEmail = redactEmail(subscriber.email)
  console.log(`📧 Sending email ${index + 1}/${total} to: ${redactedEmail}`)

  const normalizedEmail = normalizeEmail(subscriber.email)
  const campaignStories = extractCampaignStories(doc)
  const subject =
    typeof doc.subject === 'string' && doc.subject.length > 0
      ? doc.subject
      : 'ADN TV News Newsletter'

  try {
    const unsubscribeUrl = buildUnsubscribeUrl(subscriber.email)
    const htmlContent = await generateNewsletterCampaignEmailHTML({
      content: doc.content,
      subject,
      subscriberEmail: normalizedEmail,
      unsubscribeUrl,
      siteUrl: SITE_URL,
      topArticles: campaignStories,
    })
    const textContent = generateNewsletterCampaignEmailText({
      content: doc.content,
      subject,
      subscriberEmail: normalizedEmail,
      unsubscribeUrl,
      siteUrl: SITE_URL,
      topArticles: campaignStories,
    })

    const emailResult = await req.payload.sendEmail({
      to: subscriber.email,
      subject,
      html: htmlContent,
      text: textContent,
      replyTo: 'info@adntvnews.com',
      headers: {
        'List-Unsubscribe': `<${unsubscribeUrl}>, <mailto:info@adntvnews.com?subject=unsubscribe>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    })

    if (emailResult === undefined) {
      throw new Error('Email service not configured - check Resend API key and domain verification')
    }

    return { success: true, subscriber: redactedEmail }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, subscriber: redactedEmail, error: errorMessage }
  }
}

async function processSubscriberBatches({
  subscribers,
  doc,
  req,
}: {
  subscribers: { email: string }[]
  doc: NewsletterCampaignDoc
  req: PayloadRequest
}) {
  let sentCount = 0
  let failedCount = 0
  const errors: string[] = []

  const subscriberBatches = chunkArray(subscribers, BATCH_SIZE)

  for (let batchIndex = 0; batchIndex < subscriberBatches.length; batchIndex++) {
    const batch = subscriberBatches[batchIndex]
    const batchPromises = batch.map((subscriber, index) => {
      const globalIndex = batchIndex * BATCH_SIZE + index
      return sendNewsletterEmail({
        subscriber,
        doc,
        req,
        total: subscribers.length,
        index: globalIndex,
      })
    })

    const batchResults = await Promise.all(batchPromises)

    for (const result of batchResults) {
      if (result.success) {
        sentCount++
      } else {
        failedCount++
        errors.push(`Failed to send to ${result.subscriber}: ${result.error}`)
      }
    }

    if (batchIndex < subscriberBatches.length - 1) {
      await delay(2000)
    }
  }

  return { sentCount, failedCount, errors }
}

async function runCampaignSendWorkflow({
  doc,
  req,
}: {
  doc: NewsletterCampaignDoc
  req: PayloadRequest
}): Promise<void> {
  try {
    const subscribers = await loadSubscribers(req)

    if (subscribers.length === 0) {
      await updateCampaign({
        req,
        docId: doc.id,
        data: {
          status: 'failed',
          errorLog: 'No active subscribers found',
          sentCount: 0,
          failedCount: 0,
        },
      })
      return
    }

    const { sentCount, failedCount, errors } = await processSubscriberBatches({
      subscribers,
      doc,
      req,
    })

    const finalStatus: 'sent' | 'failed' = failedCount === 0 ? 'sent' : 'failed'
    await updateCampaign({
      req,
      docId: doc.id,
      data: {
        status: finalStatus,
        sentAt: new Date().toISOString(),
        sentCount,
        failedCount,
        errorLog: errors.length > 0 ? errors.join('\n') : undefined,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    const fallbackData: Record<string, unknown> = {
      status: 'failed',
      errorLog: `Campaign error: ${errorMessage}`,
      sentCount: 0,
      failedCount: 0,
    }

    updateCampaign({ req, docId: doc.id, data: fallbackData }).catch((updateError) => {
      console.error('📧 Failed to update campaign status:', updateError)
    })
  }
}

export const NewsletterCampaigns: CollectionConfig = {
  slug: 'newsletterCampaigns',
  labels: {
    singular: 'Newsletter Campaign',
    plural: 'Newsletter Campaigns',
  },
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'status', 'digestDateKey', 'sentAt'],
    group: 'Marketing',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
    create: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
    update: ({ req: { user }, data }) => {
      const isAdmin = Boolean(user?.roles?.includes('admin'))
      const canEdit = !data?.status || data.status === 'draft' || data.status === 'send_now'
      return isAdmin && canEdit
    },
    delete: ({ req: { user } }) => {
      const isAdmin = Boolean(user?.roles?.includes('admin'))
      return isAdmin
    },
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req, previousDoc }) => {
        const isNewSendNow = operation === 'create' && doc.status === 'send_now'
        const isStatusChangedToSendNow =
          operation === 'update' && previousDoc?.status !== 'send_now' && doc.status === 'send_now'

        if (isNewSendNow || isStatusChangedToSendNow) {
          setImmediate(() => {
            runCampaignSendWorkflow({ doc, req }).catch((error) => {
              console.error('📧 Campaign processing error:', error)
            })
          })
        }
      },
    ],
  },
  fields: [
    {
      name: 'subject',
      type: 'text',
      required: true,
      label: 'Email Subject',
    },
    {
      name: 'preheader',
      type: 'text',
      label: 'Preheader',
      admin: {
        description: 'Optional preview text shown beside the subject in inboxes.',
      },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      label: 'Email Content',
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => {
          return defaultFeatures.filter((feature) => {
            return feature.key !== 'relationship'
          })
        },
      }),
    },
    {
      name: 'campaignType',
      type: 'select',
      label: 'Campaign Type',
      defaultValue: 'manual',
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Daily Digest', value: 'daily_digest' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'digestDateKey',
      type: 'text',
      label: 'Digest Date Key',
      admin: {
        position: 'sidebar',
        description: 'YYYY-MM-DD value used by the digest automation.',
      },
    },
    {
      name: 'digest',
      type: 'group',
      label: 'Digest Metadata',
      admin: {
        description: 'Populated automatically by the daily digest job.',
      },
      fields: [
        {
          name: 'dateKey',
          type: 'text',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'dateLabel',
          type: 'text',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'timezone',
          type: 'text',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'stories',
          type: 'array',
          label: 'Stories',
          admin: {
            description: 'Snapshot of the stories included in this digest.',
          },
          fields: [
            {
              name: 'post',
              type: 'relationship',
              relationTo: 'blogPosts',
              admin: {
                readOnly: true,
              },
            },
            {
              name: 'title',
              type: 'text',
              required: true,
            },
            {
              name: 'slug',
              type: 'text',
            },
            {
              name: 'summary',
              type: 'textarea',
            },
            {
              name: 'excerpt',
              type: 'textarea',
            },
            {
              name: 'url',
              type: 'text',
              required: true,
            },
            {
              name: 'viewsToday',
              type: 'number',
              admin: {
                readOnly: true,
              },
            },
            {
              name: 'totalViews',
              type: 'number',
              admin: {
                readOnly: true,
              },
            },
            {
              name: 'heroImageUrl',
              type: 'text',
            },
            {
              name: 'categories',
              type: 'array',
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                },
              ],
            },
            {
              name: 'publishedAt',
              type: 'date',
            },
          ],
        },
      ],
    },
    {
      name: 'topArticles',
      type: 'array',
      label: 'Legacy Top Articles Snapshot',
      admin: {
        description: 'Retained for older campaigns. New campaigns should rely on digest.stories.',
      },
      fields: [
        {
          name: 'post',
          type: 'relationship',
          relationTo: 'blogPosts',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'summary',
          type: 'textarea',
        },
        {
          name: 'url',
          type: 'text',
          required: true,
        },
        {
          name: 'views',
          type: 'number',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'imageUrl',
          type: 'text',
        },
      ],
    },
    {
      name: 'digestDate',
      type: 'date',
      label: 'Digest Date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'autoGenerated',
      type: 'checkbox',
      label: 'Auto Generated',
      admin: {
        position: 'sidebar',
        description: 'Indicates whether this campaign was prepared by the nightly job.',
      },
    },
    {
      name: 'lastGeneratedAt',
      type: 'date',
      label: 'Last Generated At',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'generationSummary',
      type: 'textarea',
      label: 'Generation Notes',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'send_now',
      admin: {
        condition: (data) => {
          return !data.status || data.status === 'draft' || data.status === 'send_now'
        },
        components: {
          Cell: './components/admin/StatusCell',
        },
      },
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Send Now', value: 'send_now' },
        { label: 'Sent', value: 'sent' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    {
      name: 'sentAt',
      type: 'date',
      admin: {
        readOnly: true,
        condition: (data) => data.status === 'sent' || data.status === 'failed',
      },
    },
    {
      name: 'sentCount',
      type: 'number',
      label: 'Emails Sent',
      admin: {
        readOnly: true,
        condition: (data) => data.status === 'sent' || data.status === 'failed',
      },
    },
    {
      name: 'failedCount',
      type: 'number',
      label: 'Failed Emails',
      admin: {
        readOnly: true,
        condition: (data) =>
          data.status === 'failed' || (data.status === 'sent' && data.failedCount > 0),
      },
    },
    {
      name: 'errorLog',
      type: 'textarea',
      label: 'Error Log',
      admin: {
        readOnly: true,
        condition: (data) =>
          data.status === 'failed' || (data.errorLog && data.errorLog.length > 0),
      },
    },
  ],
}
