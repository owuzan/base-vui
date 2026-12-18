import { type ComputedRef } from 'vue'
import { createCollection } from '../../internal/composite'
import { createContext } from '../../internal/context'
import type { ChangeDetails } from '../../utils'

export type ToggleGroupOrientation = 'horizontal' | 'vertical'

export type ToggleGroupChangeEventReason = 'none'

export type ToggleGroupChangeEventDetails = ChangeDetails<ToggleGroupChangeEventReason>

export const toggleGroupCollection = createCollection<{ value: string }>('toggle-group')

export interface ToggleGroupContext {
  value: ComputedRef<string[]>
  disabled: ComputedRef<boolean>
  orientation: ComputedRef<ToggleGroupOrientation>
  setGroupValue: (value: string, pressed: boolean, details: ToggleGroupChangeEventDetails) => void
  /** Roving focus API. Absent inside a Toolbar, which manages focus itself. */
  roving?: {
    getTabIndex: (index: number) => 0 | -1
    highlight: (index: number, options?: { focus?: boolean }) => void
  }
}

const GroupContext = createContext<ToggleGroupContext>('ToggleGroup')
export const provideToggleGroupContext = GroupContext.provide

export const useToggleGroupContext = GroupContext.useOptional
