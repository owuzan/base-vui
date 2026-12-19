# Listbox parity with Base UI

Source: https://base-ui.com/react/components/listbox (API reference, preview component exported as `ListboxPreview`) and `packages/react/src/listbox` on `master`, checked 2026-12-18.

Status: `done` (matches Base UI), `done (mapped)` (React concept expressed the Vue way).
React-only concepts map to Vue: `className`/`style` functions to `class`/`style` plus data attributes and scoped slots, `render` to `as`/`asChild`, callbacks to emits, `ListboxPreview.*` names to `Listbox.*`.

Summary: 57 done, 8 done (mapped).

## Parts and exports

| item                                         | Base UI                                     | base-vui                                                                      | status        |
| -------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------- | ------------- |
| Namespace                                    | `ListboxPreview` (`@base-ui/react/listbox`) | `Listbox` (`import { Listbox } from 'base-vui'`)                              | done (mapped) |
| `Root`                                       | no element                                  | no element (renders its slot)                                                 | done          |
| `Label`                                      | `<div>`                                     | `<div>`                                                                       | done          |
| `List`                                       | `<div role=listbox>`                        | `<div role=listbox>`                                                          | done          |
| `Item`                                       | `<div role=option>`                         | `<div role=option>`                                                           | done          |
| `ItemIndicator`                              | `<span>`                                    | `<span>`                                                                      | done          |
| `Group`                                      | `<div role=group>`                          | `<div role=group>`                                                            | done          |
| `GroupLabel`                                 | `<div>`                                     | `<div>`                                                                       | done          |
| Props/State types of every part              | `ListboxPreview<Part>Props` / `State`       | `Listbox<Part>Props` / `Listbox<Part>State`                                   | done (mapped) |
| `Root.ChangeEventReason` / `Details`         | `'item-press' \| 'list-navigation'`         | `ListboxRootChangeEventReason` / `ListboxRootChangeEventDetails`              | done          |
| `Root.HighlightEventReason` / `Details`      | `'keyboard' \| 'none'`, `{ index }`         | `ListboxRootHighlightEventReason` / `ListboxRootHighlightEventDetails`        | done          |
| `ListboxPreviewListDataAttributes`           | `disabled`, `orientation`                   | `ListboxListDataAttributes`                                                   | done          |
| `ListboxPreviewItemDataAttributes`           | `selected`, `highlighted`, `disabled`       | `ListboxItemDataAttributes`                                                   | done          |
| `ListboxPreviewItemIndicatorDataAttributes`  | `selected`, `startingStyle`, `endingStyle`  | `ListboxItemIndicatorDataAttributes`                                          | done          |
| `className` / `style` / `render` (all parts) | props                                       | `class` / `style` attrs, data attributes, scoped slot state, `as` / `asChild` | done (mapped) |

## Root

| item                        | Base UI                                                                  | base-vui                                                                       | status        |
| --------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ------------- |
| `value`                     | controlled value (`Value \| Value[] \| null`)                            | `modelValue` / `v-model`                                                       | done (mapped) |
| `defaultValue`              | uncontrolled initial value                                               | same                                                                           | done          |
| `onValueChange`             | `(value, details)`, cancelable                                           | `valueChange` emit (+ `update:modelValue`); `details.cancel()` keeps the value | done (mapped) |
| Empty value                 | `null` (single) / `[]` (multiple); `null` item selected by `null`        | same                                                                           | done          |
| `multiple`                  | `false` (default), `true`, `'opt-in'`                                    | same                                                                           | done          |
| `multiple` changes          | uncontrolled value converts shape                                        | same                                                                           | done          |
| `activateOnFocus`           | default `false`; disabled focus target clears selection                  | same                                                                           | done          |
| `onItemHighlighted`         | `(value, { reason, event, index })`, `-1`/`undefined` when none          | `itemHighlighted` emit, same arguments                                         | done (mapped) |
| `disabled`                  | default `false`                                                          | same                                                                           | done          |
| `orientation`               | `'vertical'` (default) / `'horizontal'`                                  | same                                                                           | done          |
| Generic `Value`, `Multiple` | `ListboxRoot<Value, Multiple>`                                           | `<script setup generic="Value">`; `modelValue`/emits typed by `Value`          | done (mapped) |
| Same selection is a no-op   | no `onValueChange`                                                       | same                                                                           | done          |
| Field / Form                | none: no hidden input, no Field registration ("Prefer Select for forms") | same: renders no input and never registers with `Field.Root`/`Form` (tested)   | done          |

