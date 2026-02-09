const DEBUG = import.meta.env.VITE_DEBUG === 'true'

export function dlog(...args: unknown[]) {
  if (DEBUG) console.log('[DEBUG]', ...args)
}

export function dwarn(...args: unknown[]) {
  if (DEBUG) console.warn('[DEBUG]', ...args)
}

export function derr(...args: unknown[]) {
  if (DEBUG) console.error('[DEBUG]', ...args)
}
