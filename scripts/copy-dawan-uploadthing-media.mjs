import 'dotenv/config'
import crypto from 'node:crypto'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { MongoClient, ObjectId } from 'mongodb'
import { generateKey } from '@uploadthing/shared'
import * as Micro from 'effect/Micro'
import { UTApi } from 'uploadthing/server'

const SOURCE_ENV_PATH = 'D:\\dawan\\dawan-africa\\.env'
const POST_LIMIT = 200
const BATCH_SIZE = 8
const UPLOADTHING_VERSION = '7.3.0'
const execFileAsync = promisify(execFile)

const parseEnvFile = (filePath) => {
  const env = {}
  const content = fs.readFileSync(filePath, 'utf8')

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue

    const separatorIndex = line.indexOf('=')
    if (separatorIndex === -1) continue

    const key = line.slice(0, separatorIndex).trim()
    let value = line.slice(separatorIndex + 1).trim()

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }

    env[key] = value
  }

  return env
}

const sourceEnv = parseEnvFile(SOURCE_ENV_PATH)
const sourceDbUri = process.env.DAWAN_DATABASE_URI || sourceEnv.DATABASE_URI
const destinationDbUri = process.env.DATABASE_URI
const sourceUploadthingToken = sourceEnv.UPLOADTHING_TOKEN
const destinationUploadthingToken = process.env.UPLOADTHING_TOKEN

if (!sourceDbUri) throw new Error('Source database URI is missing')
if (!destinationDbUri) throw new Error('DATABASE_URI is missing')
if (!sourceUploadthingToken) throw new Error(`UPLOADTHING_TOKEN is missing in ${SOURCE_ENV_PATH}`)
if (!destinationUploadthingToken) throw new Error('UPLOADTHING_TOKEN is missing in D:\\adn\\.env')
if (sourceUploadthingToken === destinationUploadthingToken) {
  throw new Error('Source and destination UploadThing tokens are the same')
}

const sourceClient = new MongoClient(sourceDbUri, { serverSelectionTimeoutMS: 10_000 })
const destinationClient = new MongoClient(destinationDbUri, { serverSelectionTimeoutMS: 10_000 })
const sourceUTApi = new UTApi({ token: sourceUploadthingToken })
const destinationUploadthingConfig = JSON.parse(
  Buffer.from(destinationUploadthingToken, 'base64').toString('utf8'),
)

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const getReferencedMediaIds = (posts) => {
  const ids = new Set()

  const visit = (value) => {
    if (!value) return

    if (value instanceof ObjectId) {
      ids.add(String(value))
      return
    }

    if (Array.isArray(value)) {
      for (const item of value) visit(item)
      return
    }

    if (typeof value === 'object') {
      for (const key of ['image', 'media', 'video', 'pdf']) {
        if (value[key] instanceof ObjectId) {
          ids.add(String(value[key]))
        }
      }

      for (const item of Object.values(value)) {
        visit(item)
      }
    }
  }

  for (const post of posts) {
    visit(post.layout)
  }

  return [...ids].map((id) => new ObjectId(id))
}

const getMediaFileEntries = (doc) => {
  const entries = []

  if (doc._key && doc.filename) {
    entries.push({
      path: ['_key'],
      key: doc._key,
      name: doc.filename,
      mimeType: doc.mimeType,
    })
  }

  for (const [sizeName, size] of Object.entries(doc.sizes || {})) {
    if (size?._key && size?.filename) {
      entries.push({
        path: ['sizes', sizeName, '_key'],
        key: size._key,
        name: size.filename,
        mimeType: size.mimeType || doc.mimeType,
      })
    }
  }

  return entries
}

const setNestedValue = (doc, fieldPath, value) => {
  let target = doc
  for (const segment of fieldPath.slice(0, -1)) {
    target = target[segment]
  }
  target[fieldPath.at(-1)] = value
}

const signUploadthingUrl = (url, apiKey) => {
  const signature = crypto.createHmac('sha256', apiKey).update(url).digest('hex')
  return `hmac-sha256=${signature}`
}

const createDestinationPresignedUrl = async ({ name, size, mimeType }) => {
  const appId = destinationUploadthingConfig.appId
  const apiKey = destinationUploadthingConfig.apiKey
  const region = destinationUploadthingConfig.regions?.[0]
  const ingestHost = destinationUploadthingConfig.ingestHost || 'ingest.uploadthing.com'

  if (!appId || !apiKey || !region) {
    throw new Error('Destination UploadThing token is missing appId, apiKey, or regions')
  }

  const key = await Micro.runPromise(
    generateKey(
      {
        name,
        size,
        type: mimeType,
        lastModified: Date.now(),
      },
      appId,
    ),
  )
  const url = new URL(`https://${region}.${ingestHost}/${key}`)

  url.searchParams.append('expires', String(Date.now() + 60 * 60 * 1000))
  url.searchParams.append('x-ut-identifier', encodeURIComponent(appId))
  url.searchParams.append('x-ut-file-name', encodeURIComponent(name))
  url.searchParams.append('x-ut-file-size', encodeURIComponent(String(size)))
  url.searchParams.append('x-ut-file-type', encodeURIComponent(mimeType))
  url.searchParams.append('x-ut-content-disposition', encodeURIComponent('inline'))
  url.searchParams.append('x-ut-acl', encodeURIComponent('public-read'))
  url.searchParams.append('signature', signUploadthingUrl(url.toString(), apiKey))

  return { key, url: url.toString() }
}

