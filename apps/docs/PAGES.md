# Writing a docs page

How to add one component, guide or utility page to the docs site. `pages/components/select.vue` is the reference page: copy its shape. Paths below are relative to `apps/docs/`. Content is English; the library stays headless, all styling lives in the site.

Content reference: the Base UI page for the same component (`https://base-ui.com/react/components/<slug>`, utilities under `https://base-ui.com/react/utils/<slug>`) and the parity notes in `packages/vue-base/docs/parity/<slug>.md`, which say what the Vue port does differently. Follow Base UI's sections and examples, rewritten for Vue (`v-model`, slots, `as` / `asChild` instead of `render`, kebab-case events). Never document a feature the parity notes mark as missing or N/A.

## Files to create

For a component with slug `<slug>` (kebab-case, e.g. `number-field`) and name `<Name>` (PascalCase, e.g. `NumberField`):

| File                                      | What it holds                                                                                |
| ----------------------------------------- | -------------------------------------------------------------------------------------------- |
| `app/pages/components/<slug>.vue`         | The page. Creating it turns the sidebar and home grid entry into a link (no "Soon" badge).   |
| `app/components/demos/<slug>/<Name>*.vue` | One SFC per demo: `<Name>Hero.vue`, then one per example (`<Name>Controlled.vue`, ...).      |
| `app/snippets/<slug>.md`                  | Code shown outside demos: `import`, `anatomy`, `styling`, and any other short snippets.      |
| `api/descriptions/<slug>.ts`              | Prose for the API tables. The build fails without it.                                        |
| `app/assets/css/components/<slug>.css`    | The demo skins for this component. Loaded automatically (restart `nuxt dev` after creating). |
| `e2e/components/<slug>.spec.ts`           | Playwright checks for the page. Picked up automatically.                                     |

Guides use `app/pages/guides/<slug>.vue` and `e2e/guides/<slug>.spec.ts`; utilities use `app/pages/utilities/<slug>.vue` and `e2e/utilities/<slug>.spec.ts`. The nav slug is the label in kebab-case (`Direction Provider` -> `direction-provider`, `mergeProps` -> `merge-props`), see `app/utils/navigation.ts`; give the entry a `slug` when that does not fit (`TypeScript` -> `typescript`). Demo, snippet, CSS and description files for guides and utilities follow the same naming. Each entry in `navigation.ts` carries the page's `description` (components also a `group` for the `/components` overview); fill it in when you add the page.

## Page structure

1. `DocPage` with a `toc` and the `#links` slot. Its title and one-sentence description come from the page's entry in `app/utils/navigation.ts`, which also sets every head tag (see [SEO.md](SEO.md)); do not call `useHead` in a page. The `#links` slot holds the GitHub source (`${site.sourceBase}/<slug>`) and Base UI docs (`${site.baseUiDocs}/<slug>`; utility pages link `${site.baseUiUtils}/<slug>`, and sources outside `components/` use `${site.sourceRoot}/<path>`).
2. Hero: a `ComponentExample` without title, showing the component in its most typical form.
3. **Installation**: one sentence, `install.pnpm` from `~/snippets/install.md?highlight`, then your `import` snippet.
4. **Usage**: a short paragraph, the `anatomy` snippet (every part, nested as they must be), then how to style it: the data attributes and CSS variables that matter, with a small `styling` snippet.
5. **Examples**: an `h2` "Examples", then one `ComponentExample` per example with `id`, `title` and a `#caption` slot. Each caption says in one or two sentences what the example shows and which prop or pattern does it.
6. **API reference**: `<ApiReference namespace="<Name>" :parts="api" />` with `import api from 'virtual:component-api/<slug>'`. Single-part components (Button, Input, Separator, Toggle, ...) still pass their parts array. Members that are not props (Root actions, a handle, a manager) go in an `<ApiSection id title :rows>` after it, inside a `<div class="api">`.

