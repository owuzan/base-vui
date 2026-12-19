# Select parity with Base UI

Source: https://base-ui.com/react/components/select (API reference, incl. `Select.FilterProvider` preview), checked 2026-12-18.

Status: `done` (already matched), `implemented now` (added in this pass), `N/A` (with reason).
React-only concepts map to Vue: `className`/`style` functions to `class`/`style` plus data attributes, `render` to `as`/`asChild`, refs to template refs/`defineExpose`, callbacks to emits.

Summary: 121 done, 106 implemented now, 0 N/A.

## Parts and helpers

| item                   | Base UI | base-vui                                                           | status          |
| ---------------------- | ------- | ------------------------------------------------------------------ | --------------- |
| Select.Root            | part    | `Select.Root`                                                      | done            |
| Select.Label           | part    | `Select.Label`                                                     | done            |
| Select.Trigger         | part    | `Select.Trigger`                                                   | done            |
| Select.Value           | part    | `Select.Value`                                                     | done            |
| Select.Icon            | part    | `Select.Icon`                                                      | done            |
| Select.Portal          | part    | `Select.Portal`                                                    | done            |
| Select.Backdrop        | part    | `Select.Backdrop`                                                  | done            |
| Select.Positioner      | part    | `Select.Positioner`                                                | done            |
| Select.Popup           | part    | `Select.Popup`                                                     | done            |
| Select.List            | part    | `Select.List`                                                      | done            |
| Select.Arrow           | part    | `Select.Arrow`                                                     | done            |
| Select.Item            | part    | `Select.Item`                                                      | done            |
| Select.ItemText        | part    | `Select.ItemText`                                                  | done            |
| Select.ItemIndicator   | part    | `Select.ItemIndicator`                                             | done            |
| Select.Group           | part    | `Select.Group`                                                     | done            |
| Select.GroupLabel      | part    | `Select.GroupLabel`                                                | done            |
| Select.Separator       | part    | `Select.Separator`                                                 | done            |
| Select.ScrollUpArrow   | part    | `Select.ScrollUpArrow`                                             | done            |
| Select.ScrollDownArrow | part    | `Select.ScrollDownArrow`                                           | done            |
| Select.FilterProvider  | part    | `Select.FilterProvider`                                            | implemented now |
| Select.Input           | part    | `Select.Input`                                                     | implemented now |
| Select.Clear           | part    | `Select.Clear`                                                     | implemented now |
| Select.Empty           | part    | `Select.Empty`                                                     | implemented now |
| Select.useFilter       | hook    | `Select.useFilter` / `useSelectFilter` (also from `base-vui-core`) | implemented now |

## Exported enums

| item                                | Base UI | base-vui                                                   | status          |
| ----------------------------------- | ------- | ---------------------------------------------------------- | --------------- |
| SelectTriggerDataAttributes         | enum    | `SelectTriggerDataAttributes` (also from `Select`)         | implemented now |
| SelectValueDataAttributes           | enum    | `SelectValueDataAttributes` (also from `Select`)           | implemented now |
| SelectIconDataAttributes            | enum    | `SelectIconDataAttributes` (also from `Select`)            | implemented now |
| SelectBackdropDataAttributes        | enum    | `SelectBackdropDataAttributes` (also from `Select`)        | implemented now |
| SelectPositionerCssVariables        | enum    | `SelectPositionerCssVariables` (also from `Select`)        | implemented now |
| SelectPositionerDataAttributes      | enum    | `SelectPositionerDataAttributes` (also from `Select`)      | implemented now |
| SelectPopupDataAttributes           | enum    | `SelectPopupDataAttributes` (also from `Select`)           | implemented now |
| SelectItemDataAttributes            | enum    | `SelectItemDataAttributes` (also from `Select`)            | implemented now |
| SelectItemIndicatorDataAttributes   | enum    | `SelectItemIndicatorDataAttributes` (also from `Select`)   | implemented now |
| SelectArrowDataAttributes           | enum    | `SelectArrowDataAttributes` (also from `Select`)           | implemented now |
| SelectScrollDownArrowDataAttributes | enum    | `SelectScrollDownArrowDataAttributes` (also from `Select`) | implemented now |
| SelectScrollUpArrowDataAttributes   | enum    | `SelectScrollUpArrowDataAttributes` (also from `Select`)   | implemented now |
| SelectInputDataAttributes           | enum    | `SelectInputDataAttributes` (also from `Select`)           | implemented now |
| SelectClearDataAttributes           | enum    | `SelectClearDataAttributes` (also from `Select`)           | implemented now |
| SelectSeparatorDataAttributes       | enum    | `SelectSeparatorDataAttributes` (also from `Select`)       | implemented now |

