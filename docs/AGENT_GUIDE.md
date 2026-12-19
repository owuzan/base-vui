# Agent guide: building a component

Read `CONVENTIONS.md` first. This guide says which shared pieces to use and how to ship a component folder. All paths below are relative to `packages/vue-base/` (run the commands there). `src/components/button` is the reference implementation: copy its shape.

## Commands

```sh
VITEST_PORT=<port> pnpm vitest run src/components/<name>   # only your tests; parallel runs need distinct ports
pnpm test                               # everything (browser unit tests, SSR in Node, hydration)
pnpm test:ssr                           # only tests/ssr: renderToString in Node + hydration in Chromium
pnpm test:e2e                           # Playwright e2e over every playground demo (chromium, firefox, webkit-iphone)
pnpm typecheck && pnpm lint             # must be green before you are done
pnpm dev                                # playground on http://localhost:6180
```

Do not edit `src/index.ts`, `playground/App.vue` or anything in `src/internal` / `src/utils` without being asked. If a shared helper is missing something, report it instead of copying logic into your component.

## Folder layout

```
src/components/<name>/
  <Name>Root.vue, <Name>Trigger.vue, ...   one SFC per Base UI part
  context.ts                               createContext() + provide/use helpers
  index.ts                                 export { default as Root } from './<Name>Root.vue' ...
  <name>.test.ts
playground/demos/<Name>Demo.vue            picked up automatically
e2e/<slug>.spec.ts                         Playwright flows for the demo page (#<slug>)
```

Every multi-part component has a `context.ts`. Single-part components (Button, Input, Separator, Toggle, DirectionProvider) have none. Components that reuse another component's parts (AlertDialog uses Dialog, Autocomplete uses Combobox) re-export them with `withNamespace(part, 'AlertDialog')` so context errors name the namespace the user imported, and their `context.ts` re-exports the shared context under their own names.

Single-part components (like Button) export the component by name (`export { default as Button }`); multi-part ones export parts (`Root`, `Trigger`, ...) and the orchestrator adds `export * as <Name>` to `src/index.ts`, plus one flat `export { ... }` / `export type { ... }` pair per component for its types, data attribute / CSS variable enums and public helpers.

## Writing a part

```vue
<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'

export interface ThingProps extends PrimitiveProps {
  disabled?: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ThingProps>(), { as: 'div' })
const attrs = useAttrs()
const rootProps = computed(() => mergeProps(dataAttrs({ disabled: props.disabled }), attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
```

- Use `inheritAttrs: false` and merge `attrs` last with `mergeProps` so user class/style/listeners combine with yours. Handlers run in argument order, so put your own handlers (for example `useButton`) first. The public `mergeProps` exported from `src/index.ts` is `mergeBaseUIProps` (Base UI semantics: handlers right to left, `preventBaseUIHandler`); do not use it inside components.
- Vue casts a missing `boolean` prop to `false`. For controlled props (`open`, `checked`, ...) set `withDefaults(..., { open: undefined })`, otherwise the component can never be uncontrolled.
- To get the part's DOM element (needed for layers, focus, positioning), use `const { forwardRef, element } = useForwardElement()` and `<Primitive :ref="forwardRef">`. It also works with `as` components and `asChild`. Pass a ref to mirror the element into it, e.g. `useForwardElement(ctx.popupEl)` registers the popup on the Root context.
- Boolean data attributes: use `dataAttrs({...})` or `dataAttr(bool)`. Never bind `false`, because Vue renders it as `"false"`. For `data-open` / `data-closed` use `dataAttrs({ ...openState(open), side })`.

## Which internal to use

All imports come from `src/internal` (`../../internal/<area>`) or `src/utils`.

