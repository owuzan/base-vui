export { default as Root } from './CollapsibleRoot.vue'
export { default as Trigger } from './CollapsibleTrigger.vue'
export { default as Panel } from './CollapsiblePanel.vue'
export type { CollapsibleRootProps } from './CollapsibleRoot.vue'
export type { CollapsibleTriggerProps } from './CollapsibleTrigger.vue'
export type { CollapsiblePanelProps } from './CollapsiblePanel.vue'
export type {
  CollapsibleChangeEventDetails,
  CollapsibleChangeReason,
  CollapsibleRootState,
} from './context'
export type { CollapsiblePanelState, CollapsibleTriggerState } from './context'
export type {
  CollapsibleChangeEventDetails as CollapsibleRootChangeEventDetails,
  CollapsibleChangeReason as CollapsibleRootChangeEventReason,
} from './context'
export * from './attributes'
