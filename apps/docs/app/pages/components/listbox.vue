<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ListboxControlled from '~/components/demos/listbox/ListboxControlled.vue'
import listboxControlled from '~/components/demos/listbox/ListboxControlled.vue?highlight'
import ListboxGrouped from '~/components/demos/listbox/ListboxGrouped.vue'
import listboxGrouped from '~/components/demos/listbox/ListboxGrouped.vue?highlight'
import ListboxHero from '~/components/demos/listbox/ListboxHero.vue'
import listboxHero from '~/components/demos/listbox/ListboxHero.vue?highlight'
import ListboxHorizontal from '~/components/demos/listbox/ListboxHorizontal.vue'
import listboxHorizontal from '~/components/demos/listbox/ListboxHorizontal.vue?highlight'
import ListboxInDialog from '~/components/demos/listbox/ListboxInDialog.vue'
import listboxInDialog from '~/components/demos/listbox/ListboxInDialog.vue?highlight'
import ListboxMultiple from '~/components/demos/listbox/ListboxMultiple.vue'
import listboxMultiple from '~/components/demos/listbox/ListboxMultiple.vue?highlight'
import ListboxOptIn from '~/components/demos/listbox/ListboxOptIn.vue'
import listboxOptIn from '~/components/demos/listbox/ListboxOptIn.vue?highlight'
import ListboxScrollArea from '~/components/demos/listbox/ListboxScrollArea.vue'
import listboxScrollArea from '~/components/demos/listbox/ListboxScrollArea.vue?highlight'
import snippets from '~/snippets/listbox.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import listboxApi from 'virtual:component-api/listbox'

const description = 'An always-visible list for selecting one or more options.'

useHead({ title: 'Listbox', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'multiple', label: 'Multiple selection', depth: 3 as const },
  { id: 'opt-in', label: 'Opt-in multiple selection', depth: 3 as const },
  { id: 'groups', label: 'Groups and disabled items', depth: 3 as const },
  { id: 'horizontal', label: 'Horizontal', depth: 3 as const },
  { id: 'scrolling', label: 'Long lists', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Listbox" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/listbox`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/listbox`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the Base UI documentation"
        aria-label="View the Base UI documentation"
      >
        <PhBookOpenText :size="22" />
      </a>
    </template>

    <section>
      <ComponentExample :snippet="listboxHero">
        <ListboxHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Listbox ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Unlike <NuxtLink to="/components/select">Select</NuxtLink>, the options are always on the
        page: there is no trigger, popup or portal. Focus moves between the items with the arrow
        keys, Home, End and typeahead, and the list is a single tab stop.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <ul>
        <li>
          <strong>Prefer Select for forms.</strong> Listbox renders no hidden input, so its value is
          not submitted with a form and it does not register with <code>Field.Root</code>.
        </li>
        <li>
          <strong>Give it an accessible name.</strong> Render <code>Listbox.Label</code>, or set
          <code>aria-label</code> on <code>Listbox.List</code> when there is no visible label.
        </li>
        <li>
          <strong>Keep item values stable.</strong> Use a unique id or the same object reference
          across renders. Objects work as values; the model holds the object you passed in.
        </li>
        <li>
          <strong>Keep items free of interactive content.</strong> Buttons, links and inputs inside
          an option are not reachable with assistive technology.
        </li>
      </ul>
      <CodeBlock :snippet="snippets.value!" />
      <p>
        Parts render no styles. Items expose <code>data-selected</code>,
        <code>data-highlighted</code> and <code>data-disabled</code>; the list exposes
        <code>data-orientation</code>. The highlight follows keyboard focus, so style
        <code>[data-highlighted]</code> for focus and <code>:hover</code> for the pointer.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="listboxControlled">
        <template #caption>
          Bind the selection with <code class="inline-code">v-model</code> to read it or change it
          from outside. The model is <code class="inline-code">null</code> when nothing is selected.
        </template>
        <ListboxControlled />
      </ComponentExample>

      <ComponentExample id="multiple" title="Multiple selection" :snippet="listboxMultiple">
        <template #caption>
          With <code class="inline-code">multiple</code>, the model is an array and each press
          toggles an item. Shift+click or Shift+Arrow selects a range, and Ctrl+A or Cmd+A selects
          every enabled item.
        </template>
        <ListboxMultiple />
      </ComponentExample>

      <ComponentExample id="opt-in" title="Opt-in multiple selection" :snippet="listboxOptIn">
        <template #caption>
          <code class="inline-code">multiple="opt-in"</code> works like a file manager: a press
          replaces the selection and Ctrl+click or Cmd+click adds to it. With
          <code class="inline-code">activate-on-focus</code>, the arrow keys move the selection too;
          hold Ctrl (Option on macOS) to move without selecting.
        </template>
        <ListboxOptIn />
      </ComponentExample>

      <ComponentExample id="groups" title="Groups and disabled items" :snippet="listboxGrouped">
        <template #caption>
          Wrap related items in <code class="inline-code">Listbox.Group</code> with a
          <code class="inline-code">Listbox.GroupLabel</code>. Disabled items stay focusable so
          keyboard users can still discover them, but they cannot be selected.
        </template>
        <ListboxGrouped />
      </ComponentExample>

      <ComponentExample id="horizontal" title="Horizontal" :snippet="listboxHorizontal">
        <template #caption>
          <code class="inline-code">orientation="horizontal"</code> moves focus with the left and
          right arrow keys, mirrored in right-to-left layouts. Icon-only items take an
          <code class="inline-code">aria-label</code> and a <code class="inline-code">label</code>
          for typeahead.
        </template>
        <ListboxHorizontal />
      </ComponentExample>

      <ComponentExample id="scrolling" title="Long lists" :snippet="listboxScrollArea">
        <template #caption>
          Put the list in a <code class="inline-code">ScrollArea</code> to cap its height with
          overlay scrollbars. Focused items scroll into view on their own, so the viewport leaves
          the tab order with <code class="inline-code">tabindex="-1"</code>.
        </template>
        <ListboxScrollArea />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="listboxInDialog">
        <template #caption>
          The listbox works inside the dialog's focus trap: Tab leaves the list for the buttons, and
          Escape pressed on an item closes the dialog.
        </template>
        <ListboxInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Listbox" :parts="listboxApi" />
    </section>
  </DocPage>
</template>
