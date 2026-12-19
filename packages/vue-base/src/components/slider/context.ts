import { type ComputedRef, type Ref, type ShallowRef } from 'vue'
import { createCollection } from '../../internal/composite'
import type { ChangeDetails } from '../../utils/changeEventDetails'
import type { FieldControlApi } from '../field'
import { createContext } from '../../internal/context'

export type SliderOrientation = 'horizontal' | 'vertical'
export type SliderThumbAlignment = 'center' | 'edge' | 'edge-client-only'
export type SliderThumbCollisionBehavior = 'push' | 'swap' | 'none'
export type SliderChangeReason = 'input-change' | 'track-press' | 'drag' | 'keyboard' | 'none'

export interface SliderRootChangeEventCustomProperties {
  activeThumbIndex: number
}

export type SliderChangeEventDetails = ChangeDetails<SliderChangeReason, Event | undefined> &
  SliderRootChangeEventCustomProperties

export interface SliderCommitEventDetails {
  reason: SliderChangeReason
  event: Event | undefined
}

export interface SliderRootState {
  activeThumbIndex: number
  disabled: boolean
  dragging: boolean
  min: number
  max: number
  minStepsBetweenValues: number
  orientation: SliderOrientation
  step: number
  values: readonly number[]
  touched: boolean
  dirty: boolean
  valid: boolean | null
  filled: boolean
  focused: boolean
}

export type SliderLabelState = SliderRootState
export type SliderValueState = SliderRootState
export type SliderControlState = SliderRootState
export type SliderTrackState = SliderRootState
export type SliderIndicatorState = SliderRootState

export interface SliderThumbState extends SliderRootState {
  index: number
}

export interface ThumbMetadata {
  inputId: string | undefined
}

export interface SliderThumbData {
  input: HTMLInputElement | null
  /** Read lazily: the id depends on the thumb's index in the collection. */
  inputId: () => string
  disabled: boolean
}

export const SliderThumbCollection = createCollection<SliderThumbData>('base-vui:slider-thumbs')

export interface SliderRootContext {
  values: ComputedRef<number[]>
  range: ComputedRef<boolean>
  min: ComputedRef<number>
  max: ComputedRef<number>
  step: ComputedRef<number>
  largeStep: ComputedRef<number>
  orientation: ComputedRef<SliderOrientation>
  disabled: ComputedRef<boolean>
  form: ComputedRef<string | undefined>
  format: ComputedRef<Intl.NumberFormatOptions | undefined>
  isRtl: ComputedRef<boolean>
  thumbAlignment: ComputedRef<SliderThumbAlignment>
  /** Measured size of a thumb along the slider axis, used by edge alignment. */
  thumbSize: Ref<number>
  activeThumbIndex: Ref<number>
  /** The thumb that was active last, kept above the others in range sliders. */
  lastUsedThumbIndex: Ref<number>
  setActiveThumb: (index: number) => void
  dragging: Ref<boolean>
  labelId: Ref<string | undefined>
  formattedValues: ComputedRef<string[]>
  state: ComputedRef<SliderRootState>
  /** Data attributes shared by every part. */
  stateAttrs: ComputedRef<Record<string, string | undefined>>
  field: FieldControlApi
  thumbs: ComputedRef<{ element: HTMLElement; data: SliderThumbData }[]>
  controlEl: ShallowRef<HTMLElement | null>
  /** Sets one thumb's value, resolving collisions; returns the thumb's index afterwards. */
  setThumbValue: (
    index: number,
    value: number,
    reason: SliderChangeReason,
    event?: Event,
    behavior?: SliderThumbCollisionBehavior,
  ) => number
  commitValue: (reason: SliderChangeReason, event?: Event) => void
  /** Thumb/indicator offset along the axis, as a CSS length. */
  positionStyle: (percent: number) => string
}

const RootContext = createContext<SliderRootContext>('Slider')
export const provideSliderRootContext = RootContext.provide

export const useSliderRootContext = RootContext.use
