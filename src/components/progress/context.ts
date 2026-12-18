import { type ComputedRef, type Ref } from 'vue'
import { createContext } from '../../internal/context'

export type ProgressStatus = 'indeterminate' | 'progressing' | 'complete'

export interface ProgressRootState {
  status: ProgressStatus
}

export type ProgressState = ProgressRootState
export type ProgressTrackState = ProgressRootState
export type ProgressIndicatorState = ProgressRootState
export type ProgressValueState = ProgressRootState
export type ProgressLabelState = ProgressRootState

export interface ProgressRootContext {
  value: ComputedRef<number | null>
  percentage: ComputedRef<number | null>
  formattedValue: ComputedRef<string | null>
  status: ComputedRef<ProgressStatus>
  stateAttrs: ComputedRef<Record<string, string | undefined>>
  labelId: Ref<string | undefined>
}

const RootContext = createContext<ProgressRootContext>('Progress')
export const provideProgressRootContext = RootContext.provide

export const useProgressRootContext = RootContext.use
