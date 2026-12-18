import {
  ComboboxArrowDataAttributes,
  ComboboxBackdropDataAttributes,
  ComboboxClearDataAttributes,
  comboboxControlStateAttributes,
  comboboxFieldStateAttributes,
  ComboboxInputDataAttributes,
  ComboboxPopupDataAttributes,
  ComboboxPositionerCssVariables,
  ComboboxPositionerDataAttributes,
  ComboboxSeparatorDataAttributes,
} from '../combobox/dataAttributes'

export const AutocompleteArrowDataAttributes = ComboboxArrowDataAttributes

export const AutocompleteBackdropDataAttributes = ComboboxBackdropDataAttributes

export const AutocompleteClearDataAttributes = ComboboxClearDataAttributes

export const AutocompleteInputDataAttributes = ComboboxInputDataAttributes

export const AutocompleteInputGroupDataAttributes = {
  ...comboboxControlStateAttributes,
  ...comboboxFieldStateAttributes,
  listEmpty: 'data-list-empty',
} as const

export const AutocompleteItemDataAttributes = {
  highlighted: 'data-highlighted',
  disabled: 'data-disabled',
} as const

export const AutocompletePopupDataAttributes = ComboboxPopupDataAttributes

export const AutocompletePositionerCssVariables = ComboboxPositionerCssVariables

export const AutocompletePositionerDataAttributes = ComboboxPositionerDataAttributes

export const AutocompleteSeparatorDataAttributes = ComboboxSeparatorDataAttributes

export const AutocompleteTriggerDataAttributes = {
  ...comboboxControlStateAttributes,
  required: 'data-required',
  ...comboboxFieldStateAttributes,
  listEmpty: 'data-list-empty',
} as const
