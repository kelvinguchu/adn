import 'dotenv/config'
import textToSpeech from '@google-cloud/text-to-speech'
import type { TextToSpeechClient } from '@google-cloud/text-to-speech'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const LOG_PREFIX = '[tts]'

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

type GoogleCredentials = {
  projectId: string
  credentials: {
    client_email: string
    private_key: string
  }
}

const buildCredentialsFromEnv = (): GoogleCredentials | null => {
  const projectId = process.env.GOOGLE_APPLICATION_PROJECT_ID
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL
  const privateKey = process.env.GOOGLE_APPLICATION_PRIVATE_KEY

  if (!projectId || !clientEmail || !privateKey) {
    return null
  }

  return {
    projectId,
    credentials: {
      client_email: clientEmail,
      private_key: privateKey.replaceAll(String.raw`\n`, '\n'),
    },
  }
}

const buildCredentialsFromFile = (): GoogleCredentials | null => {
  const explicitPath = process.env.GOOGLE_APPLICATION_CREDENTIALS_PATH
  const fallbackPath = path.resolve(process.cwd(), 'google-credentials.json')
  const filePath = explicitPath ? path.resolve(process.cwd(), explicitPath) : fallbackPath

  if (!existsSync(filePath)) {
    return null
  }

  try {
    const raw = readFileSync(filePath, 'utf8')
    const parsed = JSON.parse(raw) as {
      project_id?: string
      client_email?: string
      private_key?: string
    }

    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
      throw new Error(
        'Missing required fields in credentials file: project_id, client_email, or private_key',
      )
    }

    return {
      projectId: parsed.project_id,
      credentials: {
        client_email: parsed.client_email,
        private_key: parsed.private_key,
      },
    }
  } catch (error) {
    logWarn(`failed to read credentials file at ${filePath}`, error)
    return null
  }
}

const getGoogleCloudCredentials = (): GoogleCredentials | null => {
  const envCredentials = buildCredentialsFromEnv()
  if (envCredentials) {
    return envCredentials
  }

  const fileCredentials = buildCredentialsFromFile()
  if (fileCredentials) {
    return fileCredentials
  }

  if (process.env.CI) {
    return null
  }

  throw new Error(
    'Google Cloud credentials not found. Please set the individual environment variables or provide a google-credentials.json file.',
  )
}

let client: TextToSpeechClient | null = null

const getClient = (): TextToSpeechClient | null => {
  if (client) return client

  try {
    const credentials = getGoogleCloudCredentials()
    if (credentials) {
      client = new textToSpeech.TextToSpeechClient({
        ...credentials,
        timeout: 120000,
        retrySettings: {
          totalTimeoutMillis: 180000,
          initialRetryDelayMillis: 1000,
          retryDelayMultiplier: 2,
          maxRetryDelayMillis: 30000,
          maxRetries: 3,
        },
      })
      return client
    }
  } catch (error) {
    logWarn('could not initialize Google Cloud TTS client', error)
  }

  return null
}

const RETRY_CONFIG = {
  maxRetries: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
}

const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const calculateBackoffDelay = (attempt: number): number => {
  const delay = RETRY_CONFIG.baseDelayMs * Math.pow(RETRY_CONFIG.backoffMultiplier, attempt)
  return Math.min(delay, RETRY_CONFIG.maxDelayMs)
}

export async function generateAudioFromText(textToSynthesize: string): Promise<Buffer> {
  const ttsClient = getClient()

  if (!ttsClient) {
    throw new Error(
      'Google Cloud TTS client is not available. Please check your credentials configuration.',
    )
  }

  logInfo(`synthesizing text (${textToSynthesize.length} chars) using Google TTS`)

  const request = {
    input: { text: textToSynthesize },
    voice: {
      languageCode: 'en-US',
      name: 'en-US-Chirp-HD-F',
    },
    audioConfig: { audioEncoding: 'MP3' as const },
  }

  let lastError: Error | null = null
  const totalAttempts = RETRY_CONFIG.maxRetries + 1

  for (let attemptIndex = 0; attemptIndex < totalAttempts; attemptIndex += 1) {
    const attemptNumber = attemptIndex + 1

    try {
      logInfo(`calling Google TTS API (attempt ${attemptNumber}/${totalAttempts})`)

      const [response] = await ttsClient.synthesizeSpeech(request)

      if (!response?.audioContent) {
        const error = new Error('No audio content received from Google TTS')
        throw error
      }

      const audioContent = response.audioContent
      const audioBuffer =
        audioContent instanceof Uint8Array
          ? Buffer.from(audioContent)
          : Buffer.from(audioContent, 'base64')
      logInfo(
        `tts synthesis succeeded on attempt ${attemptNumber}/${totalAttempts} (${audioBuffer.length} bytes)`,
      )

      return audioBuffer
    } catch (error) {
      const normalizedError = error instanceof Error ? error : new Error(String(error))
      lastError = normalizedError

      const hasMoreAttempts = attemptIndex < totalAttempts - 1
      const retryable = hasMoreAttempts && isRetryableError(normalizedError)

      if (!retryable) {
        logError(`tts failed on attempt ${attemptNumber}/${totalAttempts}`, normalizedError)
        break
      }

      const delay = calculateBackoffDelay(attemptIndex)
      const retriesLeft = totalAttempts - attemptNumber
      logWarn(
        `tts attempt ${attemptNumber}/${totalAttempts} failed; retrying in ${delay}ms (${retriesLeft} attempt(s) left)`,
        normalizedError,
      )
      await sleep(delay)
    }
  }

  throw lastError || new Error('TTS generation failed after all retries')
}

function isRetryableError(error: unknown): boolean {
  if (!error) return false

  const errorMessage = (error as { message?: string }).message?.toLowerCase() || ''
  const errorCode = (error as { code?: string | number }).code

  if (errorMessage.includes('timeout') || errorMessage.includes('deadline exceeded')) {
    return true
  }

  if (errorCode === 8) {
    return true
  }

  if (errorCode === 14) {
    return true
  }

  if (errorCode === 13) {
    return true
  }

  if (errorCode === 3) {
    return false
  }

  return true
}
