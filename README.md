# base-vui

Unstyled, accessible Vue 3 components: an unofficial Vue port of [Base UI](https://base-ui.com) with the same parts, data attributes and CSS variables. Server rendering and hydration work in Nuxt and Vite SSR.

- Documentation: [base-vui.dev](https://base-vui.dev)
- npm: [base-vui-core](https://www.npmjs.com/package/base-vui-core)
- Changelog: [CHANGELOG.md](CHANGELOG.md)

```sh
npm install base-vui-core
```

```vue
<script setup lang="ts">
import { Popover } from 'base-vui-core'
</script>

<template>
  <Popover.Root>
    <Popover.Trigger>Open</Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner :side-offset="8">
        <Popover.Popup>Hello</Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
```

## Repository

| Path                | Contents                                                   |
| ------------------- | ---------------------------------------------------------- |
| `packages/vue-base` | the library, published to npm as `base-vui-core`           |
| `apps/docs`         | the documentation site (Nuxt 4, prerendered, base-vui.dev) |
| `docs/DEPLOY.md`    | Cloudflare Pages, npm and release setup (Turkish)          |
| `CONVENTIONS.md`    | architecture, component API rules and testing conventions  |

## Development

Requires Node 22+ and pnpm (the version is pinned in `packageManager`).

```sh
pnpm install
pnpm dev          # library playground
pnpm docs:dev     # documentation site
pnpm lint && pnpm format:check
pnpm typecheck
pnpm test         # Vitest browser mode (Chromium) and SSR tests
pnpm test:e2e     # Playwright end-to-end tests
pnpm docs:build   # prerendered site in apps/docs/.output/public
```

Run `pnpm --filter ./packages/vue-base exec playwright install chromium` once before the browser tests. Pull requests run the same checks in CI.

## Releasing

Bump `version` in `packages/vue-base/package.json`, add a section to `CHANGELOG.md`, merge to `main`, then push a `vX.Y.Z` tag. The release workflow tests, publishes to npm with provenance and creates the GitHub Release. Details in [docs/DEPLOY.md](docs/DEPLOY.md).

## Credits and license

Ports [Base UI](https://base-ui.com) by MUI and the Base UI contributors. Not affiliated with, endorsed by or sponsored by MUI or the Base UI team. [MIT](LICENSE) © Oğuzhan Yılmaz.
