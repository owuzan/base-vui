import { computed, shallowRef, watch, type Ref } from 'vue'
import { useTransitionStatus } from '../../internal/transition'

export interface UseCollapsiblePanelOptions {
  open: Ref<boolean>
  element: Ref<HTMLElement | null>
  keepMounted: () => boolean
  hiddenUntilFound: () => boolean
  /** CSS variable names for the measured size, e.g. `--collapsible-panel-height`. */
  cssVars: { height: string; width: string }
  /** The browser revealed the hidden-until-found panel (find in page, fragment navigation). */
  onBeforeMatch: (event: Event) => void
}

interface Size {
  height: number
  width: number
}

/**
 * Collapsible and Accordion panels. The size variables are `auto` while idle and pixels while
 * opening or closing, so `height: var(--x)` can transition.
 */
export function useCollapsiblePanel(options: UseCollapsiblePanelOptions) {
  const size = shallowRef<Size | null>(null)
  const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(
    options.open,
    options.element,
    {
      onComplete: (isOpen) => {
        if (isOpen) size.value = null
      },
    },
  )

  const measure = (el: HTMLElement): Size => ({ height: el.scrollHeight, width: el.scrollWidth })

  // Before the closing render, pin the current size so the transition to the ending style has a
  // numeric start value instead of `auto`.
  watch(options.open, (isOpen) => {
    const el = options.element.value
    if (isOpen || !el || size.value) return
    const next = measure(el)
    size.value = next
    el.style.setProperty(options.cssVars.height, `${next.height}px`)
    el.style.setProperty(options.cssVars.width, `${next.width}px`)
    void el.offsetHeight
  })

  watch(
    options.open,
    (isOpen) => {
      const el = options.element.value
      if (isOpen && el) size.value = measure(el)
    },
    { flush: 'post' },
  )

  const rendered = computed(
    () => mounted.value || options.keepMounted() || options.hiddenUntilFound(),
  )

  const panelProps = computed(() => ({
    ...transitionAttrs.value,
    hidden: mounted.value ? undefined : options.hiddenUntilFound() ? 'until-found' : true,
    style: {
      [options.cssVars.height]: size.value ? `${size.value.height}px` : 'auto',
      [options.cssVars.width]: size.value ? `${size.value.width}px` : 'auto',
    },
    onBeforematch: options.onBeforeMatch,
  }))

  return { rendered, mounted, transitionStatus, panelProps }
}
