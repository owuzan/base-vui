import type { MaybeRefOrGetter } from 'vue'
import { withNamespace } from '../../internal/context'
import * as Combobox from '../combobox'
import type {
  ComboboxFilter,
  ComboboxFilterOptions,
  ComboboxInputGroupState,
  ComboboxItemState,
  ComboboxTriggerState,
  ComboboxValueProps,
} from '../combobox'

export { default as Root } from './AutocompleteRoot.vue'
export const Input: typeof Combobox.Input = withNamespace(Combobox.Input, 'Autocomplete')
export const InputGroup: typeof Combobox.InputGroup = withNamespace(
  Combobox.InputGroup,
  'Autocomplete',
)
export const Trigger: typeof Combobox.Trigger = withNamespace(Combobox.Trigger, 'Autocomplete')
export const Icon: typeof Combobox.Icon = withNamespace(Combobox.Icon, 'Autocomplete')
export const Clear: typeof Combobox.Clear = withNamespace(Combobox.Clear, 'Autocomplete')
export const Value: typeof Combobox.Value = withNamespace(Combobox.Value, 'Autocomplete')
export const Portal: typeof Combobox.Portal = withNamespace(Combobox.Portal, 'Autocomplete')
export const Backdrop: typeof Combobox.Backdrop = withNamespace(Combobox.Backdrop, 'Autocomplete')
export const Positioner: typeof Combobox.Positioner = withNamespace(
  Combobox.Positioner,
  'Autocomplete',
)
export const Popup: typeof Combobox.Popup = withNamespace(Combobox.Popup, 'Autocomplete')
export const Arrow: typeof Combobox.Arrow = withNamespace(Combobox.Arrow, 'Autocomplete')
export const List: typeof Combobox.List = withNamespace(Combobox.List, 'Autocomplete')
export const Item: typeof Combobox.Item = withNamespace(Combobox.Item, 'Autocomplete')
export const Group: typeof Combobox.Group = withNamespace(Combobox.Group, 'Autocomplete')
export const GroupLabel: typeof Combobox.GroupLabel = withNamespace(
  Combobox.GroupLabel,
  'Autocomplete',
)
export const Empty: typeof Combobox.Empty = withNamespace(Combobox.Empty, 'Autocomplete')
export const Status: typeof Combobox.Status = withNamespace(Combobox.Status, 'Autocomplete')
export const Collection: typeof Combobox.Collection = withNamespace(
  Combobox.Collection,
  'Autocomplete',
)
export const Row: typeof Combobox.Row = withNamespace(Combobox.Row, 'Autocomplete')
export const Separator: typeof Combobox.Separator = withNamespace(
  Combobox.Separator,
  'Autocomplete',
)
export {
  AutocompleteArrowDataAttributes,
  AutocompleteBackdropDataAttributes,
  AutocompleteClearDataAttributes,
  AutocompleteInputDataAttributes,
  AutocompleteInputGroupDataAttributes,
  AutocompleteItemDataAttributes,
  AutocompletePopupDataAttributes,
  AutocompletePositionerCssVariables,
  AutocompletePositionerDataAttributes,
  AutocompleteSeparatorDataAttributes,
  AutocompleteTriggerDataAttributes,
} from './dataAttributes'
export const useFilter: (options?: MaybeRefOrGetter<AutocompleteFilterOptions>) => ComboboxFilter =
  Combobox.useFilter
export { useFilter as useAutocompleteFilter }
export { useFilteredItems, useFilteredItems as useAutocompleteFilteredItems } from '../combobox'
export type { AutocompleteRootProps, AutocompleteRootState } from './AutocompleteRoot.vue'
export type {
  ComboboxInputProps as AutocompleteInputProps,
  ComboboxInputState as AutocompleteInputState,
  ComboboxInputGroupProps as AutocompleteInputGroupProps,
  ComboboxTriggerProps as AutocompleteTriggerProps,
  ComboboxIconProps as AutocompleteIconProps,
  ComboboxClearProps as AutocompleteClearProps,
  ComboboxClearState as AutocompleteClearState,
  ComboboxPortalProps as AutocompletePortalProps,
  ComboboxBackdropProps as AutocompleteBackdropProps,
  ComboboxPositionerProps as AutocompletePositionerProps,
  ComboboxPositionerState as AutocompletePositionerState,
  ComboboxPopupProps as AutocompletePopupProps,
  ComboboxPopupState as AutocompletePopupState,
  ComboboxArrowProps as AutocompleteArrowProps,
  ComboboxArrowState as AutocompleteArrowState,
  ComboboxBackdropState as AutocompleteBackdropState,
  ComboboxValueState as AutocompleteValueState,
  ComboboxRootActions as AutocompleteRootActions,
  ComboboxListProps as AutocompleteListProps,
  ComboboxListState as AutocompleteListState,
  ComboboxItemProps as AutocompleteItemProps,
  ComboboxGroupProps as AutocompleteGroupProps,
  ComboboxGroupLabelProps as AutocompleteGroupLabelProps,
  ComboboxEmptyProps as AutocompleteEmptyProps,
  ComboboxStatusProps as AutocompleteStatusProps,
  ComboboxRowProps as AutocompleteRowProps,
  ComboboxSeparatorProps as AutocompleteSeparatorProps,
  ComboboxChangeReason as AutocompleteChangeReason,
  ComboboxChangeReason as AutocompleteRootChangeEventReason,
  ComboboxHighlightEventDetails as AutocompleteHighlightEventDetails,
  ComboboxHighlightEventDetails as AutocompleteRootHighlightEventDetails,
  ComboboxHighlightReason as AutocompleteRootHighlightEventReason,
  ComboboxFilter as AutocompleteFilter,
} from '../combobox'
export type {
  ComboboxIconState as AutocompleteIconState,
  ComboboxPortalState as AutocompletePortalState,
  ComboboxGroupState as AutocompleteGroupState,
  ComboboxGroupLabelState as AutocompleteGroupLabelState,
  ComboboxStatusState as AutocompleteStatusState,
  ComboboxEmptyState as AutocompleteEmptyState,
  ComboboxCollectionState as AutocompleteCollectionState,
  ComboboxCollectionProps as AutocompleteCollectionProps,
  ComboboxRowState as AutocompleteRowState,
  ComboboxSeparatorState as AutocompleteSeparatorState,
} from '../combobox'
export type AutocompleteTriggerState = Omit<ComboboxTriggerState, 'placeholder'>
export type AutocompleteInputGroupState = Omit<ComboboxInputGroupState, 'placeholder'>
export type AutocompleteItemState = Omit<ComboboxItemState, 'selected'>
export type AutocompleteValueProps = Omit<ComboboxValueProps, 'placeholder'>
export type AutocompleteFilterOptions = Omit<ComboboxFilterOptions, 'multiple' | 'value'>
export type {
  AutocompleteMode,
  AutocompleteChangeEventDetails,
  AutocompleteChangeEventDetails as AutocompleteRootChangeEventDetails,
  AutocompleteOpenChangeEventDetails,
  AutocompleteOpenChangeEventDetails as AutocompleteRootOpenChangeEventDetails,
} from './context'