## Shared (every part)

| item      | Base UI                     | base-vui                                               | status |
| --------- | --------------------------- | ------------------------------------------------------ | ------ |
| className | string \| fn(state)         | `class` + data attributes                              | done   |
| style     | object \| fn(state)         | `style` + data attributes / CSS variables              | done   |
| render    | element \| fn(props, state) | `as` / `asChild`; state via scoped slot                | done   |
| ref       | React ref                   | template ref (`useForwardElement` exposes the element) | done   |

## Root

| item                 | Base UI                                  | base-vui                                                                               | status          |
| -------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------- | --------------- |
| name                 | string                                   | `name`                                                                                 | done            |
| defaultValue         | Value \| Value[] \| null                 | `defaultValue`                                                                         | done            |
| value                | Value \| Value[] \| null                 | `modelValue` (`v-model`)                                                               | done            |
| onValueChange        | (value, details)                         | `@value-change` + `update:modelValue`                                                  | done            |
| defaultOpen          | boolean = false                          | `defaultOpen`                                                                          | done            |
| open                 | boolean                                  | `open` (`v-model:open`)                                                                | done            |
| onOpenChange         | (open, details)                          | `@open-change` + `update:open`                                                         | done            |
| onOpenChangeComplete | (open)                                   | `@open-change-complete`                                                                | done            |
| highlightItemOnHover | boolean = true                           | `highlightItemOnHover`                                                                 | done            |
| actionsRef           | RefObject<{ unmount, close }>            | `actionsRef` (Ref or function) + template ref via `defineExpose({ close, unmount })`   | implemented now |
| autoComplete         | string                                   | `autoComplete` on the hidden input, passed through unchanged (no attribute when unset) | implemented now |
| form                 | string                                   | `form` on the hidden input(s)                                                          | implemented now |
| isItemEqualToValue   | fn = Object.is                           | `isItemEqualToValue`                                                                   | done            |
| itemToStringLabel    | fn                                       | `itemToStringLabel`                                                                    | done            |
| itemToStringValue    | fn                                       | `itemToStringValue`                                                                    | done            |
| items                | record \| {label,value}[] \| Group[]     | `items` (record, entries)                                                              | done            |
| items as Group[]     | `{ value, items }[]`                     | `items` groups are flattened for labels                                                | implemented now |
| modal                | boolean = true                           | `modal`                                                                                | done            |
| multiple             | boolean = false                          | `multiple`                                                                             | done            |
| onItemHighlighted    | (value, { reason, event, index })        | `@item-highlighted` (`keyboard` / `pointer` / `none`, index among matching items)      | implemented now |
| disabled             | boolean = false                          | `disabled`                                                                             | done            |
| readOnly             | boolean = false                          | `readOnly` (also `readonly` on the hidden input)                                       | implemented now |
| readOnly behavior    | popup opens and browses, value is locked | opens on press/keys; item press, closed typeahead and autofill do not commit           | implemented now |
| required             | boolean = false                          | `required` (hidden input not required in `multiple` once something is selected)        | implemented now |
| inputRef             | Ref<HTMLInputElement>                    | `inputRef` (Ref or function ref)                                                       | implemented now |
| id                   | string                                   | `id`                                                                                   | done            |
| children             | ReactNode                                | default slot (`{ open, value }`)                                                       | done            |
| browser autofill     | matches value or label, case-insensitive | hidden input `change` handler                                                          | implemented now |

