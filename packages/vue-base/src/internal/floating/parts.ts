import {
  computed,
  onScopeDispose,
  shallowRef,
  type ComputedRef,
  type CSSProperties,
  type Ref,
  type ShallowRef,
} from 'vue'
import { dataAttrs, mergeProps, openState, type DataAttrValue } from '../../utils'
import { usePortalKeepMounted } from '../portal'
import { useForwardElement, type PrimitiveProps } from '../primitive'
import {
  usePositioner,
  type Align,
  type PositionerAnchor,
  type PositionerProps,
  type Side,
} from './usePositioner'

type Attrs = Record<string, unknown>
type StateAttrs = Record<string, DataAttrValue>

export interface FloatingPositionerProps
  extends PrimitiveProps, Omit<PositionerProps, 'trackAnchor'> {
  /** Stop tracking the anchor's layout shifts and ancestor scrolls. */
  disableAnchorTracking?: boolean
}

export interface FloatingPositionerContext {
  side: Ref<Side>
  align: Ref<Align>
  anchorHidden: Ref<boolean>
  arrowUncentered: Ref<boolean>
  arrowStyles: ComputedRef<CSSProperties>
  arrowEl: ShallowRef<HTMLElement | null>
}

export interface UseFloatingPositionerOptions {
  props: FloatingPositionerProps
  attrs: Attrs
  open: () => boolean
  mounted: () => boolean
  /** Default anchor, overridden by the `anchor` prop. */
  anchor: () => PositionerAnchor
  /** Root-owned ref that receives the positioner element. */
  positionerEl: Ref<HTMLElement | null>
  /** Arrow element ref, when the Root owns it. A local one is created otherwise. */
  arrowEl?: ShallowRef<HTMLElement | null>
  /** Whether to compute a position. Defaults to `mounted`. */
  enabled?: () => boolean
  side?: () => Side
  align?: () => Align
  /** Extra data attributes. */
  state?: () => StateAttrs
  /** Replaces the default `data-side` / `data-align` / `data-anchor-hidden` attributes. */
  positionerAttrs?: () => Attrs
  /** Replaces the computed floating styles. */
  style?: () => CSSProperties
}

/** Shared body of every `*.Positioner` part. */
export function useFloatingPositioner(options: UseFloatingPositionerOptions) {
  const { props } = options
  const { forwardRef, element } = useForwardElement(options.positionerEl)
  const arrowEl = options.arrowEl ?? shallowRef<HTMLElement | null>(null)

  const positioner = usePositioner(() => ({
    open: (options.enabled ?? options.mounted)(),
    anchor: props.anchor ?? options.anchor(),
    floating: element,
    arrow: arrowEl,
    side: props.side ?? options.side?.(),
    align: props.align ?? options.align?.(),
    sideOffset: props.sideOffset,
    alignOffset: props.alignOffset,
    collisionPadding: props.collisionPadding,
    collisionBoundary: props.collisionBoundary,
    collisionAvoidance: props.collisionAvoidance,
    sticky: props.sticky,
    arrowPadding: props.arrowPadding,
    positionMethod: props.positionMethod,
    trackAnchor: !props.disableAnchorTracking,
  }))

  const context: FloatingPositionerContext = {
    side: positioner.side,
    align: positioner.align,
    anchorHidden: positioner.anchorHidden,
    arrowUncentered: positioner.arrowUncentered,
    arrowStyles: positioner.arrowStyles,
    arrowEl,
  }

  const rootProps = computed(() =>
    mergeProps(
      {
        role: 'presentation',
        hidden: !options.mounted() || undefined,
        style: options.style?.() ?? positioner.floatingStyles.value,
      },
      options.positionerAttrs?.() ?? positioner.positionerAttrs.value,
      dataAttrs({ ...openState(options.open()), ...options.state?.() }),
      options.attrs,
    ),
  )

  return { forwardRef, element, arrowEl, positioner, context, rootProps }
}

export interface FloatingArrowSource {
  side: Ref<Side | 'none'>
  align: Ref<Align | undefined>
  arrowUncentered: Ref<boolean>
  arrowStyles: Ref<CSSProperties>
}

export interface UseFloatingArrowOptions {
  /** Positioner context, `null` when rendered outside a Positioner. */
  positioner: FloatingArrowSource | null
  /** Ref the positioner reads the arrow element from. */
  arrowEl: ShallowRef<HTMLElement | null>
  attrs: Attrs
  open?: () => boolean
  state?: () => StateAttrs
  hidden?: () => boolean
}

/** Shared body of every `*.Arrow` part. */
export function useFloatingArrow(options: UseFloatingArrowOptions) {
  const { forwardRef, element } = useForwardElement(options.arrowEl)
  onScopeDispose(() => {
    if (options.arrowEl.value === element.value) options.arrowEl.value = null
  })

  const rootProps = computed(() => {
    const positioner = options.positioner
    const open = options.open?.()
    return mergeProps(
      {
        'aria-hidden': 'true',
        hidden: options.hidden?.() || undefined,
        style: positioner?.arrowStyles.value,
      },
      dataAttrs({
        ...(open === undefined ? {} : openState(open)),
        side: positioner?.side.value,
        align: positioner?.align.value,
        uncentered: positioner?.arrowUncentered.value,
        ...options.state?.(),
      }),
      options.attrs,
    )
  })

  return { forwardRef, element, rootProps }
}

export interface UseFloatingBackdropOptions {
  attrs: Attrs
  open: () => boolean
  mounted: () => boolean
  transitionAttrs: () => Attrs
  state?: () => StateAttrs
  style?: () => CSSProperties | undefined
}

/** Shared body of every `*.Backdrop` part. Render it with `v-if="rendered"`. */
export function useFloatingBackdrop(options: UseFloatingBackdropOptions) {
  const keepMounted = usePortalKeepMounted()
  const rendered = computed(() => options.mounted() || keepMounted.value)
  const rootProps = computed(() =>
    mergeProps(
      {
        role: 'presentation',
        hidden: !options.mounted() || undefined,
        style: { userSelect: 'none', WebkitUserSelect: 'none', ...options.style?.() },
      },
      dataAttrs({ ...openState(options.open()), ...options.state?.() }),
      options.transitionAttrs(),
      options.attrs,
    ),
  )
  return { rendered, rootProps }
}
