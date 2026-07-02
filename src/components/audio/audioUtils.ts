import 'dotenv/config'
import { generateAudioFromText } from './textToSpeech'
import { UTApi, UTFile } from 'uploadthing/server'
import { BlogPost } from '../../payload-types'
import { runWithCircuitBreaker, runWithRetry } from '../../lib/circuitBreaker'

const LOG_PREFIX = '[audio-utils]'

const logInfo = (message: string) => {
  console.log(`${LOG_PREFIX} ${message}`)
}

const logWarn = (message: string, error?: unknown) => {
  if (error !== undefined) {
    console.warn(`${LOG_PREFIX} ${message}`, error)
    return
  }

  console.warn(`${LOG_PREFIX} ${message}`)
}

const logError = (message: string, error?: unknown) => {
  if (error !== undefined) {
    console.error(`${LOG_PREFIX} ${message}`, error)
    return
  }

  console.error(`${LOG_PREFIX} ${message}`)
}

interface LexicalNode {
  type?: string
  text?: string
  children?: LexicalNode[]
  [key: string]: unknown
}

type LayoutBlock = NonNullable<BlogPost['layout']>[number]

const extractTextFromLexicalNode = (node: LexicalNode): string => {
  if (node.type === 'text') {
    return node.text || ''
  }

  if (Array.isArray(node.children) && node.children.length > 0) {
    return node.children.map(extractTextFromLexicalNode).join(' ')
  }

  return ''
}

const isRichTextBlock = (
  block: LayoutBlock,
): block is Extract<LayoutBlock, { blockType: 'richtext' }> => block.blockType === 'richtext'

const isCoverBlock = (block: LayoutBlock): block is Extract<LayoutBlock, { blockType: 'cover' }> =>
  block.blockType === 'cover'

const extractTextFromRichTextBlock = (
  block: Extract<LayoutBlock, { blockType: 'richtext' }> | undefined,
): string | null => {
  if (!block) return null

  const children = block.content?.root?.children
  if (!Array.isArray(children) || children.length === 0) {
    return null
  }
  const blockText = children.map(extractTextFromLexicalNode).join(' ')

  if (!blockText) {
    return null
  }
  return blockText
}

const extractTextFromCoverBlock = (
  block: Extract<LayoutBlock, { blockType: 'cover' }> | undefined,
): string[] => {
  if (!block) return []

  const textParts: string[] = []

  const headingChildren = block.heading?.root?.children
  if (Array.isArray(headingChildren) && headingChildren.length > 0) {
    const headingText = headingChildren.map(extractTextFromLexicalNode).join(' ')
    if (headingText) {
      textParts.push(headingText)
    }
  }

  if (block.subheading) {
    textParts.push(block.subheading)
  }

  return textParts
}

export const extractTextFromLayout = (layout: LayoutBlock[] = []): string => {
  const coverText: string[] = []
  const richText: string[] = []

  for (const block of layout) {
    if (isCoverBlock(block)) {
      const coverParts = extractTextFromCoverBlock(block)
      if (coverParts.length > 0) {
        coverText.push(...coverParts)
      }
      continue
    }

    if (isRichTextBlock(block)) {
      const blockText = extractTextFromRichTextBlock(block)
      if (blockText) {
        richText.push(blockText)
      }
    }
  }

  return [...coverText, ...richText].join('\n\n')
}

const GOOGLE_TTS_CHARACTER_LIMIT = 1500 // Stay well within Google TTS limits while reducing chunk count
const SENTENCE_ENDERS = ['. ', '! ', '? ']
const SOFT_BREAK_POINTS = [
  '; ',
  ', ',
  ' and ',
  ' or ',
  ' but ',
  ' the ',
  ' is ',
  ' was ',
  ' are ',
  ' were ',
  ' ',
]
const FORCE_SPLIT_LOOKBACK = 50

const findBreakIndex = (text: string, maxSize: number, points: string[]): number => {
  const limit = Math.min(maxSize, text.length)
  const segment = text.slice(0, limit)

  for (const point of points) {
    const lastIndex = segment.lastIndexOf(point)
    if (lastIndex > -1) {
      return lastIndex + point.length
    }
  }

  return -1
}

const findForcedBreakIndex = (text: string, maxSize: number): number => {
  const limit = Math.min(maxSize, text.length)

  for (let i = limit; i > Math.max(0, limit - FORCE_SPLIT_LOOKBACK); i -= 1) {
    if (text[i] === ' ') {
      return i + 1
    }
  }

  logWarn(`force-splitting text at character ${limit} due to missing break point`)

  return limit
}