## Root types and change details

| item                                                                  | Base UI                                                                                                   | base-vui                                                                               | status          |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------- |
| Root.State                                                            | {}                                                                                                        | `SelectRootState` (`open`, `value`, slot props)                                        | done            |
| Root.Actions                                                          | { unmount, close }                                                                                        | `SelectRootActions`                                                                    | implemented now |
| ChangeEventReason                                                     | trigger-press, outside-press, escape-key, item-press, focus-out, list-navigation, imperative-action, none | `SelectOpenChangeReason` / `SelectRootChangeEventReason`                               | done            |
| reason window-resize                                                  | closes an aligned popup on resize                                                                         | Positioner listens to `resize` while aligned                                           | implemented now |
| reason cancel-open                                                    | press trigger, release outside                                                                            | Trigger `mouseup` check                                                                | implemented now |
| details.cancel / allowPropagation / isCanceled / isPropagationAllowed | cancelable details                                                                                        | `createChangeDetails`                                                                  | done            |
| details.trigger                                                       | trigger element                                                                                           | trigger element (also for Escape / outside press)                                      | implemented now |
| OpenChangeEventDetails.preventUnmountOnClose                          | keeps popup mounted until `unmount`                                                                       | `details.preventUnmountOnClose()` + `actions.unmount()`                                | implemented now |
| HighlightEventReason / HighlightEventDetails                          | keyboard, pointer, none + index                                                                           | `SelectHighlightEventReason` / `SelectHighlightEventDetails` (+ `SelectRoot*` aliases) | implemented now |

## Label

| item        | Base UI                                          | base-vui                                                              | status          |
| ----------- | ------------------------------------------------ | --------------------------------------------------------------------- | --------------- |
| part        | `<div>` labelling the trigger                    | `Select.Label` (`div`, click focuses trigger)                         | done            |
| Label.State | disabled, touched, dirty, valid, filled, focused | scoped slot = field state (`SelectLabelState`), field data attributes | implemented now |

## Trigger

| item                                                 | Base UI                                                                                         | base-vui                                                                                          | status          |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------- |
| nativeButton                                         | boolean = true                                                                                  | `nativeButton`                                                                                    | done            |
| disabled                                             | boolean                                                                                         | `disabled`                                                                                        | done            |
| data-popup-open                                      | attribute                                                                                       | `data-popup-open`                                                                                 | done            |
| data-pressed                                         | present while the popup is open (pressable trigger mapping)                                     | `data-pressed`                                                                                    | implemented now |
| data-disabled                                        | attribute                                                                                       | `data-disabled`                                                                                   | done            |
| data-readonly                                        | attribute                                                                                       | `data-readonly`                                                                                   | done            |
| data-required                                        | attribute                                                                                       | `data-required`                                                                                   | done            |
| data-valid                                           | attribute                                                                                       | `data-valid`                                                                                      | done            |
| data-invalid                                         | attribute                                                                                       | `data-invalid`                                                                                    | done            |
| data-dirty                                           | attribute                                                                                       | `data-dirty`                                                                                      | done            |
| data-touched                                         | attribute                                                                                       | `data-touched`                                                                                    | done            |
| data-filled                                          | attribute                                                                                       | `data-filled`                                                                                     | done            |
| data-focused                                         | attribute                                                                                       | `data-focused`                                                                                    | done            |
| data-placeholder                                     | attribute                                                                                       | `data-placeholder`                                                                                | done            |
| data-popup-side                                      | top \| bottom \| left \| right \| inline-end \| inline-start \| null                            | `data-popup-side`: the computed floating side, also while aligned with the trigger (never `none`) | implemented now |
| Trigger.State                                        | open, readOnly, popupSide, value, placeholder, disabled, touched, dirty, valid, filled, focused | scoped slot `SelectTriggerState` (now with `popupSide` + field state)                             | implemented now |
| role / aria-haspopup / aria-expanded / aria-controls | combobox, listbox                                                                               | same; `aria-haspopup="dialog"` + popup id when filterable                                         | done            |
| aria-labelledby / aria-readonly / aria-required      | attributes                                                                                      | same                                                                                              | done            |
| focus while aligned popup open                       | closes (reason `none`)                                                                          | same                                                                                              | implemented now |

