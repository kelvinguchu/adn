type BreakerState = {
  failureCount: number
  openedAt: number | null
}

type CircuitBreakerOptions = {
  cooldownMs?: number
  failureThreshold?: number
}

type RetryOptions = {
  baseDelayMs?: number
  maxAttempts?: number
}

const states = new Map<string, BreakerState>()

const DEFAULT_FAILURE_THRESHOLD = 3
const DEFAULT_COOLDOWN_MS = 120_000
const DEFAULT_MAX_ATTEMPTS = 3
const DEFAULT_BASE_DELAY_MS = 250

const isNetworkLikeError = (error: unknown): boolean => {
  if (!(error instanceof Error)) {
    return false
  }

  const message = error.message.toLowerCase()
  return (
    message.includes('fetch failed') ||
    message.includes('transport error') ||
    message.includes('aggregateerror') ||
    message.includes('timeout') ||
    message.includes('timed out') ||
    message.includes('econnreset') ||
    message.includes('enotfound') ||
    message.includes('eai_again')
  )
}

const wait = (durationMs: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, durationMs))

const getState = (service: string): BreakerState => {
  const existing = states.get(service)
  if (existing) {
    return existing
  }

  const initial: BreakerState = {
    failureCount: 0,
    openedAt: null,
  }
  states.set(service, initial)
  return initial
}

const isOpen = (service: string, cooldownMs: number): boolean => {
  const state = getState(service)
  if (state.openedAt === null) {
    return false
  }

  const elapsed = Date.now() - state.openedAt
  if (elapsed >= cooldownMs) {
    state.openedAt = null
    state.failureCount = 0
    return false
  }

  return true
}

const markSuccess = (service: string): void => {
  const state = getState(service)
  state.failureCount = 0
  state.openedAt = null
}

const markFailure = (service: string, threshold: number): void => {
  const state = getState(service)
  state.failureCount += 1

  if (state.failureCount >= threshold) {
    state.openedAt = Date.now()
  }
}

export async function runWithCircuitBreaker<T>(
  service: string,
  operation: () => Promise<T>,
  options: CircuitBreakerOptions = {},
): Promise<T> {
  const failureThreshold = options.failureThreshold ?? DEFAULT_FAILURE_THRESHOLD
  const cooldownMs = options.cooldownMs ?? DEFAULT_COOLDOWN_MS

  if (isOpen(service, cooldownMs)) {
    throw new Error(`Circuit open for ${service}`)
  }

  try {
    const result = await operation()
    markSuccess(service)
    return result
  } catch (error) {
    if (isNetworkLikeError(error)) {
      markFailure(service, failureThreshold)
    }
    throw error
  }
}

export async function runWithRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS
  const baseDelayMs = options.baseDelayMs ?? DEFAULT_BASE_DELAY_MS

  let lastError: unknown

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation()
    } catch (error) {
      lastError = error

      const isLastAttempt = attempt === maxAttempts
      if (isLastAttempt || !isNetworkLikeError(error)) {
        break
      }

      const backoffMs = baseDelayMs * 2 ** (attempt - 1)
      await wait(backoffMs)
    }
  }

  throw lastError
}
