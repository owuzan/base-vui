<script setup lang="ts">
import parity from 'virtual:parity'
import snippets from '~/snippets/about.md?highlight'
import { site } from '~/site'
import { componentNav } from '~/utils/navigation'

const toc = [
  { id: 'principles', label: 'Principles' },
  { id: 'relationship-to-base-ui', label: 'Relationship to Base UI' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'dependencies', label: 'Dependencies' },
  { id: 'license', label: 'License' },
]

const vueRange = parity.peerDependencies.vue
const dependencies = Object.entries(parity.dependencies).map(([name, range]) => ({
  name,
  range,
  url: `https://www.npmjs.com/package/${name}`,
}))
</script>

<template>
  <DocPage :toc="toc">
    <div class="prose">
      <p>
        {{ site.name }} is a library of {{ componentNav.length }} unstyled, accessible Vue 3
        components. It is a port of
        <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">Base UI</a>: the
        same components, split into the same parts, with the same data attributes, CSS variables and
        behavior, written for Vue. You bring the styles; the components bring keyboard support,
        focus management, ARIA and server rendering.
      </p>

      <DocHeading id="principles">Principles</DocHeading>
      <ul>
        <li>
          <strong>Headless.</strong> No CSS ships with the package. Parts render plain elements and
          expose their state through data attributes and CSS variables, so any styling approach
          works. See <NuxtLink to="/guides/styling">Styling</NuxtLink>.
        </li>
        <li>
          <strong>Accessible.</strong> Roles, keyboard interaction and focus follow the WAI-ARIA
          Authoring Practices, the way Base UI implements them. See
          <NuxtLink to="/overview/accessibility">Accessibility</NuxtLink>.
        </li>
        <li>
          <strong>Server-rendered first.</strong> Every part renders on the server and hydrates
          without mismatches, in Nuxt or any Vue SSR setup. See
          <NuxtLink to="/guides/ssr-and-nuxt">SSR and Nuxt</NuxtLink>.
        </li>
        <li>
          <strong>Faithful to Base UI.</strong> Component and part names, props, change reasons,
          data attributes and CSS variables match, so Base UI's documentation and examples carry
          over. Differences are listed on <NuxtLink to="/overview/parity">Base UI parity</NuxtLink>.
        </li>
        <li>
          <strong>Written the Vue way.</strong> State binds with <code>v-model</code>, part state
          reaches your markup through scoped slots, the <code>render</code> prop becomes
          <code>as</code> and <code>as-child</code>, and callbacks become kebab-case events such as
          <code>@open-change</code>.
        </li>
      </ul>
      <CodeBlock :snippet="snippets.api!" />

      <DocHeading id="relationship-to-base-ui">Relationship to Base UI</DocHeading>
      <p>
        {{ site.name }} is an unofficial, community port. It is not affiliated with or endorsed by
        the Base UI team. The component designs, APIs and accessibility work are theirs; this
        project translates them to Vue, and its parity notes are checked against Base UI's API
        reference and source. Read the original at
        <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">base-ui.com</a>.
      </p>

      <DocHeading id="requirements">Requirements</DocHeading>
      <ul>
        <li>
          Vue <code>{{ vueRange }}</code>, a peer dependency.
        </li>
        <li>
          Nuxt 4 works without a module or plugin: import components where you use them. This site
          is a Nuxt 4 app.
        </li>
        <li>
          ES modules only. There is no CommonJS build, so use a bundler such as Vite, or Nuxt.
        </li>
        <li>
          Tree-shakable: the package is marked <code>"sideEffects": false</code>, so components you
          do not import are left out of your bundle.
        </li>
        <li>
          Evergreen browsers: current Chrome, Edge, Firefox and Safari, on desktop and mobile.
        </li>
        <li>TypeScript is optional; types for every part, prop, event and slot are included.</li>
      </ul>

      <DocHeading id="dependencies">Dependencies</DocHeading>
      <p>
        Besides Vue, the package depends only on Floating UI, which positions popups next to their
        trigger:
      </p>
      <ul>
        <li v-for="dependency in dependencies" :key="dependency.name">
          <a :href="dependency.url" target="_blank" rel="noopener noreferrer">{{
            dependency.name
          }}</a>
          <code>{{ dependency.range }}</code>
        </li>
      </ul>

      <DocHeading id="license">License</DocHeading>
      <p>
        {{ site.name }} is released under the
        <a :href="`${site.github}/blob/main/LICENSE`" target="_blank" rel="noopener noreferrer"
          >MIT license</a
        >. Base UI is also MIT licensed.
      </p>
    </div>
  </DocPage>
</template>
