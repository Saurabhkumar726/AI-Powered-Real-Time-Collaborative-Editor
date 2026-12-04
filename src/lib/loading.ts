// src/lib/loading.ts

export const LOADING_DURATIONS = {
  LANDING_INITIAL_MS: 3500,
  NORMAL_PAGE_MS: 2000,
  SIGN_IN_MS: 4000,
  LOGOUT_MS: 4000,
} as const

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Ensures an async operation runs alongside a minimum visual loading duration.
 * - If the operation finishes faster than `minMs`, waits until `minMs` elapses.
 * - If the operation takes longer than `minMs`, resolves as soon as it finishes.
 * - By default (`waitOnError: false`), errors surface immediately without artificial delay.
 */
export async function withMinimumLoadingTime<T>(
  promise: Promise<T>,
  minMs: number = LOADING_DURATIONS.NORMAL_PAGE_MS,
  options: { waitOnError?: boolean } = {}
): Promise<T> {
  const { waitOnError = false } = options
  const start = Date.now()

  try {
    const result = await promise
    const elapsed = Date.now() - start
    if (elapsed < minMs) {
      await delay(minMs - elapsed)
    }
    return result
  } catch (error) {
    if (waitOnError) {
      const elapsed = Date.now() - start
      if (elapsed < minMs) {
        await delay(minMs - elapsed)
      }
    }
    throw error
  }
}
