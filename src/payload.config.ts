import { uploadthingStorage } from '@payloadcms/storage-uploadthing'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { resendAdapter } from '@payloadcms/email-resend'
import { bunnyStorage } from '@seshuk/payload-storage-bunny'
import path from 'node:path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

import { Users } from './collections/Users.ts'
import { Media } from './collections/Media.ts'
import { BlogPost } from './collections/BlogPosts.ts'
import { BlogCategories } from './collections/BlogCategories.ts'
import { Podcasts } from './collections/Podcasts.ts'
import { PodcastAssets } from './collections/PodcastAssets.ts'
import { PodcastBanners } from './collections/PodcastBanners.ts'
import { Staging } from './collections/Staging.ts'
import { Newsletter } from './collections/Newsletter.ts'
import { NewsletterCampaigns } from './collections/NewsletterCampaigns.ts'
import { PodcastPlaylists } from './collections/PodcastPlaylists.ts'
import { PushSubscriptions } from './collections/PushSubscriptions.ts'
import { MobilePushSubscriptions } from './collections/MobilePushSubscriptions.ts'
import { NotificationLogs } from './collections/NotificationLogs.ts'
import { DawanpediaEntries } from './collections/DawanpediaEntries.ts'
import { HeadlineVideos } from './collections/HeadlineVideos.ts'
import { sendDailyDigestTask } from './jobs/sendDailyDigest.ts'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const databaseUrl = process.env.DATABASE_URI ?? ''
const databaseUrlRequestsTls = /[?&](?:tls|ssl)=true(?:&|$)/i.test(databaseUrl)
const shouldEnableTls =
  process.env.MONGODB_TLS === 'true' ||
  (process.env.MONGODB_TLS !== 'false' &&
    (databaseUrl.trim().startsWith('mongodb+srv://') || databaseUrlRequestsTls))
const bunnyStorageKey = process.env.BUNNY_STORAGE_API_KEY ?? ''
const bunnyHostname = process.env.BUNNY_HOSTNAME ?? ''
const bunnyZoneName = process.env.BUNNY_PULL_ZONE ?? ''
const bunnyVideoLibraryId = Number.parseInt(process.env.BUNNY_VIDEO_LIBRARY_ID ?? '', 10)
const isBunnyConfigured = Boolean(bunnyStorageKey && bunnyHostname && bunnyZoneName)
const isBunnyStreamConfigured = Boolean(isBunnyConfigured && Number.isFinite(bunnyVideoLibraryId))
const isUploadthingConfigured = Boolean(process.env.UPLOADTHING_TOKEN)
const isUploadthingEnabled =
  process.env.ENABLE_UPLOADTHING_STORAGE !== 'false' && isUploadthingConfigured
const isBunnyEnabled = process.env.ENABLE_BUNNY_STORAGE !== 'false' && isBunnyConfigured

export default buildConfig({
  serverURL:
    process.env.PAYLOAD_PUBLIC_SERVER_URL ??
    process.env.PAYLOAD_SERVER_URL ??
    process.env.NEXT_PUBLIC_SERVER_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    'http://localhost:3000',
  cors: [
    'https://www.adntvnews.com',
    'https://adntvnews.com',
    process.env.PAYLOAD_PUBLIC_SERVER_URL,
    process.env.PAYLOAD_SERVER_URL,
    process.env.NEXT_PUBLIC_SERVER_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    'http://localhost:3000',
  ].filter(Boolean) as string[],
  csrf: [
    'https://www.adntvnews.com',
    'https://adntvnews.com',
    process.env.PAYLOAD_PUBLIC_SERVER_URL,
    process.env.PAYLOAD_SERVER_URL,
    process.env.NEXT_PUBLIC_SERVER_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    'http://localhost:3000',
  ].filter(Boolean) as string[],
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '- ADN TV News',
      openGraph: {
        images: [{ url: '/logo.png' }],
      },
      icons: [
        {
          rel: 'icon',
          type: 'image/png',
          url: '/favicon.png',
        },
      ],
    },
    components: {
      graphics: {
        Logo: './components/admin/Logo.tsx',
        Icon: './components/admin/Icon.tsx',
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },

  collections: [
    Users,
    Media,
    HeadlineVideos,
    PodcastAssets,
    PodcastBanners,
    DawanpediaEntries,
    BlogPost,
    BlogCategories,
    Podcasts,
    Staging,
    Newsletter,
    NewsletterCampaigns,
    PodcastPlaylists,
    PushSubscriptions,
    MobilePushSubscriptions,
    NotificationLogs,
  ],
  editor: lexicalEditor(),

  secret: process.env.PAYLOAD_SECRET ?? '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  db: mongooseAdapter({
    url: databaseUrl,
    transactionOptions: false,
    connectOptions: {
      serverSelectionTimeoutMS: 10_000,
      socketTimeoutMS: 45_000,
      maxPoolSize: 10,
      minPoolSize: 2,
      retryWrites: true,
      retryReads: true,
      tls: shouldEnableTls,
      tlsAllowInvalidCertificates: false,
    },
  }),

  email: resendAdapter({
    defaultFromAddress: 'info@adntvnews.com',
    defaultFromName: 'ADN TV News',
    apiKey: process.env.RESEND_API_KEY || '',
  }),

  upload: {
    limits: {
      fileSize: 300_000_000,
    },
  },

  sharp,

  jobs: {
    tasks: [sendDailyDigestTask],
  },

  plugins: [
    ...(isUploadthingEnabled
      ? [
          uploadthingStorage({
            collections: {
              media: {
                disablePayloadAccessControl: true,
              },
              podcastBanners: {
                disablePayloadAccessControl: true,
              },
            },
            options: {
              token: process.env.UPLOADTHING_TOKEN,
              acl: 'public-read',
            },
          }),
        ]
      : []),
    ...(isBunnyEnabled
      ? [
          bunnyStorage({
            collections: {
              podcastAssets: {
                prefix: 'podcasts/assets',
                disablePayloadAccessControl: true,
                thumbnail: true,
              },
              headlineVideos: {
                prefix: 'media/headline-videos',
                disablePayloadAccessControl: true,
                thumbnail: true,
              },
            },
            storage: {
              apiKey: bunnyStorageKey,
              hostname: bunnyHostname,
              zoneName: bunnyZoneName,
              uploadTimeout: 18_000_000,
            },
            ...(isBunnyStreamConfigured
              ? {
                  stream: {
                    apiKey: bunnyStorageKey,
                    hostname: bunnyHostname,
                    libraryId: bunnyVideoLibraryId,
                    tus: {
                      autoMode: true,
                      uploadTimeout: 18_000,
                    },
                  },
                }
              : {}),
          }),
        ]
      : []),
  ],
})
