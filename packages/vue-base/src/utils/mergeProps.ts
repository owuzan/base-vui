import { normalizeClass, normalizeStyle } from 'vue'

type Props = Record<string, unknown>

const isHandlerKey = (key: string) => /^on[A-Z]/.test(key)

/** Merges props left to right: class/style combine, handlers chain, `undefined` never overrides. */
export function mergeProps(...sources: Array<Props | null | undefined>): Props {
  const result: Props = {}
  for (const source of sources) {
    if (!source) continue
    for (const key in source) {
      const value = source[key]
      if (key === 'class') {
        result.class = normalizeClass([result.class, value])
      } else if (key === 'style') {
        result.style = normalizeStyle([result.style, value] as Parameters<typeof normalizeStyle>[0])
      } else if (isHandlerKey(key) && value != null) {
        const existing = result[key]
        if (existing == null || existing === value) {
          result[key] = value
        } else {
          result[key] = ([] as unknown[]).concat(existing, value)
        }
      } else if (value !== undefined) {
        result[key] = value
      }
    }
  }
  return result
}

export type BaseUIEvent<E extends Event = Event> = E & {
  /** Prevents the handlers merged to the left (Base UI's internal logic) from running. */
  preventBaseUIHandler: () => void
  readonly baseUIHandlerPrevented?: boolean
}

export type MergePropsInput<P extends Props = Props> =
  P | ((merged: Props) => P | null | undefined) | null | undefined

type Handler = (...args: unknown[]) => unknown

const isEventKey = (key: string) => key.length > 2 && isHandlerKey(key)

function toHandler(value: unknown): Handler | undefined {
  if (typeof value === 'function') return value as Handler
  if (Array.isArray(value)) {
    const fns = value.filter((fn): fn is Handler => typeof fn === 'function')
    return (...args) => {
      let result: unknown
      for (const fn of fns) result = fn(...args)
      return result
    }
  }
  return undefined
}

/** Adds `preventBaseUIHandler()` to a DOM event; it does not call `preventDefault()`. */
export function makeEventPreventable<E extends Event>(event: E): BaseUIEvent<E> {
  const preventable = event as BaseUIEvent<E> & { baseUIHandlerPrevented?: boolean }
  if (!preventable.preventBaseUIHandler) {
    preventable.preventBaseUIHandler = () => {
      preventable.baseUIHandlerPrevented = true
    }
  }
  return preventable
}

/** Concatenates classes right to left: `mergeClassNames('a', 'b')` is `'b a'`. */
export function mergeClassNames(ours: unknown, theirs: unknown): string | undefined {
  return normalizeClass([theirs, ours]) || undefined
}

function mergeEventHandlers(ours: unknown, theirs: unknown): unknown {
  const theirHandler = toHandler(theirs)
  const ourHandler = toHandler(ours)
  if (!theirHandler) return ours
  if (!ourHandler) return theirs
  return (event: unknown, ...args: unknown[]) => {
    if (event instanceof Event) {
      const preventable = makeEventPreventable(event)
      const result = theirHandler(preventable, ...args)
      if (!preventable.baseUIHandlerPrevented) ourHandler(preventable, ...args)
      return result
    }
    const result = theirHandler(event, ...args)
    ourHandler(event, ...args)
    return result
  }
}

function mergeOne(merged: Props, input: MergePropsInput): Props {
  if (typeof input === 'function') return { ...input(merged) }
  if (!input) return merged
  for (const key in input) {
    const value = input[key]
    if (key === 'class' || key === 'className') {
      const merge = mergeClassNames(merged.class, value)
      if (merge === undefined) delete merged.class
      else merged.class = merge
    } else if (key === 'style') {
      if (value != null) {
        merged.style = normalizeStyle([merged.style, value] as Parameters<typeof normalizeStyle>[0])
      }
    } else if (isEventKey(key) && (value === undefined || toHandler(value))) {
      merged[key] = mergeEventHandlers(merged[key], value)
    } else {
      merged[key] = value
    }
  }
  return merged
}

/**
 * Base UI's `mergeProps`: rightmost plain props win, `class`/`className` concatenate right to left,
 * `style` objects merge, and event handlers run right to left. A handler can call
 * `event.preventBaseUIHandler()` to skip the handlers merged to its left. Function arguments
 * receive the props merged so far and replace them.
 */
export function mergeBaseUIProps(...props: MergePropsInput[]): Props {
  return mergePropsN(props)
}

/** `mergeBaseUIProps` for an array of props. */
export function mergePropsN(props: MergePropsInput[]): Props {
  let merged: Props = {}
  for (const input of props) merged = mergeOne(merged, input)
  return merged
}
