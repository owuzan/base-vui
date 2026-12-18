import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { isElementDisabled, useRovingFocus } from '../../internal/composite'
import {
  createPopupStore,
  useActiveTriggerId,
  usePopupHandleRoot,
  useTriggerRegistry,
  type PopupHandle,
  type PositionerAnchor,
} from '../../internal/floating'
import { useHoverInteraction } from '../../internal/hover'
import { useLayer } from '../../internal/layer'
import { useScrollLock } from '../../internal/modal'
import { useTransitionStatus } from '../../internal/transition'
import {
  createChangeDetails,
  getLastInteractionType,
  useControllableState,
  useId,
} from '../../utils'
import { provideMenubarContext, useMenubarContext } from '../menubar/context'
import {
  provideMenuFilterContext,
  provideMenuRootContext,
  useOptionalMenuFilterContext,
  useOptionalMenuRootContext,
  type MenuHighlight,
  type MenuHighlightDetails,
  type MenuHighlightReason,
  type MenuInstant,
  type MenuItemData,
  type MenuKind,
  type MenuOpenChangeDetails,
  type MenuOpenChangeReason,
  type MenuOpenChangeRequest,
  type MenuOrientation,
  type MenuRootContext,
} from './context'
import type { Collection } from '../../internal/composite'
import { missingContextError } from '../../internal/context'

export interface MenuRootSharedProps {
  /** Whether the menu is open (controlled, use `v-model:open`). */
  open?: boolean
  /** Whether the menu is initially open (uncontrolled). */
  defaultOpen?: boolean
  /** Whether the component should ignore user interaction. */
  disabled?: boolean
  /** Visual orientation of the menu, which controls the arrow keys used for navigation. */
  orientation?: MenuOrientation
  /** Whether keyboard focus loops back to the first item at the end of the list. */
  loopFocus?: boolean
  /** Whether moving the pointer over items highlights them. */
  highlightItemOnHover?: boolean
}

export interface UseMenuRootOptions {
  kind: MenuKind
  props: MenuRootSharedProps & { modal?: boolean; closeParentOnEsc?: boolean }
  onUpdateOpen: (open: boolean) => void
  onOpenChange: (open: boolean, details: MenuOpenChangeDetails) => void
  onOpenChangeComplete: (open: boolean) => void
  onItemHighlighted: (item: HTMLElement | undefined, details: MenuHighlightDetails) => void
  anchor?: () => PositionerAnchor
  handle?: PopupHandle<unknown>
  triggerId?: () => string | null | undefined
  defaultTriggerId?: string | null
  onTriggerIdChange?: (id: string | null) => void
}

const SYNC = { flush: 'sync' } as const

function instantFor(open: boolean, reason: MenuOpenChangeReason, grouped: boolean) {
  if (grouped && (reason === 'sibling-open' || reason === 'trigger-hover')) return 'group'
  if (open) return reason === 'trigger-press' ? 'click' : undefined
  if (reason === 'escape-key' || reason === 'outside-press') return 'dismiss'
  if (reason === 'item-press' || reason === 'trigger-press') return 'click'
  return undefined
}

