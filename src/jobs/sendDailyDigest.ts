import type { TaskConfig } from 'payload'
import type { UpsertDailyDigestResult } from '@/lib/newsletter/dailyDigestCampaign'
import { upsertDailyDigestCampaign } from '@/lib/newsletter/dailyDigestCampaign'

// 6 PM Kenya time (UTC+3) = 15:00 UTC
const DEFAULT_DIGEST_CRON = process.env.NEWSLETTER_DIGEST_CRON ?? '0 15 * * *'
const DEFAULT_DIGEST_QUEUE = process.env.NEWSLETTER_DIGEST_QUEUE ?? 'newsletter'

type DailyDigestTaskInput = {
  dateKey?: string
  dryRun?: boolean
  sendImmediately?: boolean
}

type DailyDigestTaskOutput = UpsertDailyDigestResult & {
  triggeredAt: string
}

type DailyDigestTaskIO = {
  input: DailyDigestTaskInput
  output: DailyDigestTaskOutput
}

export const sendDailyDigestTask: TaskConfig<DailyDigestTaskIO> = {
  slug: 'sendDailyDigest',
  retries: 2,
  schedule: [
    {
      cron: DEFAULT_DIGEST_CRON,
      queue: DEFAULT_DIGEST_QUEUE,
    },
  ],
  handler: async ({ req, input }) => {
    console.log('📧 [Daily Digest Job] Starting daily digest task...')
    console.log(`📧 [Daily Digest Job] Current UTC time: ${new Date().toISOString()}`)

    try {
      const result = await upsertDailyDigestCampaign(req.payload, {
        dateKey: input?.dateKey,
        dryRun: input?.dryRun,
        sendImmediately: input?.sendImmediately ?? true,
      })

      console.log(`📧 [Daily Digest Job] Result: ${result.action}`)
      console.log(`📧 [Daily Digest Job] Stories: ${result.storyCount}`)
      if (result.reason) {
        console.log(`📧 [Daily Digest Job] Reason: ${result.reason}`)
      }
      if (result.campaignId) {
        console.log(`📧 [Daily Digest Job] Campaign ID: ${result.campaignId}`)
      }

      return {
        output: {
          ...result,
          triggeredAt: new Date().toISOString(),
        },
      }
    } catch (error) {
      console.error('📧 [Daily Digest Job] Error:', error)
      throw error
    }
  },
}