The `toc` lists every `DocHeading` id in order: `installation`, `usage`, `examples` with each example at `depth: 3`, and `api-reference`. Ids must be unique on the page; the API tables take `api-<part>` (`api-root`, `api-item-text`), so example ids must not use that prefix.

On component pages `DocPage` appends a **Differences from Base UI** section (id `base-ui-differences`) and its `toc` entry by itself, built from the N/A rows of the parity notes; do not write one. Every doc page also gets a Markdown copy at build time (see [SEO.md](SEO.md)): keep content in the page's HTML, not only in a live demo, and keep code in `CodeBlock` / `ComponentExample` so it keeps its language.

Use `<code>` inside `.prose` text and `<code class="inline-code">` in example captions. Code blocks always go through `CodeBlock` / `ComponentExample`, which highlight at build time and scroll inside a ScrollArea.

## Demos

- One self-contained SFC per demo, `<script setup lang="ts">`, importing parts from `base-vui-core` and icons from `@phosphor-icons/vue`. The file is shown verbatim in the Template tab, so write it as code a reader would copy: no docs-only wrappers, no comments explaining the docs site, realistic labels and data.
- Style only with classes from the site stylesheets; never `<style>` blocks or inline styles. The CSS tab is extracted from the stylesheets: a rule is shown when every class in its selector appears in the demo's `class="..."` attributes (static attributes only, so avoid `:class` for styling hooks). `[data-variant|size|shape='x']` rules need the literal attribute in the template.
- Reuse the shared primitives from `ui.css` before writing your own: `.button` (neutral by default; `data-variant`: primary, ghost, outline, destructive; `data-size`: sm, lg; `data-shape="square"`; tinted while `data-popup-open`), `.input` (also on a `textarea`), `.input-group` with `.input-group-icon`, `.input-group-control` and `.input-group-action`, `.field`, `.field-label`, `.field-description`, `.field-error`, `.checkbox` / `.checkbox-indicator`, `.radio` / `.radio-indicator`, `.positioner`, `.popup`, `.popup-arrow`, `.popup-item` (with `.popup-item-icon`, `.popup-shortcut`, `data-variant="danger"`), `.popup-item-indicator`, `.popup-group-label`, `.popup-separator`, `.tooltip-popup` / `.tooltip-arrow` / `.tooltip-shortcut`, `.dialog-*` (nested dialogs dim themselves; `.dialog-scroll` with `.dialog-scroll-area`, `.dialog-scroll-viewport` and `.dialog-scroll-content` scrolls the body between a fixed header and footer), `.drawer-*`, `.tabs-list` / `.tab` / `.tabs-indicator`, `.switch`, `.scroll-area`, `.scrollbar`, `.scrollbar-thumb`, `.badge`, `.kbd`, plus `.demo-form` and `.demo-readout` from `docs.css`.
- Component-specific rules go in `components/<slug>.css`, every class prefixed with the slug (`.number-field-input`, `.tooltip-popup`), keyed on the data attributes and CSS variables the parts expose. Use the Kumo tokens from `tokens.css` (`--color-kumo-*`, `--text-color-kumo-*`, `--radius-*`, `--shadow-*`, `--duration`, `--ease-out`); both themes must work, so never hard-code colors.
- Popups: `Portal` > `Positioner class="positioner"` > `Popup class="popup <slug>-popup"`, with enter/exit transitions on `data-starting-style` / `data-ending-style` (`.popup` already has the default one).
- Show state when it is the point of the example: a `<p class="demo-readout">` with `<output data-testid="...">` for the value, so e2e can assert it.
- Every interactive element needs an accessible name (`aria-label` when there is no visible label).
- Demos are server-rendered and hydrated: no `window` / `document` at setup time, no random ids, no `Date.now()` in the template.