/** State and behavior shared by Menu.Root, Menu.SubmenuRoot and ContextMenu.Root. */
export function useMenuRoot(options: UseMenuRootOptions): MenuRootContext {
  const { kind, props } = options
  const parent = kind === 'submenu' ? useOptionalMenuRootContext() : null
  if (kind === 'submenu' && !parent) {
    throw missingContextError('Menu', 'SubmenuRoot')
  }
  const menubar = kind === 'menu' ? useMenubarContext() : null
  provideMenubarContext(null)
  const filter = useOptionalMenuFilterContext()
  provideMenuFilterContext(null)

  const open = useControllableState({
    prop: () => props.open,
    defaultProp: props.defaultOpen ?? false,
    onChange: options.onUpdateOpen,
  })

  const { triggers, activeTrigger, anchorTrigger, registerTrigger } = useTriggerRegistry()
  const positionerEl = shallowRef<HTMLElement | null>(null)
  const popupEl = shallowRef<HTMLElement | null>(null)
  const inputEl = shallowRef<HTMLElement | null>(null)
  const collection = shallowRef<Collection<MenuItemData> | null>(null)
  const triggerId = ref<string | undefined>()
  const popupId = useId(undefined, 'menu-popup')
  const listId = useId(undefined, 'menu-list')
  const openReason = ref<MenuOpenChangeReason | null>(null)
  const closeDetails = ref<MenuOpenChangeRequest | null>(null)
  const pendingHighlight = ref<MenuHighlight | null>(null)
  const instant = ref<MenuInstant | undefined>()
  const highlightedIndex = ref(-1)
  const children = new Set<MenuRootContext>()
  let preventUnmount = false

  const disabled = computed(() => !!props.disabled || !!menubar?.disabled.value)
  const orientation = computed(() => props.orientation ?? 'vertical')
  const hoverOpened = computed(() => openReason.value === 'trigger-hover' && !menubar)
  const modal = computed(() => {
    if (kind === 'submenu' || hoverOpened.value) return false
    return menubar ? menubar.modal.value : props.modal !== false
  })

  const roving = useRovingFocus({
    items: () => collection.value?.elements.value ?? [],
    highlightedIndex,
    orientation,
    loop: () => props.loopFocus !== false,
    focusItems: () => !inputEl.value,
    isDisabled: (el) => !!el.hidden || isElementDisabled(el),
    typeahead: () => !inputEl.value,
    getLabel: (el) =>
      collection.value?.items.value.find((item) => item.element === el)?.data.label ??
      el.textContent ??
      '',
  })

  const popupElements = () =>
    [positionerEl.value, popupEl.value].filter((el): el is HTMLElement => !!el)

  const layer = useLayer({
    open,
    elements: popupElements,
    triggers: () => (kind === 'context-menu' ? [] : [anchorTrigger.value, ...triggers]),
    cutout: () =>
      kind === 'context-menu' ? [anchorTrigger.value] : menubar ? [menubar.element] : [],
    modal,
    kind: 'menu',
    onDismiss: (reason, event) => {
      if (reason === 'escape-key' && kind === 'submenu' && props.closeParentOnEsc) {
        ctx.closeAll({ reason, event })
      } else {
        setOpen(false, { reason, event })
      }
    },
  })

  const hover = useHoverInteraction({
    open: () => open.value,
    onOpenChange: (value, _reason, event, trigger) =>
      setOpen(value, { reason: 'trigger-hover', event, trigger }),
    popupElements,
    activeTrigger: () => anchorTrigger.value,
    layer,
    closeOnLeave: () => hoverOpened.value,
  })

  const { mounted, transitionAttrs, transitionStatus, unmount } = useTransitionStatus(
    open,
    popupEl,
    {
      preventUnmount: () => preventUnmount,
      onComplete: (value) => {
        if (!value && filter?.query.value) filter.setQuery('', 'popup-close', undefined)
        options.onOpenChangeComplete(value)
      },
    },
  )

  // Like native iOS menus, touch-opened modal menus only lock scroll when nearly full-width.
  const touchOpened = ref(false)
  useScrollLock(() => {
    if (!open.value || !modal.value) return false
    if (!touchOpened.value) return true
    const width = popupEl.value?.getBoundingClientRect().width ?? 0
    return width >= window.innerWidth * 0.9
  })

  function highlight(which: MenuHighlight) {
    const index = which === 'first' ? roving.first() : roving.last()
    if (index >= 0) roving.highlight(index)
  }

  function setOpen(value: boolean, request: MenuOpenChangeRequest, which?: MenuHighlight) {
    const trigger = request.trigger instanceof HTMLElement ? request.trigger : undefined
    const switching = value && open.value && !!trigger && trigger !== anchorTrigger.value
    if (value === open.value && !switching) {
      if (value && which) highlight(which)
      return
    }
    if (value && disabled.value) return
    const details = createChangeDetails(
      request.reason,
      request.event,
      { preventUnmountOnClose: () => (preventUnmount = true) },
      trigger ?? (anchorTrigger.value?.isConnected ? anchorTrigger.value : undefined),
    )
    preventUnmount = false
    options.onOpenChange(value, details)
    if (details.isCanceled) return

    const grouped = !!menubar?.hasOpenMenu.value
    instant.value = switching ? 'trigger-change' : instantFor(value, request.reason, grouped)
    if (trigger && triggers.has(trigger)) activeTrigger.value = trigger
    if (switching) {
      openReason.value = request.reason
      pendingHighlight.value = which ?? null
      return
    }
    if (value) {
      touchOpened.value = getLastInteractionType() === 'touch'
      openReason.value = request.reason
      closeDetails.value = null
      pendingHighlight.value = which ?? null
    } else {
      for (const child of children) if (child.open.value) child.setOpen(false, request)
      hover.clear()
      closeDetails.value = request
      pendingHighlight.value = null
    }
    setHighlightCause('none', undefined)
    highlightedIndex.value = -1
    open.value = value
    if (value && open.value) menubar?.onMenuOpen(ctx)
  }

  let highlightCause: { reason: MenuHighlightReason; event: Event | undefined } = {
    reason: 'none',
    event: undefined,
  }
  function setHighlightCause(reason: MenuHighlightReason, event: Event | undefined) {
    highlightCause = { reason, event }
    queueMicrotask(() => {
      if (highlightCause.event === event) highlightCause = { reason: 'none', event: undefined }
    })
  }

  watch(
    highlightedIndex,
    (index) => {
      const cause = highlightCause
      highlightCause = { reason: 'none', event: undefined }
      const entry = index >= 0 ? collection.value?.items.value[index] : undefined
      options.onItemHighlighted(entry?.element, {
        reason: cause.reason,
        event: cause.event,
        label: entry ? (entry.data.label ?? entry.element.textContent?.trim()) : undefined,
      })
    },
    SYNC,
  )

  const store = options.handle?.store ?? createPopupStore()

  const ctx: MenuRootContext = {
    kind,
    parent,
    menubar,
    children,
    open,
    setOpen,
    closeAll: (details) => {
      let top: MenuRootContext = ctx
      while (top.parent) top = top.parent
      top.setOpen(false, details)
    },
    openReason,
    closeDetails,
    instant,
    transitionStatus,
    pendingHighlight,
    highlight,
    mounted,
    transitionAttrs,
    modal,
    disabled,
    orientation,
    highlightItemOnHover: computed(() => props.highlightItemOnHover !== false),
    triggerEl: anchorTrigger,
    registerTrigger,
    triggers,
    store,
    payload: computed(() => undefined),
    unmount,
    positionerEl,
    popupEl,
    anchor: computed(() => options.anchor?.() ?? anchorTrigger.value),
    triggerId,
    popupId,
    highlightedIndex,
    collection,
    roving,
    layer,
    hover,
    allowMouseUpTrigger: kind === 'context-menu',
    onItemHover: (item) => {
      for (const child of children) {
        if (
          child.open.value &&
          child.triggerEl.value !== item &&
          child.openReason.value !== 'trigger-hover'
        ) {
          child.setOpen(false, { reason: 'sibling-open', event: undefined })
        }
      }
    },
    setHighlightCause,
    filter,
    inputEl,
    listId,
    hasVisibleItems: computed(
      () => collection.value?.items.value.some((item) => !item.data.hidden) ?? false,
    ),
  }

  if (kind === 'menu') {
    ctx.payload = usePopupHandleRoot({
      store,
      context: ctx,
      actions: {
        open: (trigger) =>
          setOpen(true, { reason: 'imperative-action', event: undefined, trigger }),
        close: () => setOpen(false, { reason: 'imperative-action', event: undefined }),
        isOpen: () => open.value,
      },
      activeTrigger: () => anchorTrigger.value,
    })
    useActiveTriggerId({
      store,
      activeTrigger,
      triggerId: options.triggerId ?? (() => undefined),
      defaultTriggerId: options.defaultTriggerId,
      onChange: (id) => options.onTriggerIdChange?.(id),
    })
  }

  if (filter) useAutoHighlight(ctx, filter)

  if (parent) {
    parent.children.add(ctx)
    onScopeDispose(() => parent.children.delete(ctx))
    watch(
      () => parent.open.value,
      (value) => {
        if (!value && open.value) {
          setOpen(
            false,
            parent.closeDetails.value ?? { reason: 'imperative-action', event: undefined },
          )
        }
      },
    )
  }
  if (menubar) onScopeDispose(menubar.register(ctx))

  provideMenuRootContext(ctx)
  return ctx
}

