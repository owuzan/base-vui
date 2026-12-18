import { onScopeDispose } from 'vue'

export interface UseTypeaheadOptions {
  /** Labels of the items, in order. Disabled items should be `null`. */
  labels: () => Array<string | null>
  currentIndex: () => number
  onMatch: (index: number) => void
  /** Reset delay for the search buffer, in ms. */
  timeout?: number
}

/** Type-to-select: accumulates printable keys and highlights the next item starting with them. */
export function useTypeahead(options: UseTypeaheadOptions) {
  let buffer = ''
  let timer: ReturnType<typeof setTimeout> | undefined

  const reset = () => {
    buffer = ''
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }
  onScopeDispose(reset)

  /** Returns true when the key was consumed. */
  function onKeydown(event: KeyboardEvent): boolean {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return false
    if (event.key === ' ' && buffer === '') return false

    buffer += event.key.toLowerCase()
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(reset, options.timeout ?? 750)

    const labels = options.labels().map((label) => label?.trim().toLowerCase() ?? null)
    const count = labels.length
    if (count === 0) return true
    const current = options.currentIndex()
    const repeated = buffer.split('').every((char) => char === buffer[0])
    const search = repeated ? buffer[0] : buffer
    const start = repeated || current < 0 ? current + 1 : current

    for (let offset = 0; offset < count; offset++) {
      const index = (((start + offset) % count) + count) % count
      if (labels[index]?.startsWith(search)) {
        options.onMatch(index)
        break
      }
    }
    return true
  }

  /** Whether a search is in progress (Space then continues it). */
  const isTyping = () => buffer !== ''

  return { onKeydown, reset, isTyping }
}
