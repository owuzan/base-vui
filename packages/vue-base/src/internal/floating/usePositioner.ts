import {
  arrow as arrowMiddleware,
  autoUpdate,
  flip,
  hide,
  limitShift,
  offset,
  shift,
  size,
  useFloating,
  type Boundary,
  type Middleware,
  type MiddlewareState,
  type Padding,
  type Placement,
  type VirtualElement,
} from '@floating-ui/vue'
import {
  computed,
  ref,
  toValue,
  type ComponentPublicInstance,
  type ComputedRef,
  type CSSProperties,
  type MaybeRefOrGetter,
} from 'vue'
import { unrefElement, type MaybeElementRef } from '../../utils/dom'
import { useDirection } from '../direction'

export type Side = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'
export type PhysicalSide = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'

export interface OffsetFunctionData {
  side: Side
  align: Align
  anchor: { width: number; height: number }
  positioner: { width: number; height: number }
}
export type OffsetValue = number | ((data: OffsetFunctionData) => number)

export interface CollisionAvoidance {
  side?: 'flip' | 'shift' | 'none'
  align?: 'flip' | 'shift' | 'none'
  fallbackAxisSide?: 'start' | 'end' | 'none'
}

export type PositionerAnchor = Element | VirtualElement | ComponentPublicInstance | null | undefined

/** Positioner props shared by every Base UI `*.Positioner` part. */
export interface PositionerProps {
  side?: Side
  align?: Align
  sideOffset?: OffsetValue
  alignOffset?: OffsetValue
  collisionPadding?: Padding
  collisionBoundary?: Boundary
  collisionAvoidance?: CollisionAvoidance
  sticky?: boolean
  arrowPadding?: number
  positionMethod?: 'absolute' | 'fixed'
  anchor?: PositionerAnchor | (() => PositionerAnchor)
  trackAnchor?: boolean
}

export interface UsePositionerOptions extends Omit<PositionerProps, 'anchor'> {
  open: MaybeRefOrGetter<boolean>
  /** Default anchor (usually the trigger); a `anchor` prop overrides it. */
  anchor: MaybeRefOrGetter<PositionerAnchor>
  floating: MaybeElementRef
  arrow?: MaybeElementRef
}

export const DEFAULT_COLLISION_AVOIDANCE: Required<CollisionAvoidance> = {
  side: 'flip',
  align: 'flip',
  fallbackAxisSide: 'end',
}

function isVirtualElement(value: unknown): value is VirtualElement {
  return (
    !!value &&
    typeof (value as VirtualElement).getBoundingClientRect === 'function' &&
    !(value instanceof Element)
  )
}

function resolveAnchor(
  value: PositionerAnchor | (() => PositionerAnchor),
): Element | VirtualElement | undefined {
  const resolved = typeof value === 'function' ? (value as () => PositionerAnchor)() : value
  if (isVirtualElement(resolved)) return resolved
  return unrefElement(resolved as Element | ComponentPublicInstance | null)
}

