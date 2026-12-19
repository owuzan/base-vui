<script setup lang="ts">
import { ScrollArea } from 'base-vui-core'
import parity from 'virtual:parity'
import { site } from '~/site'
import { componentNav, slugify, utilityNav } from '~/utils/navigation'

const toc = [
  { id: 'release-status', label: 'Release status' },
  { id: 'how-parity-is-tracked', label: 'How parity is tracked' },
  { id: 'by-component', label: 'By component' },
  { id: 'differences', label: 'Differences' },
  { id: 'coverage', label: 'Coverage' },
]

const npmUrl = `https://www.npmjs.com/package/${site.packageName}`
const published = parity.version !== '0.0.0'

// Radio and Radio Group share one docs page, like in Base UI.
const pageOf = (slug: string) => {
  const entry = [...componentNav, ...utilityNav].find(
    (page) => slugify(page.label) === (slug === 'radio-group' ? 'radio' : slug),
  )
  return {
    label: slug === 'radio-group' ? 'Radio Group' : (entry?.label ?? slug),
    to: entry?.to,
  }
}

const rows = parity.reports
  .map((report) => ({ ...report, ...pageOf(report.slug) }))
  .sort((a, b) => a.label.localeCompare(b.label))

const total = rows.reduce(
  (sum, row) => ({
    rows: sum.rows + row.rows,
    done: sum.done + row.done,
    implemented: sum.implemented + row.implemented,
    notApplicable: sum.notApplicable + row.notApplicable,
  }),
  { rows: 0, done: 0, implemented: 0, notApplicable: 0 },
)

const notes = rows.filter((row) => row.notes.length)
const format = (value: number) => value.toLocaleString('en-US')
</script>

<template>
  <DocPage :toc="toc">
    <div class="prose">
      <p>
        {{ site.name }} aims to match Base UI part for part. Every component and utility has a
        parity note in the repository that compares it with Base UI's API reference and source, item
        by item. This page is built from those notes.
      </p>

      <DocHeading id="release-status">Release status</DocHeading>
      <p>
        The version in the repository is <code>{{ parity.version }}</code>.
        <template v-if="published">
          It is on <a :href="npmUrl" target="_blank" rel="noopener noreferrer">npm</a>.
        </template>
        <template v-else>No version has been published to npm yet.</template>
        The package is pre-1.0: until 1.0, a minor version can include breaking changes, so pin the
        version you test against and read the changes before you upgrade.
      </p>
      <p>
        Releases are tagged <code>v&lt;version&gt;</code> on GitHub and published to npm from CI.
        Watch the
        <a :href="`${site.github}/tags`" target="_blank" rel="noopener noreferrer"
          >repository tags</a
        >
        or the <a :href="npmUrl" target="_blank" rel="noopener noreferrer">npm package</a> to hear
        about new versions.
      </p>

      <DocHeading id="how-parity-is-tracked">How parity is tracked</DocHeading>
      <p>
        Each parity note lists Base UI's parts, props, events, data attributes, CSS variables and
        behaviors, and how {{ site.name }} covers each one:
      </p>
      <ul>
        <li><strong>Done</strong>: matches Base UI, or maps a React concept to its Vue form.</li>
        <li>
          <strong>Implemented</strong>: was missing or different and has been brought in line with
          Base UI during the parity review.
        </li>
        <li>
          <strong>N/A</strong>: a React-specific detail with no meaning in Vue, listed
          <a href="#differences">below</a> with the reason.
        </li>
      </ul>
      <p>
        Across {{ rows.length }} components and utilities, {{ format(total.rows) }} items are
        tracked: {{ format(total.done + total.implemented) }} match Base UI and
        {{ total.notApplicable }} do not apply in Vue.
      </p>

      <DocHeading id="by-component">By component</DocHeading>
    </div>

    <ScrollArea.Root class="scroll-area parity-table">
      <ScrollArea.Viewport
        class="scroll-area-viewport"
        tabindex="0"
        role="region"
        aria-label="Parity by component"
      >
        <table>
          <caption class="sr-only">
            Base UI parity by component
          </caption>
          <thead>
            <tr>
              <th scope="col">Component</th>
              <th scope="col" data-numeric>Items</th>
              <th scope="col" data-numeric>Done</th>
              <th scope="col" data-numeric>Implemented</th>
              <th scope="col" data-numeric>N/A</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.slug">
              <th scope="row">
                <NuxtLink v-if="row.to" :to="row.to">{{ row.label }}</NuxtLink>
                <template v-else>{{ row.label }}</template>
              </th>
              <td data-numeric>{{ row.rows }}</td>
              <td data-numeric>{{ row.done }}</td>
              <td data-numeric>{{ row.implemented }}</td>
              <td data-numeric :data-zero="row.notApplicable === 0 ? '' : undefined">
                {{ row.notApplicable }}
              </td>
            </tr>
          </tbody>
        </table>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar orientation="horizontal" class="scrollbar">
        <ScrollArea.Thumb class="scrollbar-thumb" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>

    <div class="prose">
      <DocHeading id="differences">Differences</DocHeading>
      <p>
        Most of these exist in Base UI for React reasons: Vue handles them itself, or a Vue copy
        would be API that nothing can use. The few deliberate differences are marked.
      </p>
      <div class="parity-notes">
        <section v-for="row in notes" :key="row.slug" class="parity-note">
          <h3 class="parity-note-title">
            <NuxtLink v-if="row.to" :to="row.to">{{ row.label }}</NuxtLink>
            <template v-else>{{ row.label }}</template>
          </h3>
          <ul>
            <li v-for="note in row.notes" :key="note.item">
              <span class="parity-note-item"><InlineMarkdown :text="note.item" /></span>
              <span v-if="note.kind === 'deviation'" class="badge">Deliberate difference</span>
              <br />
              <InlineMarkdown :text="note.reason" />
            </li>
          </ul>
        </section>
      </div>

      <DocHeading id="coverage">Coverage</DocHeading>
      <p>
        Every Base UI component and utility has a counterpart here, and there are no components that
        exist only in {{ site.name }}. Two are preview components in Base UI, exported there as
        <code>ListboxPreview</code> and <code>PasswordFieldPreview</code>; here they are exported as
        <code>Listbox</code> and <code>PasswordField</code>, without the suffix.
      </p>
      <p>
        Base UI's documentation also has an Error codes page that decodes the shortened errors of
        its production build. {{ site.name }} has no equivalent because it ships its error messages
        in full: a part used outside its root, for example, throws
        <code class="parity-error"
          >[base-vui] &lt;Dialog.Popup&gt; must be used within &lt;Dialog.Root&gt;.</code
        >
      </p>
    </div>
  </DocPage>
</template>