| Need                                                           | Use                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `as` / `asChild` rendering                                     | `Primitive`, `PrimitiveProps` (`internal/primitive`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Element of a part                                              | `useForwardElement()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `v-model:open`, `v-model`                                      | `useControllableState({ prop: () => props.open, defaultProp: props.defaultOpen, onChange: v => emit('update:open', v) })`. It returns a writable computed. Emit `openChange(open, { reason, event })` yourself before writing.                                                                                                                                                                                                                                                                                                                  |
| ids for ARIA                                                   | `useId(() => props.id, 'menu')`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Context between parts                                          | `const RootContext = createContext<ThingRootContext>('Thing')` (`internal/context`), then `export const provideThingRootContext = RootContext.provide`, `useThingRootContext = RootContext.use` (pass the part name: `useThingRootContext('Popup')`) and `useOptional...` = `RootContext.useOptional`. Nested providers pass their part: `createContext<ItemContext>('Thing', 'Item')`. Errors read `[base-vui] <Thing.Popup> must be used within <Thing.Root>.`; for custom checks throw `missingContextError('Thing', part, parent)`.         |
| Change event details                                           | `createChangeDetails(reason, event, extra?)` from `src/utils` (cancelable Base UI details with `trigger`, `cancel()`, `allowPropagation()`). Do not hand-roll details objects.                                                                                                                                                                                                                                                                                                                                                                  |
| Title / Description / Label ids                                | `useLabelId(ctx.titleId, id)` from `src/utils`: writes the id into the Root while mounted and clears it on unmount.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Several triggers per Root                                      | Root: `const { triggers, activeTrigger, anchorTrigger, registerTrigger } = useTriggerRegistry()`. Trigger: `useRegisteredTrigger(element, ctx.registerTrigger)` (`internal/floating`).                                                                                                                                                                                                                                                                                                                                                          |
| Detached triggers (`handle`, `payload`, `triggerId`)           | Root: `const store = props.handle?.store ?? createPopupStore()`, put `store` in the context, then `usePopupHandleRoot({ store, context, actions, activeTrigger })` (returns the active `payload`) and `useActiveTriggerId(...)`. Trigger: `useHandleTrigger(ctx.store, element, () => props.id, () => props.payload)`; export it as `withHandleContext(Trigger, RootContextKey)` and `createPopupHandle as createHandle` (`internal/floating`).                                                                                                 |
| Pressable parts (triggers, items, close buttons)               | `useButton({ disabled, focusableWhenDisabled, native })`. Spread it first in `mergeProps`.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Any floating layer (dialog, popover, menu, select, tooltip...) | `useLayer({ open, elements: () => [popupEl], triggers: () => [triggerEl], modal, kind, onDismiss: (reason, event) => setOpen(false, { reason, event }) })`. Call it in the **Root** so child layers in the popup inject it. You get `isTopmost`, `openChildren` (filter by `kind` for `data-nested-dialog-open`), `hasOpenChildLayers`, `subtreeElements` and `contains`. Escape and outside press are handled globally: never add your own document listeners for them.                                                                        |
| Focus in popups                                                | `useFocusScope({ active: open, container: popupEl, trapped: modal, layer, initialFocus: () => props.initialFocus, finalFocus: () => props.finalFocus })`. Give the popup `tabindex="-1"`.                                                                                                                                                                                                                                                                                                                                                       |
| Modal side effects                                             | `useScrollLock(() => open && modal)` and `useHideOthers(() => open && modal, () => layer.subtreeElements.value)`                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Portal part                                                    | `export type ThingPortalProps = PopupPortalProps`, `const rendered = usePopupPortal(props, () => ctx.mounted.value)` and `<Portal v-if="rendered" :container="container"><slot /></Portal>` (`internal/portal`). It shares `keepMounted` with the popup (`usePortalKeepMounted`).                                                                                                                                                                                                                                                               |
| Positioner part                                                | `export type ThingPositionerProps = FloatingPositionerProps` and `const { forwardRef, positioner, context, rootProps } = useFloatingPositioner({ props, attrs, open, mounted, anchor, positionerEl: ctx.positionerEl })` (`internal/floating`), then `provideThingPositionerContext(context)` (typed `FloatingPositionerContext`). Options add data attributes (`state`), default `side`/`align`, an `arrowEl` owned by the Root, or replace the styles. It wraps `usePositioner`, which you only use directly for unusual positioners (Toast). |
| Arrow part                                                     | `const { forwardRef, rootProps } = useFloatingArrow({ positioner, arrowEl: positioner.arrowEl, attrs, open })` (`internal/floating`).                                                                                                                                                                                                                                                                                                                                                                                                           |
| Backdrop part                                                  | `const { rendered, rootProps } = useFloatingBackdrop({ attrs, open, mounted, transitionAttrs })` and render with `v-if="rendered"` (`internal/floating`).                                                                                                                                                                                                                                                                                                                                                                                       |
| Enter/exit animations                                          | `const { mounted, transitionAttrs } = useTransitionStatus(open, popupEl, { onComplete: v => emit('openChangeComplete', v) })`. Render with `v-if="mounted"` (or `hidden` when keepMounted) and spread `transitionAttrs`. For always-mounted parts, use `useOpenChangeComplete`.                                                                                                                                                                                                                                                                 |
| Lists with arrow keys                                          | `createCollection<Data>('menu')` once per component kind (in `context.ts`). Root calls `provideCollection()`, items call `useCollectionItem(el, () => data)` to get `index`. Then `useRovingFocus({ items: () => collection.elements.value, highlightedIndex, orientation, loop, typeahead })`: attach `onKeydown` to the container, use `getTabIndex(i)` on items, and call `highlight(i, { focus: false })` on item focus or hover. Set `focusItems: false` for `aria-activedescendant` widgets (Combobox).                                   |
| RTL                                                            | `useDirection()` (set by `DirectionProvider`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Server / hydration safety                                      | `isClient` and `useClientOnlyReady()` (`src/utils/ssr.ts`). See "SSR checklist" below.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Timers / listeners                                             | `useTimeout`, `useAnimationFrame`, `useEventListener` (all cleaned up automatically, no-ops on the server)                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Toast viewport                                                 | Put the `data-base-ui-toast-viewport` attribute on it (or call `useLayerExemption(el)`). Presses inside it never dismiss layers, and it is never hidden or made inert.                                                                                                                                                                                                                                                                                                                                                                          |

`tests/fixtures/TestPopup.vue` is a small popup built only from these internals. Read it to see how they fit together.

## Tests

Tests run in real Chromium. Inline `template` strings work in tests because the runtime compiler is aliased there.

```ts
import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import * as Popover from '.'

describe('Popover', () => {
  it('opens on trigger press and closes on Escape', async () => {
    const onOpenChange = vi.fn()
    await render({
      components: {
        PopoverRoot: Popover.Root,
        PopoverTrigger: Popover.Trigger,
        PopoverPopup: Popover.Popup,
      },
      setup: () => ({ onOpenChange }),
      template: `
        <PopoverRoot @open-change="onOpenChange">
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverPopup>Content</PopoverPopup>
        </PopoverRoot>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Open' }))
    await expect.element(page.getByText('Content')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByText('Content')).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'escape-key' }),
    )
  })
})
```

- Prefer `await expect.element(locator)...` and `await expect.poll(...)`. They retry, so you do not need manual waits for re-renders, focus moves or transitions.
- Content hidden by a modal (`aria-hidden`) is not found by `getByRole`; use `getByTestId` / `getByText` there.
- Playwright refuses to click elements that are `disabled` or `aria-disabled`; pass `{ force: true }` when you test that a click is blocked.
- Cover what `CONVENTIONS.md` lists: ARIA, controlled + uncontrolled, keyboard, pointer, disabled, data attributes and transitions. For layers, also test nesting (outside press inside a child, Escape order).
- DOM is cleaned up before each test, and teleported content is unmounted with it.

## SSR checklist

Every part is server-rendered and hydrated by `tests/ssr` through the playground demos, so your demo is your SSR test.

- No DOM globals in setup, module scope, `computed`s or immediate watchers. Pass getters to `useEventListener` (`() => window`), not `window`.
- Rendered markup must not depend on DOM measurements, element refs or collection indexes before mount. If it must, gate it with `useClientOnlyReady()` so the server and the first client render agree.
- Use `useId()` for ids; never render the same id twice (the SSR test checks it).
- Never start timers on the server; `useTimeout` is fine because it only starts from handlers and watchers that do not run there.
- `pnpm test:ssr` must pass. If the demo needs a state it does not show (for example `defaultOpen`), add it to `tests/ssr/fixtures/OpenStates.vue`.

## Playground demo

Create `playground/demos/<Name>Demo.vue` (for example `AlertDialogDemo.vue`). It is discovered automatically through `import.meta.glob` and shows up in the nav as `#alert-dialog`. Import from `'base-vui-core'` (aliased to `src/index.ts`). Until the orchestrator adds your export there, import from `'../../src/components/<name>'`. Keep the styles scoped to the demo and style through data attributes.

## Integrating with Field

Every form control (Select, Combobox, Checkbox, CheckboxGroup, Radio/RadioGroup, Switch, NumberField, Slider, ...) must work inside `Field.Root`, `Field.Item`, `Fieldset.Root` and `Form` exactly like `Field.Control` does. Do not inject the contexts yourself: use the composables exported from `src/components/field`.

```ts
import { useFieldControl, useFieldLabelable, createChangeEventDetails } from '../field'
```

### `useFieldControl(options)`: the control that owns the field value

Call it once in the part that owns the value (Root of Checkbox/Switch/Slider/NumberField, Select/Combobox Root, CheckboxGroup, RadioGroup).

| Option              | Meaning                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`             | **Required.** Reactive getter of the current value (`() => checked.value`). Used for `dirty`, `filled`, `validate(value, formValues)` and `Form` `formSubmit` values.                 |
| `id`                | Your `id` prop getter. A generated id is used otherwise.                                                                                                                              |
| `name`, `disabled`  | Your own props. `Field.Root` `name` wins; disabled is OR-ed with `Field.Root`, `Field.Item` and `Fieldset.Root`.                                                                      |
| `validationElement` | Element ref whose native constraint validation is used (`required`, `min`, ...). For custom controls pass your visually hidden `<input>` (not `type="hidden"`: those never validate). |
| `focusElement`      | Element focused when the field is the first invalid one on submit (trigger, thumb, visible input). Defaults to `validationElement`.                                                   |

It returns (all reactive):

- `id`, `labelId`, `describedBy`, `name`, `disabled`, `invalid`, `state` (`FieldState`), `field` (the `Field.Root` context or `null`).
- `controlProps`: `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid`. Spread on the focusable element that represents the control (Select trigger, checkbox root, slider thumb input...).
- `stateAttrs`: `data-disabled`, `data-valid`, `data-invalid`, `data-dirty`, `data-touched`, `data-filled`, `data-focused`. Spread on your parts next to your own data attributes.
- Handlers you must call: `onFocus()` / `onBlur()` from the focusable element (sets `data-focused`, `data-touched`, runs `onBlur` validation) and `onValueChange()` **after** a user-initiated value change (clears the `Form` error for this name and validates per `validationMode`, after `nextTick` so hidden inputs are already updated). Do not call it for programmatic/controlled prop changes.
- `validate()` to validate immediately.

```ts
const hiddenInput = shallowRef<HTMLInputElement | null>(null)
const field = useFieldControl({
  id: () => props.id,
  name: () => props.name,
  disabled: () => props.disabled,
  value: () => checked.value,
  validationElement: hiddenInput,
  focusElement: rootEl,
})

function toggle(event: Event) {
  const details = createChangeEventDetails(event) // { reason: 'none', event, cancel(), ... }
  emit('checkedChange', !checked.value, details)
  if (details.isCanceled) return
  checked.value = !checked.value
  field.onValueChange()
}

const rootProps = computed(() =>
  mergeProps(
    { ...field.controlProps.value, onFocus: field.onFocus, onBlur: field.onBlur },
    field.stateAttrs.value,
    dataAttrs({ checked: checked.value }),
    attrs,
  ),
)
// hidden input: name: field.name.value, required, disabled: field.disabled.value
```

`filled` is false for `null`, `undefined`, `''`, `false` and `[]`; `dirty` compares with the value at registration (arrays element-wise). Works standalone: outside `Field.Root` the state is the default (only `data-disabled`) and the handlers are no-ops.

### `useFieldLabelable({ id })`: items inside a group

Individual items whose value belongs to a group (a Checkbox inside `CheckboxGroup`, a Radio inside `RadioGroup`) must **not** call `useFieldControl` (only the group registers the value). Call `useFieldLabelable` instead: it claims the nearest label slot (the `Field.Item` one when wrapped in `Field.Item`, otherwise the `Field.Root` one) and returns `id`, `labelId`, `describedBy` and `ariaProps`. Read `useFieldItemContext()?.disabled` to honour `Field.Item disabled`. The group itself calls `useFieldControl` and spreads `controlProps` (it gets the `Field.Label` of the root as `aria-labelledby`).

### Labels

`Field.Label` renders `<label for={controlId}>`. If the element carrying `controlProps.id` is not natively labelable (a `<span role="checkbox">`, a `div`), clicking the label focuses it; trigger your own toggle on click if needed. For button-like triggers (Select, Combobox) document `<Field.Label :native-label="false" as="div">` so clicks do not forward to the button.

### Other exports

`useFieldContext()` (root context: `validityData`, `invalid`, `state`, `validationMode`, `validate`, ...), `useFieldItemContext()`, `fieldStateAttrs(state)`, `isFieldValueFilled`, `isFieldValueEqual`, `createChangeEventDetails(event)` and the `FieldState` / `FieldControlChangeEventDetails` types. `useFieldsetContext()` (from `../fieldset`) and `useFormContext()` (from `../form`) exist but `useFieldControl` already accounts for them.

### Testing checklist for your control

Inside `<Form>` + `<Field.Root name="x">` with `<Field.Label>`, `<Field.Description>`, `<Field.Error>`: accessible name from the label, description in `aria-describedby`, submit blocked and focus moved to your `focusElement` when `required`/`validate` fails, error cleared after a change, `formSubmit` values contain `x`, `Field.Root disabled` and `Fieldset.Root disabled` disable it, and `data-dirty`/`data-filled`/`data-touched`/`data-focused` appear on your parts.