## Value

| item                                  | Base UI                    | base-vui                                                                              | status |
| ------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------- | ------ |
| placeholder                           | ReactNode                  | `placeholder` (string); rich content via the default scoped slot (`placeholder` flag) | done   |
| children(value)                       | formatter function         | default scoped slot `{ value, label, placeholder }`                                   | done   |
| null item label overrides placeholder | label of `null` in `items` | same                                                                                  | done   |
| data-placeholder                      | attribute                  | `data-placeholder`                                                                    | done   |
| Value.State                           | value, placeholder         | `SelectValueState` (+ `label`)                                                        | done   |

## Input (filterable)

| item                                                   | Base UI                                              | base-vui                                                       | status          |
| ------------------------------------------------------ | ---------------------------------------------------- | -------------------------------------------------------------- | --------------- |
| part                                                   | `<input>` searchbox                                  | `Select.Input` (`as="input"`), throws outside `FilterProvider` | implemented now |
| role searchbox, type text, inputmode search            | attributes                                           | same                                                           | implemented now |
| autocomplete/spellcheck/autocorrect/autocapitalize off | attributes                                           | same                                                           | implemented now |
| aria-activedescendant                                  | highlighted item id                                  | same                                                           | implemented now |
| aria-controls                                          | list id                                              | same                                                           | implemented now |
| name="search", form=<none>                             | kept out of forms                                    | same                                                           | implemented now |
| IME composition                                        | filters after composition end                        | same                                                           | implemented now |
| data-highlighted                                       | focus ring shown, cleared by keyboard item highlight | same                                                           | implemented now |
| Input.State                                            | highlighted                                          | `SelectInputState`                                             | implemented now |

## Icon

| item            | Base UI   | base-vui                      | status |
| --------------- | --------- | ----------------------------- | ------ |
| part            | `<span>`  | `Select.Icon` (`aria-hidden`) | done   |
| data-popup-open | attribute | same                          | done   |
| Icon.State      | open      | slot `{ open }`               | done   |

## Clear (filterable)

| item                                                  | Base UI                                      | base-vui                       | status          |
| ----------------------------------------------------- | -------------------------------------------- | ------------------------------ | --------------- |
| part                                                  | `<button>` rendered while the input has text | `Select.Clear` (v-if on query) | implemented now |
| nativeButton                                          | boolean = true                               | `nativeButton`                 | implemented now |
| disabled                                              | boolean = false                              | `disabled`                     | implemented now |
| aria-hidden, tabindex -1, keeps input focus           | behavior                                     | same                           | implemented now |
| clears query with reason clear-press, refocuses input | behavior                                     | same                           | implemented now |
| data-disabled                                         | attribute                                    | same                           | implemented now |
| Clear.State                                           | disabled                                     | `SelectClearState`             | implemented now |

## List

| item                                   | Base UI              | base-vui          | status          |
| -------------------------------------- | -------------------- | ----------------- | --------------- |
| part                                   | `<div role=listbox>` | `Select.List`     | done            |
| aria-multiselectable / aria-labelledby | attributes           | same              | done            |
| List.State                             | {}                   | `SelectListState` | implemented now |

## Portal

| item              | Base UI                      | base-vui                                                                                                                     | status          |
| ----------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------- |
| container         | element \| ShadowRoot \| ref | `container`                                                                                                                  | done            |
| renders a `<div>` | portal element               | wrapper `<div>` inside the Teleport; `class` / `style` / attrs fall through, `as` / `asChild` replace or compose the element | implemented now |
| Portal.State      | {}                           | `SelectPortalState`                                                                                                          | implemented now |

## Backdrop