A good example set covers, in this order when they apply: the default (hero), controlled state with `v-model`, the main variations Base UI documents (orientation, multiple, disabled items, groups...), forms (`Field`, `Form`, validation), composition with other components (inside a `Dialog`, with a `Tooltip`), and any behavior people get wrong (async items, custom render via `as` / `asChild`). Prefer four to seven focused examples over many near-duplicates.

## Snippets

`app/snippets/<slug>.md` holds fenced blocks named after their purpose; each becomes `snippets.<name>`:

````md
```ts import
import { NumberField } from 'base-vui-core'
```

```vue anatomy
<template>...</template>
```
````

Import with `import snippets from '~/snippets/<slug>.md?highlight'` and render with `<CodeBlock :snippet="snippets.anatomy!" />`.

## API descriptions

`api/descriptions/<slug>.ts` default-exports the prose for the tables; types, defaults, data attributes and CSS variables are read from the library source.

```ts
import type { ComponentDocs } from '../shared'

export default {
  parts: { Root: 'Groups all parts ...', Trigger: 'The button that ...' },
  props: {
    Root: {
      value: 'The selected value.',
      orientation: { description: '...', default: "'horizontal'" },
    },
  },
  events: {
    Root: { valueChange: 'Emitted when the value changes, with the reason and the event.' },
  },
} satisfies ComponentDocs
```

Every part needs a description, and every prop and event needs one unless the library's JSDoc or `commonProps` / `commonEvents` in `api/shared.ts` already gives it. The build names the first missing entry and also fails on parts, props or events that do not exist. Override `type` or `default` only when the generated one is wrong or unreadable. Write descriptions as short sentences in Base UI's voice.

## E2E

`e2e/components/<slug>.spec.ts` imports `{ test, expect }` from `../fixtures`. `visit(path)` opens the prerendered page, waits for hydration and fails on any console error, Vue warning or page error; `press(locator)` taps on touch devices and clicks elsewhere. `example(page, id)` is the live preview of one example (the Template tab repeats the demo's text, so scope queries to it), `exampleSection(page, id)` the whole example with its tabs, and `dismissToast(toast)` hovers or taps a toast before pressing its close button, which is aria-hidden until the stack expands. The hydration of every page file is already checked by `e2e/hydration.spec.ts`; your spec covers what the demos do: the server HTML has the content and no portaled popups, each interactive demo responds after hydration, and keyboard flows that matter. Use roles and accessible names, not CSS classes, except for asserting styling hooks.

Run it against a fresh build on a free port of your own:

```sh
pnpm docs:build
cd apps/docs && DOCS_E2E_PORT=<port> pnpm exec playwright test e2e/components/<slug>.spec.ts --project chromium
```

## Guides and utilities

Guides use `DocPage` with `.prose` sections and `DocHeading`s, code through `CodeBlock`, and live demos through `ComponentExample` where seeing it helps. Utility pages (`CSP Provider`, `Direction Provider`, `mergeProps`, `useRender`) follow the component structure: hero example where there is something to see, Installation (import), Usage, Examples, and an API reference; providers use `virtual:component-api/<slug>`, functions document their parameters and return value with `<ApiSection kind="parameter" :rows :returns>`.

## Shared files: do not edit

Pages are written in parallel on separate branches. Do not edit these; if your page needs a change in one, describe it in your report instead:

- `app/assets/css/ui.css`, `docs.css`, `tokens.css`, `base.css`
- `app/components/doc/*`, `app/components/site/*`, `app/layouts/*`, `app/app.vue`
- `app/utils/navigation.ts` (except your page's own entry), `app/site.ts`, `app/composables/*`, `app/types/*`, `app/snippets/install.md`, `app/snippets.d.ts`
- `api/plugin.ts`, `api/shared.ts`, `highlight.ts`, `nuxt.config.ts`, `playwright.config.ts`
- `e2e/fixtures.ts`, `e2e/hydration.spec.ts`, `e2e/serve.mjs`
- Other pages' files, and anything in `packages/vue-base` (report library bugs with a reproduction)
