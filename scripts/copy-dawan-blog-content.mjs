import 'dotenv/config'
import { MongoClient } from 'mongodb'

const REPORTER_NAME = 'ADN TV'
const REPORTER_EMAIL = 'kulmidigital@gmail.com'
const POST_LIMIT = 200

const sourceUri = process.env.DAWAN_DATABASE_URI
const destUri = process.env.DATABASE_URI

if (!sourceUri) {
  throw new Error('DAWAN_DATABASE_URI is missing')
}

if (!destUri) {
  throw new Error('DATABASE_URI is missing')
}

if (sourceUri === destUri) {
  throw new Error('DAWAN_DATABASE_URI and DATABASE_URI point to the same URI')
}

const sourceClient = new MongoClient(sourceUri, { serverSelectionTimeoutMS: 10_000 })
const destClient = new MongoClient(destUri, { serverSelectionTimeoutMS: 10_000 })

const normalizeReporter = (post) => {
  const nextPost = { ...post }

  nextPost.useManualReporter = true
  delete nextPost.author

  nextPost.manualReporter = {
    ...(typeof nextPost.manualReporter === 'object' && nextPost.manualReporter
      ? nextPost.manualReporter
      : {}),
    name: REPORTER_NAME,
    email: REPORTER_EMAIL,
  }

  return nextPost
}

const upsertById = async (collection, docs) => {
  if (docs.length === 0) {
    return { matchedCount: 0, modifiedCount: 0, upsertedCount: 0 }
  }

  const result = await collection.bulkWrite(
    docs.map((doc) => ({
      replaceOne: {
        filter: { _id: doc._id },
        replacement: doc,
        upsert: true,
      },
    })),
    { ordered: true },
  )

  return {
    matchedCount: result.matchedCount,
    modifiedCount: result.modifiedCount,
    upsertedCount: result.upsertedCount,
  }
}

try {
  await Promise.all([sourceClient.connect(), destClient.connect()])

  const sourceDb = sourceClient.db()
  const destDb = destClient.db()
  const sourceCategories = sourceDb.collection('blogcategories')
  const sourcePosts = sourceDb.collection('blogposts')
  const destCategories = destDb.collection('blogcategories')
  const destPosts = destDb.collection('blogposts')

  const categories = await sourceCategories.find({}).sort({ createdAt: 1, name: 1 }).toArray()
  const posts = await sourcePosts.find({}).sort({ createdAt: -1 }).limit(POST_LIMIT).toArray()
  const normalizedPosts = posts.map(normalizeReporter)

  const categoryResult = await upsertById(destCategories, categories)
  const postResult = await upsertById(destPosts, normalizedPosts)

  const insertedPostIds = normalizedPosts.map((post) => post._id)
  const destinationImportedPosts = await destPosts.countDocuments({ _id: { $in: insertedPostIds } })
  const destinationCategoryCount = await destCategories.countDocuments()

  const latestWindow = normalizedPosts.reduce(
    (acc, post) => {
      if (!acc.maxCreatedAt || post.createdAt > acc.maxCreatedAt) acc.maxCreatedAt = post.createdAt
      if (!acc.minCreatedAt || post.createdAt < acc.minCreatedAt) acc.minCreatedAt = post.createdAt
      return acc
    },
    { minCreatedAt: null, maxCreatedAt: null },
  )

  console.log(
    JSON.stringify(
      {
        sourceDb: sourceDb.databaseName,
        destinationDb: destDb.databaseName,
        categoriesRead: categories.length,
        categoryWrite: categoryResult,
        postsRead: posts.length,
        postWrite: postResult,
        destinationCategoryCount,
        destinationImportedPosts,
        latestWindow,
        reporterOverride: {
          name: REPORTER_NAME,
          email: REPORTER_EMAIL,
        },
      },
      null,
      2,
    ),
  )
} finally {
  await Promise.allSettled([sourceClient.close(), destClient.close()])
}
