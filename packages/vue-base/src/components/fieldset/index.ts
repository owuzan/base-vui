export { default as Root } from './FieldsetRoot.vue'
export { default as Legend } from './FieldsetLegend.vue'
export type {
  FieldsetLegendState,
  FieldsetRootProps,
  FieldsetRootState,
  FieldsetState,
} from './FieldsetRoot.vue'
export type { FieldsetLegendProps } from './FieldsetLegend.vue'
export { useFieldsetContext, type FieldsetContext } from './context'

export const FieldsetLegendDataAttributes = { disabled: 'data-disabled' } as const