| item                                                              | Base UI                | base-vui                          | status          |
| ----------------------------------------------------------------- | ---------------------- | --------------------------------- | --------------- |
| part                                                              | `<div>`                | `Select.Backdrop`                 | done            |
| data-open / data-closed / data-starting-style / data-ending-style | attributes             | same                              | done            |
| Backdrop.State                                                    | open, transitionStatus | slot `{ open, transitionStatus }` | implemented now |

## Positioner

| item                                                                                  | Base UI                                  | base-vui                                                                                                                                                      | status          |
| ------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| alignItemWithTrigger                                                                  | boolean = true                           | same (ignored when filterable, off for touch)                                                                                                                 | done            |
| alignItemWithTrigger fallback: trigger within 20px of the top or bottom viewport edge | behavior                                 | same; falls back to anchored positioning                                                                                                                      | implemented now |
| alignItemWithTrigger fallback: `min-height` on the Positioner                         | behavior, default 100px                  | same; reads the Positioner's computed `min-height` (`0`/unset means 100px) and falls back when the aligned popup would be shorter than it or the list         | implemented now |
| alignItemWithTrigger fallback kept until the popup unmounts                           | behavior                                 | same; the popup stays in place during its exit transition                                                                                                     | implemented now |
| alignItemWithTrigger ignored in filterable select                                     | behavior                                 | same                                                                                                                                                          | implemented now |
| disableAnchorTracking                                                                 | boolean = false                          | same                                                                                                                                                          | done            |
| align                                                                                 | Align = center                           | same                                                                                                                                                          | done            |
| alignOffset                                                                           | number \| fn = 0                         | same                                                                                                                                                          | done            |
| side                                                                                  | Side = bottom                            | same                                                                                                                                                          | done            |
| sideOffset                                                                            | number \| fn = 0                         | same                                                                                                                                                          | done            |
| arrowPadding                                                                          | number = 5                               | same                                                                                                                                                          | done            |
| anchor                                                                                | element \| virtual \| ref \| fn          | same                                                                                                                                                          | done            |
| collisionAvoidance                                                                    | { side, align, fallbackAxisSide }        | same                                                                                                                                                          | done            |
| collisionBoundary                                                                     | Boundary = clipping-ancestors            | same                                                                                                                                                          | done            |
| collisionPadding                                                                      | Padding = 5                              | same; aligned-with-trigger mode also honors the per-side object form                                                                                          | implemented now |
| sticky                                                                                | boolean = false                          | same                                                                                                                                                          | done            |
| positionMethod                                                                        | absolute \| fixed                        | same                                                                                                                                                          | done            |
| data-open                                                                             | attribute                                | same                                                                                                                                                          | done            |
| data-closed                                                                           | attribute                                | same                                                                                                                                                          | done            |
| data-anchor-hidden                                                                    | attribute                                | same                                                                                                                                                          | done            |
| data-align                                                                            | attribute                                | same                                                                                                                                                          | done            |
| data-side                                                                             | attribute                                | same                                                                                                                                                          | done            |
| data-instant                                                                          | click \| dismiss                         | wired from `instant` state (Select never sets it, as in Base UI)                                                                                              | implemented now |
| --anchor-height                                                                       | CSS variable                             | same                                                                                                                                                          | done            |
| --anchor-width                                                                        | CSS variable                             | same                                                                                                                                                          | done            |
| --available-height                                                                    | CSS variable                             | same                                                                                                                                                          | done            |
| --available-width                                                                     | CSS variable                             | same                                                                                                                                                          | done            |
| --transform-origin                                                                    | CSS variable                             | same                                                                                                                                                          | done            |
| Positioner.State                                                                      | open, side, align, anchorHidden, instant | slot `SelectPositionerState` (+ `instant`); `side` is `none` while aligned, `align` and `anchorHidden` keep their computed values (so `data-align` stays set) | implemented now |

## Popup

