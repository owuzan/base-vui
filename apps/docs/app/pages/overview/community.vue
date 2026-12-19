<script setup lang="ts">
import snippets from '~/snippets/community.md?highlight'
import { site } from '~/site'

const toc = [
  { id: 'get-help', label: 'Get help' },
  { id: 'report-a-bug', label: 'Report a bug' },
  { id: 'security-issues', label: 'Security issues' },
  { id: 'contribute', label: 'Contribute' },
  { id: 'thanks', label: 'Thanks' },
]

const issues = `${site.github}/issues`
</script>

<template>
  <DocPage :toc="toc">
    <div class="prose">
      <p>
        {{ site.name }} is developed in the open on
        <a :href="site.github" target="_blank" rel="noopener noreferrer">GitHub</a>. Questions, bug
        reports and pull requests all start there.
      </p>

      <DocHeading id="get-help">Get help</DocHeading>
      <p>
        Search these docs first with the search button in the header, or
        <kbd class="kbd">Ctrl</kbd> <kbd class="kbd">K</kbd> (<kbd class="kbd">⌘</kbd>
        <kbd class="kbd">K</kbd> on a Mac). Because the parts and their behavior match Base UI, the
        <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">Base UI docs</a>
        often answer questions about how a component works; translate <code>render</code> to
        <code>as</code> or <code>as-child</code> and callbacks to events.
      </p>
      <p>
        For anything else, including feature requests and questions about the API,
        <a :href="issues" target="_blank" rel="noopener noreferrer">open an issue</a>. Feature
        requests that exist in Base UI are the easiest to accept, since the goal is parity.
      </p>

      <DocHeading id="report-a-bug">Report a bug</DocHeading>
      <p>
        Open a <a :href="issues" target="_blank" rel="noopener noreferrer">GitHub issue</a> with:
      </p>
      <ul>
        <li>
          A minimal reproduction: a small repository or an online playground such as StackBlitz,
          with only the component that misbehaves and the styles it needs.
        </li>
        <li>What you expected, what happened instead, and the steps in between.</li>
        <li>
          The versions of {{ site.name }}, Vue and Nuxt if you use it, and the browser and device.
        </li>
        <li>
          Whether Base UI behaves differently in the same situation. A difference from Base UI is a
          bug here.
        </li>
      </ul>

      <DocHeading id="security-issues">Security issues</DocHeading>
      <p>
        Do not open a public issue for a security problem. Report it privately through the
        repository's
        <a :href="`${site.github}/security`" target="_blank" rel="noopener noreferrer"
          >Security tab</a
        >
        on GitHub with <strong>Report a vulnerability</strong>, so it can be fixed before it is
        disclosed.
      </p>

      <DocHeading id="contribute">Contribute</DocHeading>
      <p>
        The repository is a pnpm workspace with the library in <code>packages/vue-base</code> and
        this site in <code>apps/docs</code>. You need Node.js 22 or newer and pnpm. Install, build
        the library, run the tests and start the docs:
      </p>
      <CodeBlock :snippet="snippets.setup!" />
      <p>
        Before you write code, read
        <a
          :href="`${site.github}/blob/main/CONVENTIONS.md`"
          target="_blank"
          rel="noopener noreferrer"
          >CONVENTIONS.md</a
        >. It covers the component API rules, server rendering, layering and testing that every
        change follows. In short:
      </p>
      <ul>
        <li>Match Base UI's parts, props, data attributes and behavior; do not invent API.</li>
        <li>Add tests that run in a real browser for every change in behavior.</li>
        <li>
          Keep <code>pnpm lint</code>, <code>pnpm format:check</code>,
          <code>pnpm typecheck</code> and <code>pnpm test</code> passing.
        </li>
      </ul>
      <p>
        Documentation fixes are welcome too: every page of this site lives in
        <code>apps/docs</code>.
      </p>

      <DocHeading id="thanks">Thanks</DocHeading>
      <p>
        {{ site.name }} exists because of the work of the
        <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">Base UI</a> team,
        whose components, API design and accessibility research it follows, and of
        <a href="https://floating-ui.com" target="_blank" rel="noopener noreferrer">Floating UI</a>,
        which positions every popup.
      </p>
    </div>
  </DocPage>
</template>
