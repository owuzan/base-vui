import { computed, nextTick, onScopeDispose, ref, shallowRef, watch, type CSSProperties } from 'vue'
import { waitForAnimations } from '../transition/animations'

/** What a `*.Viewport` part needs from its Root to animate content between triggers. */
export interface PopupViewportSource {
  open: () => boolean
  mounted: () => boolean
  /** The trigger the popup is anchored to. Changing it while open starts a content transition. */
  activeTrigger: () => HTMLElement | null
  popupEl: () => HTMLElement | null
  positionerEl: () => HTMLElement | null
}

interface Dimensions {
  width: number
  height: number
}

/** Base UI's `data-activation-direction` value: horizontal and vertical tokens, 5px tolerance. */
export function getActivationDirection(from: Element, to: Element): string {
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const token = (value: number, positive: string, negative: string) =>
    value > 5 ? positive : value < -5 ? negative : ''
  return `${token(dx, 'right', 'left')} ${token(dy, 'down', 'up')}`
}

function getCssDimensions(el: HTMLElement): Dimensions {
  const style = getComputedStyle(el)
  let width = parseFloat(style.width) || 0
  let height = parseFloat(style.height) || 0
  if (Math.round(width) !== el.offsetWidth || Math.round(height) !== el.offsetHeight) {
    width = el.offsetWidth
    height = el.offsetHeight
  }
  return { width, height }
}

function setSize(el: HTMLElement, size: Dimensions | string, widthVar: string, heightVar: string) {
  el.style.setProperty(widthVar, typeof size === 'string' ? size : `${size.width}px`)
  el.style.setProperty(heightVar, typeof size === 'string' ? size : `${size.height}px`)
}

function override(el: HTMLElement, styles: Record<string, string>) {
  const previous = Object.keys(styles).map((key) => [key, el.style.getPropertyValue(key)] as const)
  for (const [key, value] of Object.entries(styles)) el.style.setProperty(key, value)
  return () => {
    for (const [key, value] of previous) {
      if (value) el.style.setProperty(key, value)
      else el.style.removeProperty(key)
    }
  }
}

/**
 * Content transitions of a popup opened by several triggers (Base UI `usePopupViewport`): keeps a
 * snapshot of the outgoing content in a `data-previous` container next to the new `data-current`
 * one, reports the activation direction and animates `--popup-width` / `--popup-height`.
 */
export function usePopupViewport(source: PopupViewportSource) {
  const currentEl = shallowRef<HTMLElement | null>(null)
  const previousEl = shallowRef<HTMLElement | null>(null)
  const previousNodes = shallowRef<Node[] | null>(null)
  const previousSize = ref<Dimensions | null>(null)
  const activationDirection = ref<string>()
  const startingStyle = ref(false)
  const contentKey = ref(0)
  let committedSize: Dimensions | null = null
  let token = 0

  const transitioning = computed(() => previousNodes.value !== null)

  const finish = () => {
    previousNodes.value = null
    previousSize.value = null
  }

  watch(
    source.activeTrigger,
    (trigger, previous) => {
      if (!trigger || !previous || trigger === previous) return
      if (!source.open() || !source.mounted() || !currentEl.value) return
      previousNodes.value = Array.from(currentEl.value.childNodes, (node) => node.cloneNode(true))
      activationDirection.value = getActivationDirection(previous, trigger)
      startingStyle.value = true
      contentKey.value++
      const current = ++token
      nextTick(() => {
        if (current !== token) return
        resize()
        requestAnimationFrame(async () => {
          if (current !== token) return
          startingStyle.value = false
          await nextTick()
          await Promise.all([
            waitForAnimations(currentEl.value),
            waitForAnimations(previousEl.value),
          ])
          if (current === token) finish()
        })
      })
    },
    // Runs before the new content is rendered, so the snapshot still shows the outgoing content.
    { flush: 'sync' },
  )

  watch(
    [previousEl, previousNodes],
    ([el, nodes]) => {
      if (el && nodes) el.replaceChildren(...nodes)
    },
    { flush: 'post' },
  )

  watch(
    () => source.mounted() && !!source.popupEl(),
    (ready) => {
      const popup = source.popupEl()
      if (!ready || !popup) {
        committedSize = null
        token++
        finish()
        return
      }
      setSize(popup, 'auto', '--popup-width', '--popup-height')
      committedSize = getCssDimensions(popup)
    },
    { immediate: true, flush: 'post' },
  )

  function resize() {
    const popup = source.popupEl()
    const positioner = source.positionerEl()
    if (!popup || !positioner) return
    const previous = committedSize ?? getCssDimensions(popup)
    setSize(popup, 'auto', '--popup-width', '--popup-height')
    const restore = [
      override(popup, { position: 'static', transform: 'none', scale: '1' }),
      override(positioner, {
        '--available-width': 'max-content',
        '--available-height': 'max-content',
      }),
      currentEl.value ? override(currentEl.value, { animation: 'none', transition: 'none' }) : null,
      previousEl.value ? override(previousEl.value, { display: 'none' }) : null,
    ]
    setSize(positioner, 'max-content', '--positioner-width', '--positioner-height')
    const next = getCssDimensions(popup)
    committedSize = next
    setSize(popup, previous, '--popup-width', '--popup-height')
    restore.forEach((fn) => fn?.())
    previousSize.value = previous
    setSize(positioner, next, '--positioner-width', '--positioner-height')
    const current = token
    requestAnimationFrame(async () => {
      if (current !== token) return
      setSize(popup, next, '--popup-width', '--popup-height')
      await waitForAnimations(popup)
      if (current === token) setSize(popup, 'auto', '--popup-width', '--popup-height')
    })
  }

  onScopeDispose(() => token++)

  const previousStyle = computed<CSSProperties>(() => ({
    position: 'absolute',
    ...(previousSize.value
      ? {
          '--popup-width': `${previousSize.value.width}px`,
          '--popup-height': `${previousSize.value.height}px`,
        }
      : {}),
  }))

  return {
    currentEl,
    previousEl,
    contentKey,
    transitioning,
    activationDirection,
    startingStyle,
    previousStyle,
  }
}