| item                                                                                       | Base UI                                      | base-vui                                                         | status          |
| ------------------------------------------------------------------------------------------ | -------------------------------------------- | ---------------------------------------------------------------- | --------------- |
| finalFocus                                                                                 | boolean \| ref \| fn(closeType)              | `finalFocus` (`FocusTarget`)                                     | done            |
| data-open / data-closed / data-align / data-side / data-starting-style / data-ending-style | attributes                                   | same                                                             | done            |
| data-instant                                                                               | attribute                                    | same                                                             | implemented now |
| Popup.State                                                                                | side, align, open, transitionStatus, instant | slot `SelectPopupState` (`side: Side \| 'none'`, `align: Align`) | implemented now |
| role dialog + aria-labelledby when filterable                                              | ARIA                                         | same; focuses the input on mouse/keyboard open, not on touch/pen | implemented now |

## Arrow

| item                                                               | Base UI                       | base-vui       | status |
| ------------------------------------------------------------------ | ----------------------------- | -------------- | ------ |
| part                                                               | `<div>`                       | `Select.Arrow` | done   |
| data-open / data-closed / data-uncentered / data-align / data-side | attributes                    | same           | done   |
| Arrow.State                                                        | open, side, align, uncentered | same           | done   |

## Item

| item                                                   | Base UI                         | base-vui                                  | status          |
| ------------------------------------------------------ | ------------------------------- | ----------------------------------------- | --------------- |
| label                                                  | string                          | `label` (typeahead and filtering)         | done            |
| value                                                  | any = null                      | `value`                                   | done            |
| nativeButton                                           | boolean = false                 | `nativeButton` (`type="button"`)          | implemented now |
| disabled                                               | boolean = false                 | `disabled`                                | done            |
| data-selected / data-highlighted / data-disabled       | attributes                      | same                                      | done            |
| Item.State                                             | disabled, selected, highlighted | same                                      | done            |
| filtering hides non-matching items                     | not rendered                    | `hidden` attribute, skipped by navigation | implemented now |
| filterable: never focused, mousedown keeps input focus | behavior                        | same                                      | implemented now |

## Group / GroupLabel / Separator

| item                                     | Base UI                  | base-vui                           | status          |
| ---------------------------------------- | ------------------------ | ---------------------------------- | --------------- |
| Group                                    | `<div role=group>`       | `Select.Group`                     | done            |
| Group hidden when all items filtered out | `hidden`                 | same                               | implemented now |
| Group.State                              | {}                       | `SelectGroupState`                 | implemented now |
| GroupLabel                               | labels the group         | `Select.GroupLabel`                | done            |
| Separator orientation                    | Orientation = horizontal | `Select.Separator` (`orientation`) | done            |
| data-orientation                         | attribute                | same                               | done            |
| GroupLabel.State                         | {}                       | `SelectGroupLabelState`            | implemented now |
| Separator.State                          | orientation              | `SelectSeparatorState`             | implemented now |

## Empty (filterable)

| item        | Base UI                                                   | base-vui           | status          |
| ----------- | --------------------------------------------------------- | ------------------ | --------------- |
| part        | `<div role=status aria-live=polite>` when nothing matches | `Select.Empty`     | implemented now |
| Empty.State | {}                                                        | `SelectEmptyState` | implemented now |

## ItemText / ItemIndicator

| item                                                                  | Base UI                    | base-vui                              | status          |
| --------------------------------------------------------------------- | -------------------------- | ------------------------------------- | --------------- |
| ItemText                                                              | `<div>`                    | `Select.ItemText`                     | done            |
| ItemText.State                                                        | {}                         | `SelectItemTextState`                 | implemented now |
| ItemIndicator keepMounted                                             | boolean                    | `keepMounted`                         | done            |
| ItemIndicator data-selected / data-starting-style / data-ending-style | attributes                 | same                                  | done            |
| ItemIndicator.State                                                   | selected, transitionStatus | slot `{ selected, transitionStatus }` | implemented now |

## ScrollUpArrow / ScrollDownArrow

