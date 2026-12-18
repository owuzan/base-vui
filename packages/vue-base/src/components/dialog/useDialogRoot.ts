import { computed, onScopeDispose, shallowRef, toValue, type MaybeRefOrGetter } from 'vue'
import {
  isExemptTarget,
  useFocusScope,
  useHideOthers,
  useLayer,
  useScrollLock,
  useTransitionStatus,
  type FocusTarget,
  type LayerNode,
} from '../../internal'
import { useControllableState, useEventListener, useId } from '../../utils'
import {
  createDialogStore,
  createOpenChangeDetails,
  provideDialogRootContext,
  type DialogModal,
  type DialogOpenChange,
  type DialogOpenChangeDetails,
  type DialogRootActions,
  type DialogRootContext,
} from './context'
import type { DialogHandle } from './handle'

export interface DialogRootBaseProps<Payload = unknown> {
  /** Whether the dialog is open (controlled, `v-model:open`). */
  open?: boolean
  /** Whether the dialog is initially open (uncontrolled). */
  defaultOpen?: boolean
  /** Connects detached triggers created with `createHandle()`. */
  handle?: DialogHandle<Payload>
  /** Id of the active trigger (controlled, `v-model:trigger-id`). */
  triggerId?: string | null
  /** Id of the initially active trigger (uncontrolled). */
  defaultTriggerId?: string | null
}

export interface DialogRootCallbacks {
  onUpdateOpen: (open: boolean) => void
  onOpenChange: (open: boolean, details: DialogOpenChangeDetails) => void
  onOpenChangeComplete: (open: boolean) => void
  onUpdateTriggerId: (id: string | null) => void
}

export interface UseDialogRootOptions {
  props: DialogRootBaseProps
  callbacks: DialogRootCallbacks
  role: 'dialog' | 'alertdialog'
  modal: MaybeRefOrGetter<DialogModal>
  dismissOnOutsidePress: MaybeRefOrGetter<boolean>
}

export const DIALOG_LAYER_KIND = 'dialog'

function countOpenDialogs(node: LayerNode): number {
  let count = 0
  for (const child of node.children) {
    const own = child.kind === DIALOG_LAYER_KIND && child.isOpen() ? 1 : 0
    count += own + countOpenDialogs(child)
  }
  return count
}

function hasDialogAncestor(node: LayerNode): boolean {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.kind === DIALOG_LAYER_KIND) return true
  }
  return false
}

// Base UI: a function returning `undefined` means "do not move focus".
function normalizeFocusTarget(target: FocusTarget): FocusTarget {
  if (typeof target !== 'function') return target
  return (type) => {
    const result = target(type)
    return result === undefined ? false : result
  }
}

