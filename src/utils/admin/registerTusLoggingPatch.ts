'use client'

import * as tus from 'tus-js-client'

const LOG_ENDPOINT = '/api/storage-bunny/tus-error'
const WINDOW_FLAG = '__bunnyTusUploadPatched__'

type SerializableError = {
  message: string
  stack?: string
  name?: string
}

type SerializableFile = {
  name?: string
  size?: number
  type?: string
}

const toSerializableError = (err: unknown): SerializableError => {
  if (err instanceof Error) {
    return {
      message: err.message,
      stack: err.stack,
      name: err.name,
    }
  }

  return {
    message: typeof err === 'string' ? err : 'Unknown error',
  }
}

const toSerializableFile = (file?: File | null): SerializableFile | null => {
  if (!file) {
    return null
  }

  return {
    name: file.name,
    size: file.size,
    type: file.type,
  }
}

const logTusError = async (
  error: SerializableError,
  context: {
    endpoint?: string
    headers?: Record<string, unknown>
    metadata?: Record<string, unknown>
    file?: SerializableFile | null
  },
): Promise<void> => {
  try {
    await fetch(LOG_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...context,
        error,
        timestamp: new Date().toISOString(),
      }),
      keepalive: true,
    })
  } catch (loggingError) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('Failed to log TUS error', loggingError)
    }
  }
}

const patchTusUpload = () => {
  if (globalThis.window === undefined) {
    return
  }

  const globalTarget = globalThis as Record<string, unknown>

  if (globalTarget[WINDOW_FLAG]) {
    return
  }

  const OriginalUpload = tus.Upload

  type UploadCtorParams = ConstructorParameters<typeof tus.Upload>
  type UploadOptions = UploadCtorParams extends [unknown, infer U] ? U : Record<string, unknown>
  ;(tus as { Upload: typeof tus.Upload }).Upload = function PatchedTusUpload(
    file: File,
    options?: UploadOptions,
  ) {
    const normalizedOptions = (options ?? {}) as UploadOptions & {
      onError?: (error: unknown) => void
      endpoint?: string
      headers?: Record<string, unknown>
      metadata?: Record<string, unknown>
    }
    const originalOnError = normalizedOptions.onError

    normalizedOptions.onError = function patchedOnError(err) {
      void logTusError(toSerializableError(err), {
        endpoint: normalizedOptions.endpoint,
        headers: normalizedOptions.headers as Record<string, unknown> | undefined,
        metadata: normalizedOptions.metadata as Record<string, unknown> | undefined,
        file: toSerializableFile(file),
      })

      if (typeof originalOnError === 'function') {
        return originalOnError.call(this, err)
      }
    }

    return new OriginalUpload(file, normalizedOptions)
  } as unknown as typeof tus.Upload

  const patchedUpload = (tus as { Upload: typeof tus.Upload }).Upload
  patchedUpload.prototype = OriginalUpload.prototype
  Object.setPrototypeOf(patchedUpload, OriginalUpload)

  globalTarget[WINDOW_FLAG] = true
}

patchTusUpload()