| item                                        | Base UI         | base-vui                                                                                                          | status          |
| ------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------- | --------------- |
| keepMounted                                 | boolean = false | `keepMounted`                                                                                                     | done            |
| data-direction / data-side / data-visible   | attributes      | same                                                                                                              | done            |
| data-starting-style / data-ending-style     | attributes      | same (transition on visibility)                                                                                   | implemented now |
| hidden for touch input                      | behavior        | same                                                                                                              | done            |
| ScrollUpArrow.State / ScrollDownArrow.State | {}              | `SelectScrollUpArrowState` / `SelectScrollDownArrowState` (slot `{ direction, visible, side, transitionStatus }`) | implemented now |

## FilterProvider

| item                                               | Base UI                                             | base-vui                                                     | status          |
| -------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------ | --------------- |
| defaultValue                                       | string                                              | `defaultValue`                                               | implemented now |
| value                                              | string                                              | `modelValue` (`v-model`)                                     | implemented now |
| onValueChange                                      | (value, details)                                    | `@value-change` + `update:modelValue`                        | implemented now |
| reasons                                            | input-change, input-clear, clear-press, popup-close | same (`SelectFilterProviderChangeEventReason`)               | implemented now |
| details.isItemPress                                | multiple select item press cleared the query        | same; cancel keeps the query                                 | implemented now |
| autoHighlight                                      | boolean \| always = false                           | same (wrapping arrow keys, `always` keeps pointer highlight) | implemented now |
| filter                                             | (text, query) => boolean \| null                    | same; `null` disables built-in filtering                     | implemented now |
| locale                                             | Intl.LocalesArgument                                | same                                                         | implemented now |
| query resets after close (popup-close, cancelable) | behavior                                            | same                                                         | implemented now |
| nested plain select does not inherit the provider  | behavior                                            | Root re-provides `null`                                      | implemented now |
| FilterProvider.State                               | {}                                                  | `SelectFilterProviderState`                                  | implemented now |

## useFilter

| item                                     | Base UI                                         | base-vui                         | status          |
| ---------------------------------------- | ----------------------------------------------- | -------------------------------- | --------------- |
| contains / startsWith / endsWith         | locale-aware, ignore case, accents, punctuation | `Select.useFilter(options)`      | implemented now |
| options.locale                           | Intl.LocalesArgument                            | same (also accepts a getter/ref) | implemented now |
| SelectFilter / SelectFilterOptions types | types                                           | exported                         | implemented now |

## Keyboard

| item                                                                                                         | Base UI  | base-vui                    | status          |
| ------------------------------------------------------------------------------------------------------------ | -------- | --------------------------- | --------------- |
| ArrowDown / ArrowUp / Enter / Space on trigger open                                                          | behavior | same                        | done            |
| ArrowUp open highlights the last item when nothing is selected                                               | behavior | same                        | implemented now |
| Arrow keys, Home/End, typeahead in list                                                                      | behavior | same                        | done            |
| Enter / Space select, Escape closes, Tab closes                                                              | behavior | same                        | done            |
| closed trigger typeahead selects without opening                                                             | behavior | same (also when filterable) | done            |
| filterable: arrows move virtual highlight, input keeps focus, arrows step back to input unless autoHighlight | behavior | same                        | implemented now |
| filterable: Enter selects highlighted, blocked without highlight                                             | behavior | same                        | implemented now |
| filterable: Space selects on empty input, types otherwise                                                    | behavior | same                        | implemented now |
| filterable: Home/End edit text unless input empty with highlight                                             | behavior | same                        | implemented now |
| filterable: Shift+Tab closes and focuses trigger                                                             | behavior | same                        | implemented now |
| filterable: arrows / typing on trigger while open go to the input                                            | behavior | same                        | implemented now |

## ARIA and layering

| item                                                                | Base UI  | base-vui                                     | status          |
| ------------------------------------------------------------------- | -------- | -------------------------------------------- | --------------- |
| combobox trigger + listbox options with aria-selected/aria-disabled | ARIA     | same                                         | done            |
| filterable: dialog popup holding searchbox and listbox              | ARIA     | same                                         | implemented now |
| Select in Dialog: outside press / Escape order                      | layering | same (tests for plain and filterable select) | done            |
