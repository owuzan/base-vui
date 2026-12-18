# vue-base: Conventions

Headless Vue 3 port of [Base UI](https://base-ui.com). Same component set, same parts, same data attributes and CSS variables as Base UI React, expressed idiomatically in Vue. No styles ship with the library.

## Stack

- Vue 3.5+, TypeScript (strict), Vite library build, pnpm.
- Positioning: `@floating-ui/vue` / `@floating-ui/dom`.
- Tests: Vitest browser mode with Playwright Chromium (`vitest-browser-vue`). Every test runs in a real browser.
- Playground: Vite app in `playground/`, dev server on port **6180** (`strictPort`). Vitest browser server uses port **63415**. Never use 5173.

## Layout

```
src/
  index.ts                  public entry: component namespaces, single-part components, types,
                            data attribute / CSS variable enums and public helpers
  utils/                    framework-agnostic helpers and composables (shared)
  internal/                 shared primitives: Primitive, context, layers, focus, portal, floating
                            (Positioner/Arrow/Backdrop helpers), transitions
  components/<name>/        one folder per Base UI component (kebab-case, e.g. alert-dialog)
    <Name>Root.vue          one SFC per part, PascalCase <Component><Part>.vue
    <Name>Trigger.vue
    context.ts              createContext() + typed provide/use helpers
    index.ts                exports parts: `export { default as Root } from './DialogRoot.vue'` etc.
    <name>.test.ts          browser tests for the component
tests/setup.ts              global setup: parks the pointer before every test
tests/integration/          cross-component scenarios (nesting, layering, toast + dialog...)
  setup.ts                  shared harness (not a test file): renderScenario() registers every
                            public part from 'vue-base' as <NamespacePart>, e.g. <DialogPopup>
playground/                 manual demo app
e2e/                        Playwright end-to-end specs, one <slug>.spec.ts per playground demo
  fixtures.ts               shared test fixture: fails on console errors, demo(), press(), touch helpers
```

`src/index.ts` exports each multi-part component as a namespace (`export * as Dialog from './components/dialog'`) so usage mirrors Base UI. Single-part components (`Button`, `CheckboxGroup`, `CSPProvider`, `DirectionProvider`, `Form`, `Input`, `Menubar`, `RadioGroup`, `Separator`, `Toggle`, `ToggleGroup`) are exported by name. Prop, state and event detail types, the `<Component><Part>DataAttributes` / `CssVariables` enums and public helpers (`mergeProps`, `useFilter`, `useToastManager`, ...) are also exported flat, each exactly once.

```vue
<Dialog.Root v-model:open="open">
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Backdrop />
    <Dialog.Popup>...</Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>
```

## Component API rules

- Every part renders through `Primitive` and accepts `as` (tag or component) and `asChild` (merge props/attrs onto the single slot child). Defaults match Base UI's default elements.
- Base UI `render` prop ⇒ `as` / `asChild`. Base UI `className` function ⇒ not needed; style via data attributes.
- Controlled + uncontrolled state via `useControllableState`: `open` / `defaultOpen` / `update:open` (`v-model:open`), and `modelValue` / `defaultValue` / `update:modelValue` for the primary value (`v-model`). A prop left `undefined` means uncontrolled.
- Change events mirror Base UI callbacks as emits: `onOpenChange(open, details)` ⇒ `emit('openChange', open, details)` in addition to `update:open`. `details` has `{ reason, event }` with Base UI reason strings (`trigger-press`, `outside-press`, `escape-key`, `close-press`, `item-press`, `focus-out`, `trigger-hover`, ...).
- `onOpenChangeComplete` ⇒ `emit('openChangeComplete', open)` after transitions finish.
- Scoped slots expose the part state (e.g. `#default="{ open }"`).
- Data attributes and CSS variables use exactly Base UI's names (`data-open`, `data-closed`, `data-disabled`, `data-highlighted`, `data-selected`, `data-side`, `data-align`, `data-starting-style`, `data-ending-style`, `data-popup-open`, `data-pressed`, `data-checked`, `data-unchecked`, `data-nested`, `data-nested-dialog-open`, `--anchor-width`, `--available-height`, `--transform-origin`, ...). Boolean data attributes render as empty string when true and are omitted when false.
- ARIA/keyboard behavior follows Base UI and WAI-ARIA APG.
- `keepMounted` on Portal/Popup parts keeps closed popups in the DOM (hidden).
- Disabled, readOnly, required, name, form integration follow Base UI (hidden inputs where Base UI uses them).

## Layering rules (must hold everywhere)

- All floating layers (dialog, drawer, popover, menu, select, combobox, tooltip, preview card, navigation menu, toast) register in a single layer tree via provide/inject (works across `<Teleport>`).
- Outside press dismisses a layer only if the target is outside the layer and all of its descendant layers. Clicking inside a child layer (e.g. a Select popup portaled from inside a Dialog) never dismisses the parent.
- Escape dismisses only the topmost open layer.
- Modal focus trap yields to descendant layers; nested modals stack correctly; closing a child restores focus inside the parent.
- Scroll lock and `aria-hidden`/inert on outside content are reference counted and nested-safe.
- Toast viewport is exempt: toasts render and stay interactive while a modal dialog is open, and interacting with a toast never dismisses other layers.

## Code style

- `<script setup lang="ts">` SFCs, `defineProps` with exported prop interfaces, `defineEmits` typed, `defineSlots` where useful.
- Composables named `useXxx` in `src/internal` or `src/utils`. No logic duplicated between components: share it.
- No unnecessary comments. A comment is allowed only to explain non-obvious intent, max 2-3 sentences.
- No `any` unless unavoidable. No console output in library code.
- Prettier (single quotes, no semicolons, 100 cols) and ESLint (`eslint-plugin-vue`) must pass.

## Testing rules

- Each component has `<name>.test.ts` covering: rendering & ARIA, controlled/uncontrolled state, keyboard, pointer, disabled, data attributes, transitions where relevant.
- Use `vitest-browser-vue` `render` and `page`/`userEvent` from `vitest/browser` for real interactions.
- `tests/setup.ts` moves the pointer to a neutral spot before each test; do not rely on where a previous test left it.
- Cross-component scenarios live in `tests/integration/`, import only from `../../src`, render through `renderScenario()` from `tests/integration/setup.ts`, and must include: Select in Dialog, Dialog in Dialog (with Select inside the inner one), Toast while modal Dialog open, Menu/Popover/Combobox inside Dialog, Escape/outside-click ordering across nested layers.
- `pnpm test:e2e` runs the Playwright suite in `e2e/` against the playground (it starts `pnpm dev` on port 6180 itself, so stop any running dev server first) in three projects: `chromium`, `firefox` and `webkit-iphone` (touch, mobile viewport). Run one project with `pnpm test:e2e --project chromium`. Install browsers once with `pnpm exec playwright install chromium firefox webkit`.
- Every playground demo has an `e2e/<slug>.spec.ts` (slug = the demo's `#hash`; `e2e/smoke.spec.ts` enforces it) that drives realistic user flows on that page. Import `test`/`expect` from `e2e/fixtures.ts`: any `console.error`, Vue warning or uncaught page error fails the test. Use `press()` (tap on mobile, click elsewhere) and `touchDrag()` for swipes; skip hover-only flows on `webkit-iphone` and touch-only flows elsewhere. Add stable `data-testid`s or state readouts to demos when a feature is otherwise not observable.
- A library bug found by an e2e spec gets fixed in `src/` together with a regression test in the component's `<name>.test.ts`.
- `pnpm test` (all tests), `pnpm test:e2e`, `pnpm typecheck`, `pnpm lint` must be green before any task is considered done.
