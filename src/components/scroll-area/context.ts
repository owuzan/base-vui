import {
  computed,
  reactive,
  ref,
  shallowRef,
  type ComputedRef,
  type Ref,
  type ShallowRef,
} from 'vue'
import { createContext } from '../../internal/context'

export type ScrollAreaOrientation = 'vertical' | 'horizontal'

export interface OverflowEdges {
  xStart: boolean
  xEnd: boolean
  yStart: boolean
  yEnd: boolean
}

export interface ScrollAreaState extends OverflowEdges {
  scrolling: boolean
  hasOverflowX: boolean
  hasOverflowY: boolean
  overflowXStart: boolean
  overflowXEnd: boolean
  overflowYStart: boolean
  overflowYEnd: boolean
  /** Whether the scrollbar corner is hidden. */
  cornerHidden: boolean
}

export interface ScrollAreaContext {
  rootEl: ShallowRef<HTMLElement | null>
  viewportEl: ShallowRef<HTMLElement | null>
  contentEl: ShallowRef<HTMLElement | null>
  scrollbarEls: Record<ScrollAreaOrientation, HTMLElement | null>
  thumbEls: Record<ScrollAreaOrientation, HTMLElement | null>
  hovering: Ref<boolean>
  scrolling: Record<ScrollAreaOrientation, boolean>
  hasOverflow: Record<ScrollAreaOrientation, boolean>
  edges: OverflowEdges
  /** Distance in px from each edge, exposed as `--scroll-area-overflow-*` on the viewport. */
  distances: { xStart: number; xEnd: number; yStart: number; yEnd: number }
  thumbSize: { width: number; height: number }
  thumbOffset: Record<ScrollAreaOrientation, number>
  cornerSize: { width: number; height: number }
  state: ComputedRef<ScrollAreaState>
  stateAttrs: ComputedRef<Record<string, string | undefined>>
  update: () => void
  handleScroll: () => void
  markUserInteraction: () => void
}

const RootContext = createContext<ScrollAreaContext>('ScrollArea')

export function createScrollAreaContext(): Omit<
  ScrollAreaContext,
  'update' | 'handleScroll' | 'markUserInteraction'
> {
  const scrolling = reactive({ vertical: false, horizontal: false })
  const hasOverflow = reactive({ vertical: false, horizontal: false })
  const edges = reactive({ xStart: false, xEnd: false, yStart: false, yEnd: false })
  const cornerSize = reactive({ width: 0, height: 0 })
  const state = computed<ScrollAreaState>(() => ({
    scrolling: scrolling.vertical || scrolling.horizontal,
    hasOverflowX: hasOverflow.horizontal,
    hasOverflowY: hasOverflow.vertical,
    ...edges,
    overflowXStart: edges.xStart,
    overflowXEnd: edges.xEnd,
    overflowYStart: edges.yStart,
    overflowYEnd: edges.yEnd,
    cornerHidden: cornerSize.width === 0 || cornerSize.height === 0,
  }))
  return {
    rootEl: shallowRef(null),
    viewportEl: shallowRef(null),
    contentEl: shallowRef(null),
    scrollbarEls: reactive({ vertical: null, horizontal: null }) as Record<
      ScrollAreaOrientation,
      HTMLElement | null
    >,
    thumbEls: reactive({ vertical: null, horizontal: null }) as Record<
      ScrollAreaOrientation,
      HTMLElement | null
    >,
    hovering: ref(false),
    scrolling,
    hasOverflow,
    edges,
    distances: reactive({ xStart: 0, xEnd: 0, yStart: 0, yEnd: 0 }),
    thumbSize: reactive({ width: 0, height: 0 }),
    thumbOffset: reactive({ vertical: 0, horizontal: 0 }),
    cornerSize,
    state,
    stateAttrs: computed(() => ({
      'data-has-overflow-x': state.value.hasOverflowX ? '' : undefined,
      'data-has-overflow-y': state.value.hasOverflowY ? '' : undefined,
      'data-overflow-x-start': edges.xStart ? '' : undefined,
      'data-overflow-x-end': edges.xEnd ? '' : undefined,
      'data-overflow-y-start': edges.yStart ? '' : undefined,
      'data-overflow-y-end': edges.yEnd ? '' : undefined,
      'data-scrolling': state.value.scrolling ? '' : undefined,
    })),
  }
}

export const provideScrollAreaContext = RootContext.provide
export const useScrollAreaContext = RootContext.use

const ScrollbarContext = createContext<{ orientation: ComputedRef<ScrollAreaOrientation> }>(
  'ScrollArea',
  'Scrollbar',
)

export function provideScrollbarContext(orientation: ComputedRef<ScrollAreaOrientation>) {
  ScrollbarContext.provide({ orientation })
}

export const useScrollbarContext = ScrollbarContext.use

export interface Size {
  width: number
  height: number
}

export interface Coords {
  x: number
  y: number
}

export interface HiddenState {
  x: boolean
  y: boolean
  corner: boolean
}
