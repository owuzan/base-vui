export { default as Root } from './SliderRoot.vue'
export { default as Label } from './SliderLabel.vue'
export { default as Value } from './SliderValue.vue'
export { default as Control } from './SliderControl.vue'
export { default as Track } from './SliderTrack.vue'
export { default as Indicator } from './SliderIndicator.vue'
export { default as Thumb } from './SliderThumb.vue'
export type { SliderRootProps, SliderValue as SliderRootValue } from './SliderRoot.vue'
export type { SliderLabelProps } from './SliderLabel.vue'
export type { SliderValueProps, SliderValueSlotProps } from './SliderValue.vue'
export type { SliderControlProps } from './SliderControl.vue'
export type { SliderTrackProps } from './SliderTrack.vue'
export type { SliderIndicatorProps } from './SliderIndicator.vue'
export type { SliderThumbProps } from './SliderThumb.vue'
export type {
  SliderChangeEventDetails,
  SliderChangeReason,
  SliderCommitEventDetails,
  SliderControlState,
  SliderIndicatorState,
  SliderLabelState,
  SliderOrientation,
  SliderRootChangeEventCustomProperties,
  SliderRootState,
  SliderThumbAlignment,
  SliderThumbCollisionBehavior,
  SliderThumbState,
  SliderTrackState,
  SliderValueState,
  ThumbMetadata,
} from './context'
export type {
  SliderChangeReason as SliderRootChangeEventReason,
  SliderChangeEventDetails as SliderRootChangeEventDetails,
  SliderChangeReason as SliderRootCommitEventReason,
  SliderCommitEventDetails as SliderRootCommitEventDetails,
} from './context'
export {
  SliderControlDataAttributes,
  SliderIndicatorDataAttributes,
  SliderRootDataAttributes,
  SliderThumbDataAttributes,
  SliderTrackDataAttributes,
  SliderValueDataAttributes,
} from './dataAttributes'