const resolveBreakIndex = (text: string, maxSize: number): number => {
  const sentenceBreak = findBreakIndex(text, maxSize, SENTENCE_ENDERS)
  if (sentenceBreak !== -1) {
    return sentenceBreak
  }

  const softBreak = findBreakIndex(text, maxSize, SOFT_BREAK_POINTS)
  if (softBreak !== -1) {
    return softBreak
  }

  return findForcedBreakIndex(text, maxSize)
}

export const chunkText = (text: string): string[] => {
  const chunks: string[] = []
  let remaining = text.trim()

  while (remaining.length > 0) {
    if (remaining.length <= GOOGLE_TTS_CHARACTER_LIMIT) {
      chunks.push(remaining)
      break
    }

    const breakIndex = resolveBreakIndex(remaining, GOOGLE_TTS_CHARACTER_LIMIT)
    const chunk = remaining.slice(0, breakIndex).trim()

    if (chunk.length > 0) {
      chunks.push(chunk)
    }

    remaining = remaining.slice(breakIndex).trim()
  }

  return chunks.filter((chunk) => chunk.length > 0)
}

export const concatenateAudioBuffers = (audioBuffers: Buffer[]): Buffer | null => {
  if (audioBuffers.length === 0) return null
  if (audioBuffers.length === 1) return audioBuffers[0]

  const combinedBuffer = Buffer.concat(audioBuffers)
  logInfo(
    `combined ${audioBuffers.length} chunk(s) into audio buffer (${combinedBuffer.length} bytes)`,
  )

  return combinedBuffer
}

const MAX_CHUNK_ATTEMPTS = 2
const WAIT_BETWEEN_RETRIES_MS = 2000

type ChunkFailure = {
  index: number
  chunk: string
  error: Error
}

const wait = (durationMs: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, durationMs))

const prepareSynthesisText = (layoutText: string): string => layoutText.trim()

const synthesizeChunkWithRetry = async (
  chunk: string,
  chunkIndex: number,
  totalChunks: number,
): Promise<{ buffer: Buffer | null; error: Error | null }> => {
  let lastError: Error | null = null

  for (let attempt = 1; attempt <= MAX_CHUNK_ATTEMPTS; attempt += 1) {
    try {
      if (attempt > 1) {
        logInfo(
          `retrying chunk ${chunkIndex}/${totalChunks} (attempt ${attempt}/${MAX_CHUNK_ATTEMPTS})`,
        )
        await wait(WAIT_BETWEEN_RETRIES_MS)
      }

      const buffer = await generateAudioFromText(chunk)

      if (buffer && buffer.length > 0) {
        return { buffer, error: null }
      }

      lastError = new Error('No audio data returned')
      logWarn(`chunk ${chunkIndex} returned no audio data`)
    } catch (error) {
      const normalizedError = error instanceof Error ? error : new Error(String(error))
      lastError = normalizedError
      logWarn(
        `chunk ${chunkIndex} failed on attempt ${attempt}/${MAX_CHUNK_ATTEMPTS}`,
        normalizedError,
      )
    }
  }

  return { buffer: null, error: lastError }
}

const synthesizeChunks = async (
  chunks: string[],
): Promise<{
  buffers: Buffer[]
  failures: ChunkFailure[]
}> => {
  const buffers: Buffer[] = []
  const failures: ChunkFailure[] = []

  for (let index = 0; index < chunks.length; index += 1) {
    const chunk = chunks[index]
    const displayIndex = index + 1

    const { buffer, error } = await synthesizeChunkWithRetry(chunk, displayIndex, chunks.length)

    if (buffer) {
      buffers.push(buffer)
      continue
    }

    logError(`chunk ${displayIndex} failed after retries`, error)

    failures.push({
      index: displayIndex,
      chunk,
      error: error ?? new Error('Unknown error'),
    })
  }

  return { buffers, failures }
}

const logSynthesisOutcome = (buffers: Buffer[], totalChunks: number): void => {
  const successRate = buffers.length / totalChunks

  logInfo(
    `synthesis completed with ${buffers.length}/${totalChunks} successful chunk(s) (${(successRate * 100).toFixed(1)}% success rate)`,
  )
}

const assertBuffersAreUsable = (
  buffers: Buffer[],
  totalChunks: number,
  failures: ChunkFailure[],
): void => {
  if (buffers.length === 0) {
    throw new Error(`All text chunks failed to convert to audio (0/${totalChunks} successful)`)
  }

  const successRate = buffers.length / totalChunks

  if (successRate < 0.5) {
    throw new Error(
      `Too many chunks failed: only ${buffers.length}/${totalChunks} chunks succeeded. Aborting to maintain audio quality.`,
    )
  }

  if (failures.length > 0) {
    logWarn(
      `${failures.length} chunk(s) failed, continuing with ${buffers.length} successful chunk(s)`,
    )
    logWarn(`failed chunk indices: ${failures.map((failure) => failure.index).join(', ')}`)
  }
}

