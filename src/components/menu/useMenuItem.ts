import { computed, onScopeDispose, type ComputedRef, type Ref } from 'vue'
import { useButton } from '../../internal/button'
import { platform } from '../../internal/platform'
import { focusElement, mergeProps, useId } from '../../utils'
import { useOptionalContextMenuRootContext } from '../context-menu/context'
import {
  useMenuCollectionItem,
  useOptionalMenuGroupContext,
  useOptionalMenuRootContext,
  type MenuGroupContext,
  type MenuRootContext,
} from './context'

export interface UseMenuItemOptions {
  /** The menu this item belongs to. */
  menu: MenuRootContext
  element: Ref<HTMLElement | null>
  disabled: () => boolean
  label: () => string | undefined
  closeOnClick: () => boolean
  /** Whether the item is a `<button>`; `null` skips button semantics (link items). */
  native: () => boolean | null
  onActivate?: (event: MouseEvent) => void
  /** Keep the highlight when the pointer leaves (e.g. a submenu trigger with an open submenu). */
  keepHighlight?: () => boolean
  /** Whether releasing a press dragged from the menu trigger activates the item (default true). */
  activatesOnMouseUp?: boolean
  id?: () => string | undefined
}

export interface MenuItemApi {
  index: ComputedRef<number>
  highlighted: ComputedRef<boolean>
  /** Whether the item matches the `Menu.FilterProvider` query (always true without one). */
  matches: ComputedRef<boolean>
  itemProps: ComputedRef<Record<string, unknown>>
}

/** Registration, highlighting, hover and activation shared by every menu item part. */
export function useMenuItem(options: UseMenuItemOptions): MenuItemApi {
  const { menu } = options
  const id = useId(() => options.id?.(), 'menu-item')
  const matches = computed(() => {
    const filter = menu.filter
    if (!filter?.active.value) return true
    const el = options.element.value
    return filter.matches(options.label() ?? el?.textContent ?? '')
  })
  const { index } = useMenuCollectionItem(options.element, () => ({
    label: options.label(),
    hidden: !matches.value,
  }))
  const highlighted = computed(
    () => index.value >= 0 && menu.highlightedIndex.value === index.value,
  )

  const contextMenu = useOptionalContextMenuRootContext()
  const group = useOptionalMenuGroupContext()
  if (group) {
    group.items.add(matches)
    onScopeDispose(() => group.items.delete(matches))
  }

  const buttonProps = useButton({
    disabled: options.disabled,
    focusableWhenDisabled: true,
    native: () => options.native() ?? false,
  })

  const onFocus = () => {
    if (index.value >= 0) menu.highlightedIndex.value = index.value
  }

  const onPointermove = (event: PointerEvent) => {
    const el = options.element.value
    if (event.pointerType === 'touch' || !el || !menu.highlightItemOnHover.value) return
    menu.onItemHover(el)
    if (options.disabled() || highlighted.value) return
    menu.setHighlightCause('pointer', event)
    menu.roving.highlight(index.value, { preventScroll: true })
  }

  const onPointerleave = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || !highlighted.value || !menu.highlightItemOnHover.value) {
      return
    }
    if (options.keepHighlight?.()) return
    if (menu.filter?.autoHighlight.value === 'always' && menu.inputEl.value) return
    menu.setHighlightCause('pointer', event)
    menu.highlightedIndex.value = -1
    if (!menu.inputEl.value) focusElement(menu.popupEl.value, { preventScroll: true })
  }

  const onClick = (event: MouseEvent) => {
    if (options.disabled()) return
    options.onActivate?.(event)
    if (options.closeOnClick()) menu.closeAll({ reason: 'item-press', event })
  }

  const onMouseup = (event: MouseEvent) => {
    if (contextMenu) {
      const initial = contextMenu.initialCursorPoint
      contextMenu.initialCursorPoint = null
      if (
        initial &&
        Math.abs(event.clientX - initial.x) <= 1 &&
        Math.abs(event.clientY - initial.y) <= 1
      ) {
        return
      }
      if (!platform.mac && event.button === 2) return
    }
    const el = options.element.value
    if (!el || options.activatesOnMouseUp === false || !menu.allowMouseUpTrigger) return
    if (contextMenu && event.button !== 2) return
    if (!menu.inputEl.value) el.focus({ preventScroll: true })
    el.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 1,
        clientX: event.clientX,
        clientY: event.clientY,
        ctrlKey: event.ctrlKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        metaKey: event.metaKey,
      }),
    )
  }

  const itemProps = computed(() =>
    mergeProps(options.native() === null ? null : buttonProps.value, {
      id: id.value,
      role: 'menuitem',
      tabindex: highlighted.value ? 0 : -1,
      hidden: !matches.value || undefined,
      'aria-disabled': options.disabled() ? 'true' : undefined,
      onFocus,
      onPointermove,
      onPointerleave,
      onClick,
      onMouseup,
    }),
  )

  return { index, highlighted, matches, itemProps }
}

/** A group is hidden while filtering when none of its items match. */
export function useMenuGroupHidden(group: MenuGroupContext) {
  const menu = useOptionalMenuRootContext()
  return computed(
    () =>
      !!menu?.filter?.active.value &&
      group.items.size > 0 &&
      [...group.items].every((matches) => !matches.value),
  )
}