/** Whether `target` is inside the positioner of `menu` or of any of its open submenus. */
export function containsInMenuTree(menu: MenuRootContext, target: Node): boolean {
  if (menu.positionerEl.value?.contains(target)) return true
  return [...menu.children].some((child) => containsInMenuTree(child, target))
}

/** Keeps the highlight on a visible item while filtering, per `FilterProvider.autoHighlight`. */
function useAutoHighlight(ctx: MenuRootContext, filter: NonNullable<MenuRootContext['filter']>) {
  watch(
    [
      () => filter.query.value,
      () => ctx.open.value,
      () => ctx.collection.value?.items.value.map((item) => item.data.hidden).join(),
    ],
    ([query, isOpen], [previousQuery]) => {
      if (!isOpen) return
      const mode = filter.autoHighlight.value
      const items = ctx.collection.value?.items.value ?? []
      const current = ctx.highlightedIndex.value
      const invalid = current >= 0 && (!items[current] || items[current].data.hidden)
      const queryChanged = query !== previousQuery
      ctx.setHighlightCause('none', undefined)
      if (mode === 'always' || (mode === true && query.trim())) {
        if (queryChanged || invalid || current < 0) {
          ctx.roving.highlight(ctx.roving.first(), { focus: false })
        }
      } else if ((mode === true && queryChanged) || invalid) {
        ctx.highlightedIndex.value = -1
      }
    },
    { flush: 'post' },
  )
}
