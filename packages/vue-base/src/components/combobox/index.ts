export { default as Root } from './ComboboxRoot.vue'
export { default as Label } from './ComboboxLabel.vue'
export { default as InputGroup } from './ComboboxInputGroup.vue'
export { default as Input } from './ComboboxInput.vue'
export { default as Trigger } from './ComboboxTrigger.vue'
export { default as Icon } from './ComboboxIcon.vue'
export { default as Clear } from './ComboboxClear.vue'
export { default as Value } from './ComboboxValue.vue'
export { default as Chips } from './ComboboxChips.vue'
export { default as Chip } from './ComboboxChip.vue'
export { default as ChipRemove } from './ComboboxChipRemove.vue'
export { default as Portal } from './ComboboxPortal.vue'
export { default as Backdrop } from './ComboboxBackdrop.vue'
export { default as Positioner } from './ComboboxPositioner.vue'
export { default as Popup } from './ComboboxPopup.vue'
export { default as Arrow } from './ComboboxArrow.vue'
export { default as List } from './ComboboxList.vue'
export { default as Item } from './ComboboxItem.vue'
export { default as ItemIndicator } from './ComboboxItemIndicator.vue'
export { default as Group } from './ComboboxGroup.vue'
export { default as GroupLabel } from './ComboboxGroupLabel.vue'
export { default as Empty } from './ComboboxEmpty.vue'
export { default as Status } from './ComboboxStatus.vue'
export { default as Collection } from './ComboboxCollection.vue'
export { default as Row } from './ComboboxRow.vue'
export { Separator } from '../separator'
export {
  ComboboxArrowDataAttributes,
  ComboboxBackdropDataAttributes,
  ComboboxChipDataAttributes,
  ComboboxChipRemoveDataAttributes,
  ComboboxClearDataAttributes,
  ComboboxInputDataAttributes,
  ComboboxInputGroupDataAttributes,
  ComboboxItemDataAttributes,
  ComboboxItemIndicatorDataAttributes,
  ComboboxListDataAttributes,
  ComboboxPopupDataAttributes,
  ComboboxPositionerCssVariables,
  ComboboxPositionerDataAttributes,
  ComboboxSeparatorDataAttributes,
  ComboboxTriggerDataAttributes,
} from './dataAttributes'
export { useFilter, useFilter as useComboboxFilter, createFilter, createItems } from './filter'
export { useFilteredItems, useFilteredItems as useComboboxFilteredItems } from './context'
export type { ComboboxRootProps, ComboboxRootState } from './ComboboxRoot.vue'
export type { ComboboxRootActions } from './useComboboxRoot'
export type { ComboboxLabelProps, ComboboxLabelState } from './ComboboxLabel.vue'
export type { ComboboxInputGroupProps, ComboboxInputGroupState } from './ComboboxInputGroup.vue'
export type { ComboboxInputProps, ComboboxInputState } from './ComboboxInput.vue'
export type { ComboboxTriggerProps, ComboboxTriggerState } from './ComboboxTrigger.vue'
export type { ComboboxIconProps } from './ComboboxIcon.vue'
export type { ComboboxClearProps, ComboboxClearState } from './ComboboxClear.vue'
export type { ComboboxValueProps, ComboboxValueState } from './ComboboxValue.vue'
export type { ComboboxChipsProps } from './ComboboxChips.vue'
export type { ComboboxChipProps, ComboboxChipState } from './ComboboxChip.vue'
export type { ComboboxChipRemoveProps, ComboboxChipRemoveState } from './ComboboxChipRemove.vue'
export type { ComboboxPortalProps } from './ComboboxPortal.vue'
export type { ComboboxBackdropProps, ComboboxBackdropState } from './ComboboxBackdrop.vue'
export type { ComboboxPositionerProps, ComboboxPositionerState } from './ComboboxPositioner.vue'
export type { ComboboxPopupProps, ComboboxPopupState } from './ComboboxPopup.vue'
export type { ComboboxArrowProps, ComboboxArrowState } from './ComboboxArrow.vue'
export type { ComboboxListProps, ComboboxListState } from './ComboboxList.vue'
export type { ComboboxItemProps, ComboboxItemState } from './ComboboxItem.vue'
export type {
  ComboboxItemIndicatorProps,
  ComboboxItemIndicatorState,
} from './ComboboxItemIndicator.vue'
export type { ComboboxGroupProps } from './ComboboxGroup.vue'
export type { ComboboxGroupLabelProps } from './ComboboxGroupLabel.vue'
export type { ComboboxEmptyProps } from './ComboboxEmpty.vue'
export type { ComboboxStatusProps } from './ComboboxStatus.vue'
export type { ComboboxRowProps } from './ComboboxRow.vue'
export type {
  SeparatorProps as ComboboxSeparatorProps,
  SeparatorState as ComboboxSeparatorState,
} from '../separator'
export type ComboboxIconState = Record<string, never>
export type ComboboxPortalState = Record<string, never>
export type ComboboxGroupState = Record<string, never>
export type ComboboxGroupLabelState = Record<string, never>
export type ComboboxStatusState = Record<string, never>
export type ComboboxEmptyState = Record<string, never>
export type ComboboxCollectionState = Record<string, never>
export type ComboboxCollectionProps = Record<string, never>
export type ComboboxRowState = Record<string, never>
export type ComboboxChipsState = Record<string, never>
export type {
  ComboboxChangeEventDetails,
  ComboboxChangeEventDetails as ComboboxRootChangeEventDetails,
  ComboboxChangeReason,
  ComboboxChangeReason as ComboboxRootChangeEventReason,
  ComboboxHighlightEventDetails,
  ComboboxHighlightEventDetails as ComboboxRootHighlightEventDetails,
  ComboboxHighlightReason,
  ComboboxHighlightReason as ComboboxRootHighlightEventReason,
  ComboboxItemValue,
  ComboboxOpenChangeEventDetails,
  ComboboxOpenChangeEventDetails as ComboboxRootOpenChangeEventDetails,
} from './context'
export type {
  ComboboxFilter,
  ComboboxFilterFn,
  ComboboxFilterOptions,
  ComboboxGroup as ComboboxItemGroup,
  ComboboxItemCollection,
  ComboboxPrimitiveValue,
  CreateComboboxItemsOptions,
} from './filter'
