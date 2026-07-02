import { CollectionAfterChangeHook, CollectionBeforeDeleteHook } from 'payload'
import { deleteAudioFromUploadthing } from './audioUtils'

const LOG_PREFIX = '[audio]'

const logInfo = (message: string) => {
  console.log(`${LOG_PREFIX} ${message}`)
}

const logWarn = (message: string) => {
  console.warn(`${LOG_PREFIX} ${message}`)
}

const logError = (message: string, error?: unknown) => {
  if (error !== undefined) {
    console.error(`${LOG_PREFIX} ${message}`, error)
    return
  }

  console.error(`${LOG_PREFIX} ${message}`)
}

const audioGenerationLocks = new Set<string>()

const createTimeoutSignal = (timeoutMs: number): AbortSignal => {
  if (typeof AbortSignal?.timeout === 'function') {
    return AbortSignal.timeout(timeoutMs)
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  controller.signal.addEventListener('abort', () => clearTimeout(timer))

  return controller.signal
}

const extractRelevantLayout = (layout: unknown): unknown => {
  if (!Array.isArray(layout)) {
    return null
  }

  return layout
    .filter((block) => {
      if (!block || typeof block !== 'object') return false
      const blockType = String((block as { blockType?: string }).blockType ?? '').toLowerCase()
      return blockType === 'richtext' || blockType === 'cover'
    })
    .map((block) => {
      const typedBlock = block as Record<string, unknown>
      const blockType = String((typedBlock.blockType as string | undefined) ?? '').toLowerCase()

      if (blockType === 'richtext') {
        return {
          blockType,
          content: typedBlock.content ?? null,
        }
      }

      if (blockType === 'cover') {
        const image = typedBlock.image
        const normalizedImage =
          image && typeof image === 'object'
            ? {
                id: (image as { id?: string }).id ?? null,
                url: (image as { url?: string }).url ?? null,
              }
            : (image ?? null)

        return {
          blockType,
          heading: typedBlock.heading ?? null,
          subheading: typedBlock.subheading ?? null,
          image: normalizedImage,
        }
      }

      return { blockType }
    })
}

const hasRelevantLayoutChanged = (current: unknown, previous: unknown): boolean => {
  const relevantCurrentLayout = extractRelevantLayout(current)
  const relevantPreviousLayout = extractRelevantLayout(previous)

  return JSON.stringify(relevantCurrentLayout) !== JSON.stringify(relevantPreviousLayout)
}

type RequestContext = {
  payload: {
    update: (options: {
      collection: string
      id: string
      overrideAccess?: boolean
      data: Record<string, unknown>
      context?: Record<string, unknown>
    }) => Promise<unknown>
  }
  method?: string
  url?: string
}

const shouldSkipForContext = (context?: Record<string, unknown>): boolean => {
  return context?.triggerAfterChange === false || context?.internalTask === true
}

const shouldSkipForViewTracking = (context?: Record<string, unknown>): boolean => {
  return context?.skipViewTracking === true
}

const isReadDisguisedAsUpdate = (operation: string, req?: { method?: string }): boolean => {
  return operation === 'update' && req?.method === 'GET'
}

const shouldCleanupAudio = (doc: { status?: string; audioUrl?: string | null }): boolean => {
  return doc.status !== 'published' && Boolean(doc.audioUrl)
}

const hasRequiredAudioEnv = (): boolean => {
  const hasEnvCredentials = Boolean(
    process.env.GOOGLE_APPLICATION_PROJECT_ID &&
      process.env.GOOGLE_CLIENT_EMAIL &&
      process.env.GOOGLE_APPLICATION_PRIVATE_KEY,
  )

  const hasFileCredentials = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS_PATH)

  return (hasEnvCredentials || hasFileCredentials) && Boolean(process.env.UPLOADTHING_TOKEN)
}

interface ContentChangeAnalysis {
  statusChangedToPublished: boolean
  titleChanged: boolean
  layoutChanged: boolean
  contentChanged: boolean
}

const analyseContentChanges = (
  doc: { name?: string; layout?: unknown; status?: string },
  previousDoc: { name?: string; layout?: unknown; status?: string } | null | undefined,
  operation: 'create' | 'update',
): ContentChangeAnalysis => {
  const statusChangedToPublished =
    operation === 'update' && previousDoc?.status !== 'published' && doc.status === 'published'

  const titleChanged = doc.name !== previousDoc?.name
  const layoutChanged = hasRelevantLayoutChanged(doc.layout, previousDoc?.layout)

  const contentChanged =
    operation === 'create' ||
    !previousDoc ||
    titleChanged ||
    layoutChanged ||
    statusChangedToPublished

  return {
    statusChangedToPublished,
    titleChanged,
    layoutChanged,
    contentChanged,
  }
}

// We intentionally keep content analysis silent to reduce log noise

const cleanupAudioForUnpublished = async (
  doc: { id: string; name?: string; audioUrl?: string | null; status?: string },
  req: RequestContext,
): Promise<void> => {
  try {
    if (doc.audioUrl) {
      logInfo(`post ${doc.id}: removing audio for unpublished status`)
      await deleteAudioFromUploadthing(doc.audioUrl)
    }

    await req.payload.update({
      collection: 'blogPosts',
      id: doc.id,
      overrideAccess: true,
      data: { audioUrl: null },
      context: { triggerAfterChange: false, internalTask: true },
    })
  } catch (deleteError) {
    logError(`post ${doc.id}: failed to clean up audio`, deleteError)
  }
}

