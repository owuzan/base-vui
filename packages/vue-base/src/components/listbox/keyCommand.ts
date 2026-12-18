export type ListboxMultiple = boolean | 'opt-in'

export interface ListKey {
  key: string
  code?: string
  shiftKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
}

export interface ListKeyContext {
  orientation: 'vertical' | 'horizontal'
  rtl: boolean
  /** Index of the item that holds the tab stop. */
  currentIndex: number | null
  count: number
  multiple: ListboxMultiple
  activateOnFocus: boolean
  /** macOS reserves Ctrl+Arrow and Cmd+Arrow. */
  mac: boolean
}

export type ListKeyCommand =
  | { type: 'move'; index: number; focusOnly: boolean }
  | { type: 'extend'; index: number }
  | { type: 'selectRange'; from: number; to: number; focusIndex: number }
  | { type: 'selectAll' }
  | { type: 'none' }

/** Option+Space on macOS toggles the focused item with multiple selection (matched by `code`). */
export function isMacToggleKey(key: ListKey, context: Pick<ListKeyContext, 'multiple' | 'mac'>) {
  return (
    context.mac &&
    context.multiple !== false &&
    key.altKey &&
    !key.ctrlKey &&
    !key.metaKey &&
    key.code === 'Space'
  )
}

function getArrowStep(key: string, context: ListKeyContext): -1 | 0 | 1 {
  let forwardKey = 'ArrowDown'
  let backwardKey = 'ArrowUp'
  if (context.orientation === 'horizontal') {
    forwardKey = context.rtl ? 'ArrowLeft' : 'ArrowRight'
    backwardKey = context.rtl ? 'ArrowRight' : 'ArrowLeft'
  }
  if (key === forwardKey) return 1
  return key === backwardKey ? -1 : 0
}

const isInList = (index: number, count: number) => index >= 0 && index < count

/** Resolves a key press on the list to a command (APG listbox pattern), or `null`. */
export function resolveListKeyCommand(
  key: ListKey,
  context: ListKeyContext,
): ListKeyCommand | null {
  const { currentIndex, count, multiple, mac } = context
  const { shiftKey, ctrlKey, metaKey, altKey } = key
  const step = getArrowStep(key.key, context)

  if (!shiftKey && !ctrlKey && !metaKey && !altKey) {
    if (count === 0) return null
    const fromIndex = currentIndex ?? 0
    let index: number
    if (step !== 0) index = Math.min(Math.max(fromIndex + step, 0), count - 1)
    else if (key.key === 'Home') index = 0
    else if (key.key === 'End') index = count - 1
    else return null
    return index === fromIndex ? { type: 'none' } : { type: 'move', index, focusOnly: false }
  }

  const ctrlOrMeta = ctrlKey || metaKey
  const shiftArrow = shiftKey && !ctrlOrMeta && !altKey && step !== 0

  if (!multiple) return shiftArrow ? { type: 'none' } : null

  const moveWithoutSelecting = mac ? altKey && !ctrlOrMeta : ctrlOrMeta && !altKey
  if (
    (multiple === 'opt-in' || context.activateOnFocus) &&
    moveWithoutSelecting &&
    !shiftKey &&
    step !== 0 &&
    currentIndex != null
  ) {
    const index = currentIndex + step
    return isInList(index, count) ? { type: 'move', index, focusOnly: true } : { type: 'none' }
  }

  if (shiftArrow) {
    const index = (currentIndex ?? -1) + step
    return currentIndex != null && isInList(index, count)
      ? { type: 'extend', index }
      : { type: 'none' }
  }

  if (ctrlOrMeta && shiftKey && !altKey && (key.key === 'Home' || key.key === 'End')) {
    if (currentIndex == null || count === 0) return { type: 'none' }
    return key.key === 'Home'
      ? { type: 'selectRange', from: 0, to: currentIndex, focusIndex: 0 }
      : { type: 'selectRange', from: currentIndex, to: count - 1, focusIndex: count - 1 }
  }

  // On layouts without Latin letters, the key in the position of A selects everything.
  const selectAllKey =
    key.key === 'a' || key.key === 'A' || (key.code === 'KeyA' && !/^[a-z]$/i.test(key.key))
  if (ctrlOrMeta && !shiftKey && !altKey && selectAllKey) return { type: 'selectAll' }

  return null
}
