<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ComboboxAsync from '~/components/demos/combobox/ComboboxAsync.vue'
import comboboxAsync from '~/components/demos/combobox/ComboboxAsync.vue?highlight'
import ComboboxField from '~/components/demos/combobox/ComboboxField.vue'
import comboboxField from '~/components/demos/combobox/ComboboxField.vue?highlight'
import ComboboxGrouped from '~/components/demos/combobox/ComboboxGrouped.vue'
import comboboxGrouped from '~/components/demos/combobox/ComboboxGrouped.vue?highlight'
import ComboboxHero from '~/components/demos/combobox/ComboboxHero.vue'
import comboboxHero from '~/components/demos/combobox/ComboboxHero.vue?highlight'
import ComboboxInDialog from '~/components/demos/combobox/ComboboxInDialog.vue'
import comboboxInDialog from '~/components/demos/combobox/ComboboxInDialog.vue?highlight'
import ComboboxInputInPopup from '~/components/demos/combobox/ComboboxInputInPopup.vue'
import comboboxInputInPopup from '~/components/demos/combobox/ComboboxInputInPopup.vue?highlight'
import ComboboxMultiple from '~/components/demos/combobox/ComboboxMultiple.vue'
import comboboxMultiple from '~/components/demos/combobox/ComboboxMultiple.vue?highlight'
import ComboboxObjectValues from '~/components/demos/combobox/ComboboxObjectValues.vue'
import comboboxObjectValues from '~/components/demos/combobox/ComboboxObjectValues.vue?highlight'
import snippets from '~/snippets/combobox.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import comboboxApi from 'virtual:component-api/combobox'

const description = 'An input combined with a list of predefined items to filter and select.'

useHead({ title: 'Combobox', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'object-values', label: 'Values with ids', depth: 3 as const },
  { id: 'multiple', label: 'Multiple selection', depth: 3 as const },
  { id: 'grouped', label: 'Groups', depth: 3 as const },
  { id: 'input-in-popup', label: 'Input inside the popup', depth: 3 as const },
  { id: 'async', label: 'Async search', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Combobox" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/combobox`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/combobox`"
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
      <ComponentExample :snippet="comboboxHero">
        <ComboboxHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Combobox ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        A combobox only accepts values from its list: typing filters the items, and the value is
        always one of them. For free-form text such as a search box, use
        <NuxtLink to="/components/autocomplete">Autocomplete</NuxtLink> instead; to open the list
        from a button, a <NuxtLink to="/components/select">Select</NuxtLink> with a filter input is
        often the simpler choice.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Pass the data to <code>items</code> on the root and render the list from the scoped slot of
        <code>Combobox.List</code>: it repeats once per item that matches the query, so filtering,
        keyboard navigation and the empty state all follow the same data.
        <code>Combobox.Empty</code> renders its content only while nothing matches.
      </p>
      <CodeBlock :snippet="snippets.items!" />
      <p>
        Parts render no styles. Target them with classes and the data attributes they expose, such
        as <code>data-highlighted</code> on items, <code>data-popup-open</code> on the input and
        <code>data-starting-style</code> on the popup, and the CSS variables set on the positioner,
        such as <code>--anchor-width</code> and <code>--available-height</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="object-values" title="Values with ids" :snippet="comboboxObjectValues">
        <template #caption>
          <code class="inline-code">createItems</code> with
          <code class="inline-code">getValue</code> and
          <code class="inline-code">getLabel</code> lets the model hold an id while the list renders
          the full records and the input shows the name.
        </template>
        <ComboboxObjectValues />
      </ComponentExample>

      <ComponentExample id="multiple" title="Multiple selection" :snippet="comboboxMultiple">
        <template #caption>
          With <code class="inline-code">multiple</code> the model is an array, shown as removable
          chips. Backspace in the empty input removes the last chip, and the arrow keys move between
          chips.
        </template>
        <ComboboxMultiple />
      </ComponentExample>

      <ComponentExample id="grouped" title="Groups" :snippet="comboboxGrouped">
        <template #caption>
          Pass <code class="inline-code">{ value, items }</code> groups and render each with
          <code class="inline-code">Combobox.Group</code> and
          <code class="inline-code">Combobox.Collection</code>. Groups with no matches disappear,
          and <code class="inline-code">auto-highlight</code> highlights the first match while you
          type.
        </template>
        <ComboboxGrouped />
      </ComponentExample>

      <ComponentExample
        id="input-in-popup"
        title="Input inside the popup"
        :snippet="comboboxInputInPopup"
      >
        <template #caption>
          A <code class="inline-code">Combobox.Trigger</code> with
          <code class="inline-code">Combobox.Value</code> opens the popup, and the input inside it
          filters the list. Focus moves to the input on open and back to the trigger on close.
        </template>
        <ComboboxInputInPopup />
      </ComponentExample>

      <ComponentExample id="async" title="Async search" :snippet="comboboxAsync">
        <template #caption>
          Set <code class="inline-code">:filter="null"</code> when the server does the matching,
          fetch on <code class="inline-code">input-value-change</code>, and report progress through
          <code class="inline-code">Combobox.Status</code>. The selected item stays in
          <code class="inline-code">items</code> so its label survives new results.
        </template>
        <ComboboxAsync />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="comboboxField">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the combobox gets its label,
          description and validation state. <code class="inline-code">form-submit</code> receives
          the selected item, and a native submission sends its
          <code class="inline-code">value</code>. Submit without a region to see the error.
        </template>
        <ComboboxField />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="comboboxInDialog">
        <template #caption>
          The popup is portaled out of the dialog but stays part of its layer: picking labels or
          removing chips never closes the dialog. Escape closes the list first, then clears the
          selection, and only then closes the dialog.
        </template>
        <ComboboxInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Combobox" :parts="comboboxApi" />
    </section>
  </DocPage>
</template>