interface AudioGenerationPlan {
  shouldGenerate: boolean
  statusChangedToPublished: boolean
  contentChanged: boolean
  hasExistingAudio: boolean
}

const buildAudioGenerationPlan = (
  doc: { status?: string; audioUrl?: string | null },
  analysis: ContentChangeAnalysis,
  operation: 'create' | 'update',
): AudioGenerationPlan => {
  const isCreateAndPublished = operation === 'create' && doc.status === 'published'

  const shouldGenerate =
    isCreateAndPublished ||
    analysis.statusChangedToPublished ||
    (analysis.contentChanged && doc.status === 'published')

  return {
    shouldGenerate,
    statusChangedToPublished: analysis.statusChangedToPublished,
    contentChanged: analysis.contentChanged,
    hasExistingAudio: Boolean(doc.audioUrl),
  }
}

const deletePreviousAudioIfNeeded = async (
  operation: 'create' | 'update',
  previousDoc: { audioUrl?: string | null } | null | undefined,
) => {
  if (operation === 'update' && previousDoc?.audioUrl) {
    try {
      await deleteAudioFromUploadthing(previousDoc.audioUrl)
    } catch (deleteError) {
      logError('failed to delete previous audio asset', deleteError)
    }
  }
}

const triggerAudioGeneration = async (
  doc: { id: string; name: string; status?: string },
  _operation: 'create' | 'update',
  _analysis: ContentChangeAnalysis,
): Promise<void> => {
  audioGenerationLocks.add(doc.id)

  const isDevelopment = process.env.NODE_ENV === 'development'
  const baseUrl = isDevelopment
    ? 'http://localhost:3000'
    : (process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000')
  const apiUrl = `${baseUrl}/api/generate-audio/${doc.id}`

  fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    signal: createTimeoutSignal(5 * 60 * 1000),
  })
    .then(async (response) => {
      if (!response.ok) {
        logWarn(`post ${doc.id}: audio API responded ${response.status} ${response.statusText}`)

        try {
          const errorData = await response.json()
          logWarn(`post ${doc.id}: audio API details ${JSON.stringify(errorData)}`)
        } catch {
          logWarn(`post ${doc.id}: audio API error body unavailable`)
        }
      }
    })
    .catch((error) => {
      logError(`post ${doc.id}: audio API call failed`, error)
    })
    .finally(() => {
      audioGenerationLocks.delete(doc.id)
    })
}

// Hook that triggers audio generation only for published posts
export const generateAudioAfterChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  context,
  req,
}) => {
  logInfo(`hook invoked for post ${doc.id} (${operation}) status=${doc.status}`)

  // Check context flags to prevent infinite loops and skip internal tasks
  if (shouldSkipForContext(context)) {
    logInfo(`skip ${doc.id}: internal context flag`)
    return doc
  }

  if (shouldSkipForViewTracking(context)) {
    logInfo(`skip ${doc.id}: view tracking update`)
    return doc
  }

  if (isReadDisguisedAsUpdate(operation, req)) {
    logInfo(`skip ${doc.id}: GET update request`)
    return doc
  }

  // Check if audio generation is already in progress for this post
  if (audioGenerationLocks.has(doc.id)) {
    logInfo(`skip ${doc.id}: generation already in progress`)
    return doc
  }

  // Handle audio cleanup for unpublished posts
  if (shouldCleanupAudio(doc)) {
    await cleanupAudioForUnpublished(doc, req as RequestContext)
    return { ...doc, audioUrl: null }
  }

  // Only generate audio for published posts
  if (doc.status !== 'published') {
    logInfo(`skip ${doc.id}: status ${doc.status}`)
    return doc
  }

  // Check environment variables
  if (!hasRequiredAudioEnv()) {
    logWarn(
      'skip: missing audio environment variables (GOOGLE credentials and UPLOADTHING_TOKEN required)',
    )
    return doc
  }

  try {
    const analysis = analyseContentChanges(doc, previousDoc, operation)

    if (operation === 'update' && !analysis.titleChanged && !analysis.layoutChanged) {
      logInfo(`skip ${doc.id}: no title or rich content changes`)
      return doc
    }

    const plan = buildAudioGenerationPlan(doc, analysis, operation)

    if (operation === 'update' && plan.hasExistingAudio && !plan.contentChanged) {
      logInfo(`skip ${doc.id}: audio up to date`)
      return doc
    }

    if (!plan.shouldGenerate) {
      logInfo(`skip ${doc.id}: plan indicates no generation needed`)
      return doc
    }

    await deletePreviousAudioIfNeeded(operation, previousDoc)

    logInfo(`generate ${doc.id}: dispatching audio job`)
    await triggerAudioGeneration(doc, operation, analysis)
  } catch (error) {
    logError('hook execution failed', error)
    // Remove lock on error
    audioGenerationLocks.delete(doc.id)
  }
  return doc
}

// Hook to delete audio file when a blog post is deleted
export const deleteAudioBeforeDelete: CollectionBeforeDeleteHook = async ({ req, id }) => {
  try {
    // Fetch the document to get the audio URL before deletion
    const doc = await req.payload.findByID({
      collection: 'blogPosts',
      id,
      depth: 0,
    })

    if (doc.audioUrl) {
      await deleteAudioFromUploadthing(doc.audioUrl)
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : `unknown error: ${String(error)}`
    logError(`post ${id}: failed to delete audio asset (${message})`)
  }

  return true
}