const uploadWithCurl = async ({ buffer, name, mimeType }) => {
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'adn-uploadthing-'))
  const tmpPath = path.join(tmpDir, 'upload')

  try {
    await fs.promises.writeFile(tmpPath, buffer)
    const presigned = await createDestinationPresignedUrl({
      name,
      size: buffer.length,
      mimeType,
    })
    const { stdout } = await execFileAsync(
      'curl.exe',
      [
        '-sS',
        '-X',
        'PUT',
        presigned.url,
        '-H',
        'Range: bytes=0-',
        '-H',
        `x-uploadthing-version: ${UPLOADTHING_VERSION}`,
        '-F',
        `file=@${tmpPath};filename=${name};type=${mimeType}`,
      ],
      { maxBuffer: 1024 * 1024 },
    )
    const parsed = JSON.parse(stdout)

    if (!parsed.url && !parsed.ufsUrl && !parsed.appUrl) {
      throw new Error(`UploadThing ingest returned an unexpected response for ${name}`)
    }

    return presigned.key
  } finally {
    await fs.promises.rm(tmpDir, { force: true, recursive: true })
  }
}

const uploadFromSourceKey = async (entry) => {
  const signed = await sourceUTApi.getSignedURL(entry.key)
  if (!signed?.url) {
    throw new Error(`Could not sign source UploadThing key ${entry.key}`)
  }

  const response = await fetch(signed.url)
  if (!response.ok) {
    throw new Error(`Could not fetch source file ${entry.name}: ${response.status}`)
  }

  const buffer = Buffer.from(await response.arrayBuffer())
  const mimeType = entry.mimeType || response.headers.get('content-type') || 'application/octet-stream'

  return uploadWithCurl({
    buffer,
    name: entry.name,
    mimeType,
  })
}

const uploadWithRetry = async (entry) => {
  let lastError

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await uploadFromSourceKey(entry)
    } catch (error) {
      lastError = error
      if (attempt < 3) {
        await sleep(750 * attempt)
      }
    }
  }

  throw lastError
}

const migrateMediaDoc = async (sourceDoc) => {
  const destinationDoc = { ...sourceDoc, sizes: sourceDoc.sizes ? { ...sourceDoc.sizes } : undefined }

  if (destinationDoc.sizes) {
    for (const [sizeName, size] of Object.entries(destinationDoc.sizes)) {
      destinationDoc.sizes[sizeName] = { ...size }
    }
  }

  const fileEntries = getMediaFileEntries(sourceDoc)

  for (const entry of fileEntries) {
    const newKey = await uploadWithRetry(entry)
    setNestedValue(destinationDoc, entry.path, newKey)
  }

  return {
    destinationDoc,
    fileCount: fileEntries.length,
  }
}

try {
  await Promise.all([sourceClient.connect(), destinationClient.connect()])

  const sourceDb = sourceClient.db()
  const destinationDb = destinationClient.db()
  const destinationPostIds = (
    await destinationDb.collection('blogposts').find({}).sort({ createdAt: -1 }).limit(POST_LIMIT).project({ _id: 1 }).toArray()
  ).map((doc) => doc._id)

  const sourcePosts = await sourceDb
    .collection('blogposts')
    .find({ _id: { $in: destinationPostIds } })
    .project({ layout: 1 })
    .toArray()
  const mediaIds = getReferencedMediaIds(sourcePosts)
  const sourceMediaDocs = await sourceDb.collection('media').find({ _id: { $in: mediaIds } }).toArray()

  if (sourceMediaDocs.length !== mediaIds.length) {
    const foundIds = new Set(sourceMediaDocs.map((doc) => String(doc._id)))
    const missingIds = mediaIds.filter((id) => !foundIds.has(String(id))).map(String)
    throw new Error(`Missing ${missingIds.length} source media docs: ${missingIds.join(', ')}`)
  }

  let migratedDocs = 0
  let uploadedFiles = 0

  for (let index = 0; index < sourceMediaDocs.length; index += BATCH_SIZE) {
    const batch = sourceMediaDocs.slice(index, index + BATCH_SIZE)
    const migratedBatch = await Promise.all(batch.map(migrateMediaDoc))

    const writeResult = await destinationDb.collection('media').bulkWrite(
      migratedBatch.map(({ destinationDoc }) => ({
        replaceOne: {
          filter: { _id: destinationDoc._id },
          replacement: destinationDoc,
          upsert: true,
        },
      })),
      { ordered: true },
    )

    migratedDocs += migratedBatch.length
    uploadedFiles += migratedBatch.reduce((sum, item) => sum + item.fileCount, 0)

    console.log(
      JSON.stringify({
        batch: `${Math.floor(index / BATCH_SIZE) + 1}/${Math.ceil(sourceMediaDocs.length / BATCH_SIZE)}`,
        migratedDocs,
        uploadedFiles,
        matched: writeResult.matchedCount,
        upserted: writeResult.upsertedCount,
        modified: writeResult.modifiedCount,
      }),
    )
  }

  const destinationMediaCount = await destinationDb.collection('media').countDocuments({
    _id: { $in: mediaIds },
  })

  console.log(
    JSON.stringify(
      {
        importedPostCount: destinationPostIds.length,
        referencedMediaCount: mediaIds.length,
        migratedDocs,
        uploadedFiles,
        destinationMediaCount,
        sourceDb: sourceDb.databaseName,
        destinationDb: destinationDb.databaseName,
      },
      null,
      2,
    ),
  )
} finally {
  await Promise.allSettled([sourceClient.close(), destinationClient.close()])
}
