<script setup lang="ts">
import snippets from '~/snippets/install.md?highlight'
import { site } from '~/site'

const toc = [
  { id: 'requirements', label: 'Requirements' },
  { id: 'install-the-package', label: 'Install the package' },
  { id: 'import-components', label: 'Import components' },
  { id: 'add-styles', label: 'Add styles' },
  { id: 'server-rendering', label: 'Server rendering' },
  { id: 'next-steps', label: 'Next steps' },
]
</script>

<template>
  <DocPage :toc="toc">
    <div class="prose">
      <p>
        {{ site.name }} is a set of unstyled, accessible components. Each one is split into parts
        that you compose and style yourself. The parts, their data attributes and their CSS
        variables match Base UI, so its documentation and examples carry over to Vue.
      </p>

      <DocHeading id="requirements">Requirements</DocHeading>
      <ul>
        <li>Vue 3.5 or newer.</li>
        <li>A bundler that supports ES modules, such as Vite or Nuxt.</li>
        <li>TypeScript is optional. Types for every part, prop and event ship with the package.</li>
      </ul>

      <DocHeading id="install-the-package">Install the package</DocHeading>
      <p>
        Install from npm with the package manager you already use. The library is called
        {{ site.name }} and is installed as <code>{{ site.packageName }}</code>.
      </p>
      <CodeBlock :snippet="snippets.pnpm!" />
      <CodeBlock :snippet="snippets.npm!" />

      <DocHeading id="import-components">Import components</DocHeading>
      <p>
        Multi-part components are exported as namespaces, so the template reads like the Base UI
        anatomy. Single-part components such as <code>Button</code> and <code>Input</code> are
        exported by name.
      </p>
      <CodeBlock :snippet="snippets.import!" />
      <p>
        State works with <code>v-model</code>. A dialog is controlled with
        <code>v-model:open</code>, a select with <code>v-model</code>. Leave them out and the
        component manages its own state.
      </p>
      <CodeBlock :snippet="snippets.first!" />

      <DocHeading id="add-styles">Add styles</DocHeading>
      <p>
        Nothing is styled for you. Give parts a class and style their states with the data
        attributes they set, for example <code>data-open</code>, <code>data-highlighted</code> or
        <code>data-disabled</code>. Enter and exit animations use
        <code>data-starting-style</code> and <code>data-ending-style</code>: the part stays mounted
        until your transition ends.
      </p>
      <CodeBlock :snippet="snippets.style!" />
      <div class="callout">
        <p class="callout-title">Plain CSS, Tailwind or anything else</p>
        <p>
          Classes and attributes are all a part needs, so any styling approach works. This site uses
          plain CSS with design tokens.
        </p>
      </div>

      <DocHeading id="server-rendering">Server rendering</DocHeading>
      <p>
        Every part renders on the server and hydrates without warnings. Ids come from
        <code>useId()</code>, so they match between server and client. Popups that are portaled to
        the body, such as a dialog that starts open, mount right after hydration. In Nuxt, import
        components where you use them. No module or plugin is required.
      </p>

      <DocHeading id="next-steps">Next steps</DocHeading>
      <ul>
        <li>
          Read the <NuxtLink to="/components/select">Select</NuxtLink> page to see how a component
          page is organised: examples, then the API of each part.
        </li>
        <li>
          Pick a component from the <NuxtLink to="/components">list of all components</NuxtLink>, or
          read how to <NuxtLink to="/guides/styling">style the parts</NuxtLink>.
        </li>
        <li>
          Browse the <a :href="site.github" target="_blank" rel="noopener noreferrer">source</a>
          for each component and its tests.
        </li>
      </ul>
    </div>
  </DocPage>
</template>