/** Shared state and behavior of `Dialog.Root` and `AlertDialog.Root`. */
export function useDialogRoot(options: UseDialogRootOptions) {
  const { props, callbacks } = options
  const store = props.handle?.store ?? createDialogStore()
  const modal = computed(() => toValue(options.modal))

  const open = useControllableState({
    prop: () => props.open,
    defaultProp: props.defaultOpen ?? false,
    onChange: callbacks.onUpdateOpen,
  })
  const activeTriggerId = useControllableState<string | null>({
    prop: () => props.triggerId,
    defaultProp: props.defaultTriggerId ?? null,
    onChange: callbacks.onUpdateTriggerId,
  })

  const imperativePayload = shallowRef<unknown>(undefined)
  const openedWithoutTrigger = shallowRef(false)
  // Like Base UI, a dialog opened without a trigger id is implicitly tied to its only trigger.
  const resolvedTriggerId = computed(() => {
    if (activeTriggerId.value != null) return activeTriggerId.value
    if (openedWithoutTrigger.value || store.triggers.size !== 1) return null
    return store.triggers.keys().next().value ?? null
  })
  let preventUnmount = false

  function triggerElement(id: string | null | undefined) {
    const el = id ? store.triggers.get(id)?.element() : null
    return el?.isConnected ? el : undefined
  }

  function setOpen(value: boolean, change: DialogOpenChange) {
    const trigger =
      change.triggerId !== undefined
        ? triggerElement(change.triggerId)
        : triggerElement(resolvedTriggerId.value)
    let prevent = false
    const details = createOpenChangeDetails(change.reason, change.event, trigger, () => {
      prevent = true
    })
    if (change.uncancelable) details.cancel = () => {}
    callbacks.onOpenChange(value, details)
    if (details.isCanceled) return false
    if (change.triggerId !== undefined) {
      activeTriggerId.value = change.triggerId
      imperativePayload.value = change.payload?.value
      openedWithoutTrigger.value = change.triggerId === null
    }
    preventUnmount = !value && prevent
    open.value = value
    return true
  }

  const popupElement = shallowRef<HTMLElement | null>(null)
  const outsidePressEnabled = shallowRef(true)
  const popupIdProp = shallowRef<string | undefined>()
  const layer = useLayer({
    open,
    elements: () => [popupElement],
    triggers: () => [...store.triggers.values()].map((entry) => entry.element()),
    modal: () => modal.value === true,
    kind: DIALOG_LAYER_KIND,
    dismissOnOutsidePress: () =>
      outsidePressEnabled.value && toValue(options.dismissOnOutsidePress),
    onDismiss: (reason, event) => setOpen(false, { reason, event }),
  })

  const { mounted, transitionAttrs, transitionStatus, unmount } = useTransitionStatus(
    open,
    popupElement,
    { onComplete: callbacks.onOpenChangeComplete, preventUnmount: () => preventUnmount },
  )

  useEventListener(popupElement, 'focusout', (event) => {
    const next = event.relatedTarget as Node | null
    if (!open.value || modal.value !== false || !toValue(options.dismissOnOutsidePress)) return
    if (!next || layer.contains(next, { triggers: true }) || isExemptTarget(next)) return
    setOpen(false, { reason: 'focus-out', event })
  })

  const initialFocus = shallowRef<() => FocusTarget>(() => undefined)
  const finalFocus = shallowRef<() => FocusTarget>(() => undefined)
  useFocusScope({
    active: open,
    container: popupElement,
    trapped: () => modal.value !== false,
    layer,
    initialFocus: () => {
      const target = initialFocus.value()
      if (target !== undefined) return normalizeFocusTarget(target)
      // Opening by touch focuses the popup itself so no virtual keyboard pops up.
      return (type) => (type === 'touch' ? popupElement.value : true)
    },
    finalFocus: () => normalizeFocusTarget(finalFocus.value()),
    fallbackFocus: () => triggerElement(resolvedTriggerId.value),
  })
  useScrollLock(() => open.value && modal.value === true)
  useHideOthers(
    () => open.value && modal.value !== false,
    () => layer.subtreeElements.value,
  )

  const context: DialogRootContext = {
    open,
    mounted,
    transitionAttrs,
    transitionStatus,
    modal,
    role: options.role,
    layer,
    nested: computed(() => hasDialogAncestor(layer.node)),
    nestedOpenDialogCount: computed(() => countOpenDialogs(layer.node)),
    popupId: useId(() => popupIdProp.value, 'dialog-popup'),
    popupIdProp,
    titleId: shallowRef<string | undefined>(),
    descriptionId: shallowRef<string | undefined>(),
    popupElement,
    initialFocus,
    finalFocus,
    activeTriggerId,
    resolvedTriggerId,
    payload: computed(() => {
      const id = resolvedTriggerId.value
      return id ? store.triggers.get(id)?.payload() : imperativePayload.value
    }),
    store,
    outsidePressEnabled,
    setOpen,
  }

  provideDialogRootContext(context)
  store.root.value = context
  onScopeDispose(() => {
    if (store.root.value === context) store.root.value = null
  })

  const actions: DialogRootActions = {
    close: () => setOpen(false, { reason: 'imperative-action' }),
    unmount: () => {
      preventUnmount = false
      unmount()
    },
  }
  return { context, actions }
}