/** `@floating-ui/vue` with Base UI Positioner semantics. */
export function usePositioner(options: () => UsePositionerOptions) {
  const direction = useDirection()
  const opts = computed(options)

  const physicalSide = computed<PhysicalSide>(() => {
    const side = opts.value.side ?? 'bottom'
    const rtl = direction.value === 'rtl'
    if (side === 'inline-start') return rtl ? 'right' : 'left'
    if (side === 'inline-end') return rtl ? 'left' : 'right'
    return side
  })
  const placement = computed<Placement>(() => {
    const align = opts.value.align ?? 'center'
    return (align === 'center' ? physicalSide.value : `${physicalSide.value}-${align}`) as Placement
  })

  const reference = computed(() => {
    const o = opts.value
    return resolveAnchor(o.anchor as PositionerAnchor | (() => PositionerAnchor)) ?? null
  })
  const floating = computed(() => unrefElement(opts.value.floating) ?? null)
  const arrowEl = computed(() => unrefElement(opts.value.arrow) ?? null)

  type Size = { width: number; height: number }
  // Unset until `size()` measures them, like Base UI, so `var()` rules never see a 0px size.
  const available = ref<Size | null>(null)
  const anchorSize = ref<Size | null>(null)
  const positionerSize = ref<Size | null>(null)

  const offsetData = (
    renderedPlacement: Placement,
    rects: MiddlewareState['rects'],
  ): OffsetFunctionData => ({
    side: toLogicalSide(renderedPlacement.split('-')[0] as PhysicalSide),
    align: (renderedPlacement.split('-')[1] as Align | undefined) ?? 'center',
    anchor: { width: rects.reference.width, height: rects.reference.height },
    positioner: { width: rects.floating.width, height: rects.floating.height },
  })

  const toLogicalSide = (side: PhysicalSide): Side => {
    const requested = opts.value.side ?? 'bottom'
    if (requested !== 'inline-start' && requested !== 'inline-end') return side
    if (side !== 'left' && side !== 'right') return side
    const rtl = direction.value === 'rtl'
    return (side === 'left') !== rtl ? 'inline-start' : 'inline-end'
  }

  const middleware = computed<Middleware[]>(() => {
    const o = opts.value
    const avoidance = { ...DEFAULT_COLLISION_AVOIDANCE, ...o.collisionAvoidance }
    const padding = o.collisionPadding ?? 5
    const boundary = o.collisionBoundary ?? 'clippingAncestors'
    const resolveOffset = (value: OffsetValue | undefined, state: MiddlewareState) =>
      typeof value === 'function' ? value(offsetData(state.placement, state.rects)) : (value ?? 0)

    const list: Middleware[] = [
      offset((state) => ({
        mainAxis: resolveOffset(o.sideOffset, state),
        alignmentAxis: resolveOffset(o.alignOffset, state),
      })),
    ]
    const flipMiddleware =
      avoidance.side !== 'none' && (avoidance.side === 'flip' || avoidance.align === 'flip')
        ? flip({
            mainAxis: avoidance.side === 'flip',
            crossAxis: avoidance.align === 'flip' ? 'alignment' : false,
            fallbackAxisSideDirection: avoidance.fallbackAxisSide,
            padding,
            boundary,
          })
        : null
    const shiftMiddleware =
      avoidance.align !== 'none' || avoidance.side === 'shift'
        ? shift({
            mainAxis: avoidance.align !== 'none',
            crossAxis: avoidance.side === 'shift',
            limiter: o.sticky ? undefined : limitShift(),
            padding,
            boundary,
          })
        : null
    // Same order as Base UI: shift first when it owns the collision or the popup is centered.
    const shiftFirst =
      avoidance.side === 'shift' ||
      avoidance.align === 'shift' ||
      (o.align ?? 'center') === 'center'
    const ordered = shiftFirst
      ? [shiftMiddleware, flipMiddleware]
      : [flipMiddleware, shiftMiddleware]
    list.push(...ordered.filter((m): m is Middleware => m !== null))
    list.push(
      size({
        padding,
        boundary,
        apply({ availableWidth, availableHeight, rects }) {
          available.value = { width: availableWidth, height: availableHeight }
          anchorSize.value = { width: rects.reference.width, height: rects.reference.height }
          positionerSize.value = { width: rects.floating.width, height: rects.floating.height }
        },
      }),
    )
    if (arrowEl.value) {
      list.push(arrowMiddleware({ element: arrowEl, padding: o.arrowPadding ?? 5 }))
    }
    list.push(
      hide({ strategy: 'referenceHidden' }),
      transformOrigin(() => arrowEl.value),
    )
    return list
  })

  const result = useFloating(reference, floating, {
    open: () => !!toValue(opts.value.open),
    placement,
    strategy: () => opts.value.positionMethod ?? 'absolute',
    middleware,
    transform: false,
    whileElementsMounted: (ref, flt, update) =>
      autoUpdate(ref, flt, update, {
        elementResize: true,
        layoutShift: opts.value.trackAnchor !== false,
        ancestorScroll: opts.value.trackAnchor !== false,
      }),
  })

  const renderedSide = computed<Side>(() =>
    toLogicalSide(result.placement.value.split('-')[0] as PhysicalSide),
  )
  const renderedAlign = computed<Align>(
    () => (result.placement.value.split('-')[1] as Align | undefined) ?? 'center',
  )
  const anchorHidden = computed(() => !!result.middlewareData.value.hide?.referenceHidden)
  const arrowUncentered = computed(() => {
    const data = result.middlewareData.value.arrow
    return !!data && data.centerOffset !== 0
  })

  const px = (value: number | undefined) => (value === undefined ? undefined : `${value}px`)
  const floatingStyles = computed<CSSProperties>(() => ({
    ...result.floatingStyles.value,
    '--anchor-width': px(anchorSize.value?.width),
    '--anchor-height': px(anchorSize.value?.height),
    // Base UI seeds these so `max-height: var(--available-height)` resolves on the first pass.
    '--available-width': px(available.value?.width) ?? '100vw',
    '--available-height': px(available.value?.height) ?? '100vh',
    '--positioner-width': px(positionerSize.value?.width),
    '--positioner-height': px(positionerSize.value?.height),
    '--transform-origin': result.middlewareData.value.transformOrigin?.value ?? 'center',
  }))

  const arrowStyles = computed<CSSProperties>(() => {
    const data = result.middlewareData.value.arrow
    return {
      position: 'absolute',
      left: data?.x != null ? `${data.x}px` : undefined,
      top: data?.y != null ? `${data.y}px` : undefined,
    }
  })

  const positionerAttrs: ComputedRef<Record<string, string | undefined>> = computed(() => ({
    'data-side': renderedSide.value,
    'data-align': renderedAlign.value,
    'data-anchor-hidden': anchorHidden.value ? '' : undefined,
  }))

  return {
    floatingStyles,
    arrowStyles,
    positionerAttrs,
    side: renderedSide,
    align: renderedAlign,
    anchorHidden,
    arrowUncentered,
    isPositioned: result.isPositioned,
    update: result.update,
  }
}

/** Sets `middlewareData.transformOrigin.value` so popups scale from the anchor/arrow. */
function transformOrigin(getArrow: () => HTMLElement | null): Middleware {
  return {
    name: 'transformOrigin',
    fn({ placement, rects, middlewareData, x, y }) {
      const side = placement.split('-')[0]
      const arrowData = middlewareData.arrow
      const anchorCenterX = rects.reference.x + rects.reference.width / 2 - x
      const anchorCenterY = rects.reference.y + rects.reference.height / 2 - y
      const arrow = getArrow()
      const originX =
        arrowData?.x != null ? arrowData.x + (arrow?.offsetWidth ?? 0) / 2 : anchorCenterX
      const originY =
        arrowData?.y != null ? arrowData.y + (arrow?.offsetHeight ?? 0) / 2 : anchorCenterY
      const gapX =
        side === 'left'
          ? rects.reference.x - (x + rects.floating.width)
          : x - (rects.reference.x + rects.reference.width)
      const gapY =
        side === 'top'
          ? rects.reference.y - (y + rects.floating.height)
          : y - (rects.reference.y + rects.reference.height)
      const value =
        side === 'top'
          ? `${originX}px calc(100% + ${gapY}px)`
          : side === 'bottom'
            ? `${originX}px ${-gapY}px`
            : side === 'left'
              ? `calc(100% + ${gapX}px) ${originY}px`
              : `${-gapX}px ${originY}px`
      return { data: { value } }
    },
  }
}
