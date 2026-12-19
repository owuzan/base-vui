<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import AutocompleteAsync from '~/components/demos/autocomplete/AutocompleteAsync.vue'
import autocompleteAsync from '~/components/demos/autocomplete/AutocompleteAsync.vue?highlight'
import AutocompleteAutoHighlight from '~/components/demos/autocomplete/AutocompleteAutoHighlight.vue'
import autocompleteAutoHighlight from '~/components/demos/autocomplete/AutocompleteAutoHighlight.vue?highlight'
import AutocompleteField from '~/components/demos/autocomplete/AutocompleteField.vue'
import autocompleteField from '~/components/demos/autocomplete/AutocompleteField.vue?highlight'
import AutocompleteGrouped from '~/components/demos/autocomplete/AutocompleteGrouped.vue'
import autocompleteGrouped from '~/components/demos/autocomplete/AutocompleteGrouped.vue?highlight'
import AutocompleteHero from '~/components/demos/autocomplete/AutocompleteHero.vue'
import autocompleteHero from '~/components/demos/autocomplete/AutocompleteHero.vue?highlight'
import AutocompleteInDialog from '~/components/demos/autocomplete/AutocompleteInDialog.vue'
import autocompleteInDialog from '~/components/demos/autocomplete/AutocompleteInDialog.vue?highlight'
import AutocompleteInline from '~/components/demos/autocomplete/AutocompleteInline.vue'
import autocompleteInline from '~/components/demos/autocomplete/AutocompleteInline.vue?highlight'
import AutocompleteLimit from '~/components/demos/autocomplete/AutocompleteLimit.vue'
import autocompleteLimit from '~/components/demos/autocomplete/AutocompleteLimit.vue?highlight'
import snippets from '~/snippets/autocomplete.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import autocompleteApi from 'virtual:component-api/autocomplete'

const description = 'A text input that suggests matching options as you type.'

useHead({ title: 'Autocomplete', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'async', label: 'Async search', depth: 3 as const },
  { id: 'inline-completion', label: 'Inline completion', depth: 3 as const },
  { id: 'grouped', label: 'Groups', depth: 3 as const },
  { id: 'limit', label: 'Limit results', depth: 3 as const },
  { id: 'auto-highlight', label: 'Auto highlight', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Autocomplete" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/autocomplete`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/autocomplete`"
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
      <ComponentExample :snippet="autocompleteHero">
        <AutocompleteHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Autocomplete ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The value of an autocomplete is the text in its input: suggestions help fill it in, but any
        text is valid. When the choice must be one of the options and should be remembered, use
        <NuxtLink to="/components/combobox">Combobox</NuxtLink> instead.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Pass the options to <code>items</code> on the root. The list filters them as you type and
        renders its slot once per match; give each <code>Autocomplete.Item</code> the item it
        renders as its <code>value</code>. Choosing an item writes its text into the input: strings
        are used as they are, objects use their <code>value</code> field, and
        <code>itemToStringValue</code> covers any other shape.
      </p>
      <CodeBlock :snippet="snippets.items!" />
      <p>
        Parts render no styles: target them with classes, the data attributes they expose, such as
        <code>data-highlighted</code>, <code>data-empty</code> and <code>data-starting-style</code>,
        and the CSS variables set on the positioner, such as <code>--anchor-width</code> and
        <code>--available-height</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="async" title="Async search" :snippet="autocompleteAsync">
        <template #caption>
          Fetch suggestions while typing and set <code class="inline-code">:filter="null"</code> so
          the server results are shown as they are. <code class="inline-code">Status</code>
          announces loading and result counts.
        </template>
        <AutocompleteAsync />
      </ComponentExample>

      <ComponentExample
        id="inline-completion"
        title="Inline completion"
        :snippet="autocompleteInline"
      >
        <template #caption>
          With <code class="inline-code">mode="both"</code>, the highlighted suggestion is written
          into the input while you move through the list with the arrow keys.
        </template>
        <AutocompleteInline />
      </ComponentExample>

      <ComponentExample id="grouped" title="Groups" :snippet="autocompleteGrouped">
        <template #caption>
          Pass <code class="inline-code">{ value, items }</code> groups and render each one with
          <code class="inline-code">Group</code>, <code class="inline-code">GroupLabel</code> and
          <code class="inline-code">Collection</code>. The list scrolls inside a ScrollArea.
        </template>
        <AutocompleteGrouped />
      </ComponentExample>

      <ComponentExample id="limit" title="Limit results" :snippet="autocompleteLimit">
        <template #caption>
          <code class="inline-code">limit</code> caps the visible suggestions.
          <code class="inline-code">Autocomplete.useFilter</code> gives the same matcher, here used
          to count the hidden results.
        </template>
        <AutocompleteLimit />
      </ComponentExample>

      <ComponentExample
        id="auto-highlight"
        title="Auto highlight"
        :snippet="autocompleteAutoHighlight"
      >
        <template #caption>
          <code class="inline-code">auto-highlight</code> highlights the first match as you type, so
          Enter picks it. Use <code class="inline-code">'always'</code> to keep the first item
          highlighted even before typing.
        </template>
        <AutocompleteAutoHighlight />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="autocompleteField">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the input gets its label, description
          and validation state, and submits its text under the field name. Submit while empty to see
          the error.
        </template>
        <AutocompleteField />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="autocompleteInDialog">
        <template #caption>
          The popup is portaled out of the dialog but stays part of its layer: choosing a suggestion
          or pressing Escape in the input closes only the popup. Press Escape again to close the
          dialog.
        </template>
        <AutocompleteInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Autocomplete" :parts="autocompleteApi" />
    </section>
  </DocPage>
</template>