## Label, List, Group, GroupLabel

| item                 | Base UI                                                                                       | base-vui                                     | status |
| -------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------- | ------ |
| Label id             | generated `${rootId}-label`, `id` prop omitted                                                | same                                         | done   |
| Label press          | focuses the list (focus-visible), which forwards to the tab stop                              | same; double-click doesn't select label text | done   |
| List id              | `${rootId}-list`                                                                              | same                                         | done   |
| List ARIA            | `aria-labelledby`, `aria-multiselectable`, `aria-disabled`, `aria-orientation`, `tabindex=-1` | same                                         | done   |
| List data attributes | `data-orientation`, `data-disabled`                                                           | same                                         | done   |
| List state           | `{ disabled, orientation }`                                                                   | scoped slot `{ disabled, orientation }`      | done   |
| `aria-label` on List | names the listbox without Label                                                               | same                                         | done   |
| Group                | `role=group`, `aria-labelledby` the GroupLabel                                                | same                                         | done   |
| GroupLabel           | id (own or generated), `aria-hidden`                                                          | same; throws outside `Listbox.Group`         | done   |

## Item and ItemIndicator

| item                          | Base UI                                                                    | base-vui                                                     | status        |
| ----------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------- |
| `value` (required)            | identifies the item                                                        | same                                                         | done          |
| `label`                       | typeahead text, defaults to text content without `aria-hidden` content     | same                                                         | done          |
| `disabled`                    | default `false`; stays focusable, can't be selected                        | same                                                         | done          |
| `nativeButton`                | default `false`                                                            | same (`type="button"` when `true`)                           | done          |
| ARIA                          | `role=option`, `aria-selected`, `aria-disabled`                            | same                                                         | done          |
| Roving tab stop               | selected item, else first enabled item; none while root disabled           | same                                                         | done          |
| Data attributes               | `data-selected`, `data-highlighted`, `data-disabled`                       | same                                                         | done          |
| State                         | `{ disabled, selected, highlighted }`                                      | scoped slot                                                  | done          |
| Focused item removed          | focus held by the list, then moves to the item at/before its position      | same                                                         | done          |
| Duplicate values              | dev-only `console.error`                                                   | no console output (library rule); duplicates select together | done (mapped) |
| ItemIndicator rendering       | only while selected unless `keepMounted` (default `false`)                 | same; hidden while kept mounted and unselected               | done          |
| ItemIndicator ARIA/attributes | `aria-hidden`, `data-selected`, `data-starting-style`, `data-ending-style` | same                                                         | done          |
| ItemIndicator state           | `{ selected, transitionStatus }`                                           | scoped slot                                                  | done          |

## Keyboard and pointer (APG listbox)

| item                                               | Base UI                                                                   | base-vui                     | status |
| -------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------- | ------ |
| Arrows / Home / End                                | move focus, clamp (no wrap), disabled items reachable                     | same                         | done   |
| Horizontal + RTL                                   | Left/Right, mirrored in RTL                                               | same                         | done   |
| Enter / Space                                      | act like a click (Space on release, held key presses once)                | same                         | done   |
| Typeahead                                          | builds a search, cycles on repeated letter, Space continues a search      | same (shared `useTypeahead`) | done   |
| `multiple`: click / Space                          | toggles                                                                   | same                         | done   |
| Shift+click / Shift+Arrow                          | selects or resizes a range from the anchor; disabled items unchanged      | same                         | done   |
| Ctrl+Shift+Home / End                              | selects to the first / last item                                          | same                         | done   |
| Ctrl/Cmd+A                                         | selects all enabled items (also on non-Latin layouts by `KeyA`)           | same                         | done   |
| `'opt-in'`: click replaces, Ctrl/Cmd+click toggles | yes                                                                       | same                         | done   |
| Ctrl+Arrow (Option+Arrow on macOS)                 | moves without selecting with `'opt-in'` or `activateOnFocus`              | same                         | done   |
| Option+Space on macOS                              | toggles with multiple selection                                           | same                         | done   |
| Modifier press                                     | doesn't select text, focuses the item                                     | same                         | done   |
| Press on a list gap                                | focuses the tab stop without scrolling                                    | same                         | done   |
| Focus leaving                                      | unhighlights, tab stop returns to the selected item (kept on window blur) | same                         | done   |
| Inside a Dialog                                    | works in focus-trapped modal; Escape closes the dialog                    | same (tested)                | done   |
