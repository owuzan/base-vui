import { type ComputedRef, type Ref } from 'vue'
import { createContext } from '../../internal/context'

export type MeterRootState = Record<string, never>
export type MeterTrackState = Record<string, never>
export type MeterIndicatorState = Record<string, never>
export type MeterValueState = Record<string, never>
export type MeterLabelState = Record<string, never>

export interface MeterRootContext {
  value: ComputedRef<number>
  clampedValue: ComputedRef<number>
  min: ComputedRef<number>
  max: ComputedRef<number>
  percentage: ComputedRef<number>
  formattedValue: ComputedRef<string>
  labelId: Ref<string | undefined>
}

const RootContext = createContext<MeterRootContext>('Meter')
export const provideMeterRootContext = RootContext.provide

export const useMeterRootContext = RootContext.use
