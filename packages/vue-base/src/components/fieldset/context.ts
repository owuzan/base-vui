import type { ComputedRef, Ref } from 'vue'
import { createContext } from '../../internal/context'

export interface FieldsetContext {
  disabled: ComputedRef<boolean>
  legendId: Ref<string | undefined>
}

const RootContext = createContext<FieldsetContext>('Fieldset')
export const provideFieldsetContext = RootContext.provide
export const useFieldsetContext = RootContext.useOptional

export const useFieldsetRootContext = RootContext.use