const createUploadClient = (): UTApi => {
  const uploadthingKey = process.env.UPLOADTHING_TOKEN
  logInfo(`uploadthing token ${uploadthingKey ? 'found' : 'missing'}`)

  return new UTApi({
    token: uploadthingKey,
  })
}

const buildAudioFilename = (post: { slug?: string; id: string }): string =>
  `audio-${post.slug || post.id}-${Date.now()}.mp3`

type UploadResponse = Awaited<ReturnType<UTApi['uploadFiles']>>

const extractUploadUrl = (response: UploadResponse): string | null => {
  const firstEntry = response?.at(0)
  return firstEntry?.data?.url ?? null
}

const uploadAudioBuffer = async (
  buffer: Buffer,
  filename: string,
  utapi: UTApi,
): Promise<string> => {
  const audioData = new Uint8Array(buffer)
  const fileToUpload = new UTFile([audioData], filename)
  logInfo(`uploading audio file "${filename}" (${buffer.length} bytes) to uploadthing`)

  try {
    const response = await runWithCircuitBreaker(
      'uploadthing',
      () =>
        runWithRetry(() => utapi.uploadFiles([fileToUpload]), {
          maxAttempts: 3,
          baseDelayMs: 300,
        }),
      { failureThreshold: 2, cooldownMs: 120_000 },
    )

    const url = extractUploadUrl(response)
    if (!url) {
      throw new Error('Uploadthing upload failed or did not return a URL')
    }

    logInfo(`audio uploaded successfully: ${url}`)
    return url
  } catch (error) {
    const normalizedError = error instanceof Error ? error : new Error(String(error))
    logError('uploadthing upload failed', normalizedError)
    throw new Error(`Uploadthing upload failed: ${normalizedError.message}`)
  }
}

export const generateAudioForPost = async (post: {
  id: string
  name?: string
  slug?: string
  layout?: LayoutBlock[]
  audioUrl?: string
}): Promise<string | null> => {
  try {
    const slugSuffix = post.slug ? ` (${post.slug})` : ''
    logInfo(`starting audio generation for post ${post.id}${slugSuffix}`)

    const layoutText = extractTextFromLayout(post.layout)
    logInfo(`extracted ${layoutText.length} characters from cover and richtext blocks`)

    const fullTextToSynthesize = prepareSynthesisText(layoutText)

    if (!fullTextToSynthesize) {
      logWarn('no cover or richtext content available for synthesis')
      return null
    }

    const textChunks = chunkText(fullTextToSynthesize)
    logInfo(
      `prepared ${textChunks.length} chunk(s) for synthesis (${fullTextToSynthesize.length} characters)`,
    )

    if (textChunks.length === 0) {
      logWarn('text chunking produced no segments')
      return null
    }

    const { buffers, failures } = await synthesizeChunks(textChunks)

    logSynthesisOutcome(buffers, textChunks.length)
    assertBuffersAreUsable(buffers, textChunks.length, failures)

    logInfo(`concatenating ${buffers.length} audio chunk(s)`)
    const finalAudioBuffer = concatenateAudioBuffers(buffers)

    if (!finalAudioBuffer) {
      throw new Error('Failed to concatenate audio buffers')
    }

    logInfo(`final audio size ${finalAudioBuffer.length} bytes`)
    const utapi = createUploadClient()
    const filename = buildAudioFilename(post)
    logInfo(`upload filename ${filename}`)

    return await uploadAudioBuffer(finalAudioBuffer, filename, utapi)
  } catch (error) {
    logError(`failed to generate audio for post ${post.id}`, error)
    throw error
  }
}

export const deleteAudioFromUploadthing = async (audioUrl: string): Promise<void> => {
  try {
    if (!audioUrl) return

    const urlParts = audioUrl.split('/')
    const fileKey = urlParts.at(-1)

    if (!fileKey) {
      logWarn(`could not extract file key from audio URL ${audioUrl}`)
      return
    }

    const utapi = new UTApi()
    await runWithCircuitBreaker(
      'uploadthing',
      () =>
        runWithRetry(() => utapi.deleteFiles([fileKey]), {
          maxAttempts: 3,
          baseDelayMs: 300,
        }),
      {
        failureThreshold: 2,
        cooldownMs: 120_000,
      },
    )
    logInfo(`deleted audio file ${fileKey}`)
  } catch (error) {
    logError('failed to delete audio file from uploadthing', error)
  }
}
