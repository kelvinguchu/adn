import 'dotenv/config'
import { getPayload } from 'payload'

const databaseUrl = process.env.DATABASE_URI ?? ''
if (/[?&](?:tls|ssl)=false(?:&|$)/i.test(databaseUrl)) {
  process.env.MONGODB_TLS = 'false'
}

const { default: config } = await import('../src/payload.config.ts')

const APPLY = process.argv.includes('--apply')
const SAMPLE_SIZE = 10
const BATCH_SIZE = 250

const formatDoc = (doc) => ({
  id: String(doc._id),
  slug: doc.slug,
  title: typeof doc.name === 'string' ? doc.name : '[localized title]',
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
})

const missingPublishedAtQuery = {
  status: 'published',
  $or: [{ publishedAt: { $exists: false } }, { publishedAt: null }, { publishedAt: '' }],
}

const payload = await getPayload({ config })
const BlogPost = payload.db.collections.blogPosts

try {
  const total = await BlogPost.countDocuments(missingPublishedAtQuery)
  const sample = await BlogPost.find(missingPublishedAtQuery)
    .sort({ createdAt: -1 })
    .limit(SAMPLE_SIZE)
    .select({ _id: 1, slug: 1, name: 1, createdAt: 1, updatedAt: 1 })
    .lean()

  console.log(
    JSON.stringify(
      {
        mode: APPLY ? 'apply' : 'dry-run',
        matchingPublishedPosts: total,
        strategy: 'Set publishedAt to createdAt, falling back to updatedAt only if createdAt is missing.',
        sample: sample.map(formatDoc),
      },
      null,
      2,
    ),
  )

  if (!APPLY || total === 0) {
    process.exitCode = 0
  } else {
    let updated = 0

    for await (const doc of BlogPost.find(missingPublishedAtQuery)
      .select({ _id: 1, createdAt: 1, updatedAt: 1 })
      .lean()
      .cursor()) {
      const publishedAt = doc.createdAt || doc.updatedAt
      if (!publishedAt) continue

      await BlogPost.updateOne({ _id: doc._id }, { $set: { publishedAt } })
      updated += 1

      if (updated % BATCH_SIZE === 0) {
        console.log(`Updated ${updated}/${total}`)
      }
    }

    console.log(JSON.stringify({ mode: 'apply', updated }, null, 2))
  }
} finally {
  await payload.db.destroy?.()
}
