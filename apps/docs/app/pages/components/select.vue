<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import SelectField from '~/components/demos/select/SelectField.vue'
import selectField from '~/components/demos/select/SelectField.vue?highlight'
import SelectGrouped from '~/components/demos/select/SelectGrouped.vue'
import selectGrouped from '~/components/demos/select/SelectGrouped.vue?highlight'
import SelectHero from '~/components/demos/select/SelectHero.vue'
import selectHero from '~/components/demos/select/SelectHero.vue?highlight'
import SelectInDialog from '~/components/demos/select/SelectInDialog.vue'
import selectInDialog from '~/components/demos/select/SelectInDialog.vue?highlight'
import SelectMultiple from '~/components/demos/select/SelectMultiple.vue'
import selectMultiple from '~/components/demos/select/SelectMultiple.vue?highlight'
import SelectPlaceholder from '~/components/demos/select/SelectPlaceholder.vue'
import selectPlaceholder from '~/components/demos/select/SelectPlaceholder.vue?highlight'
import snippets from '~/snippets/select.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import { selectApi } from '~/utils/select-api'

const description = 'Choose one or more values from a list of options, opened from a button.'

useHead({ title: 'Select', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'placeholder', label: 'Placeholder', depth: 3 as const },
  { id: 'groups', label: 'Groups and disabled items', depth: 3 as const },
  { id: 'multiple', label: 'Multiple selection', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Select" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/select`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/select`"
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
      <ComponentExample :snippet="selectHero">
        <SelectHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Select ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Compose the parts you need. Parts render no styles: target them with classes, the data
        attributes they expose, such as <code>data-highlighted</code> and
        <code>data-starting-style</code>, and the CSS variables set on the positioner, such as
        <code>--anchor-width</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="placeholder" title="Placeholder" :snippet="selectPlaceholder">
        <template #caption>
          Pass <code class="inline-code">items</code> so the value shows its label before the popup
          has opened, and a placeholder for the empty state.
        </template>
        <SelectPlaceholder />
      </ComponentExample>

      <ComponentExample id="groups" title="Groups and disabled items" :snippet="selectGrouped">
        <template #caption>
          Group related options with a label and a separator. Disabled items stay visible but cannot
          be highlighted or chosen.
        </template>
        <SelectGrouped />
      </ComponentExample>

      <ComponentExample id="multiple" title="Multiple selection" :snippet="selectMultiple">
        <template #caption>
          With <code class="inline-code">multiple</code>, the model is an array and the popup stays
          open while you pick.
        </template>
        <SelectMultiple />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="selectField">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the select gets its label, description
          and validation state. Submit without a plan to see the error.
        </template>
        <SelectField />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="selectInDialog">
        <template #caption>
          The popup is portaled out of the dialog but stays part of its layer: choosing an option or
          pressing Escape in the list never closes the dialog.
        </template>
        <SelectInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <div v-for="part in selectApi" :id="part.id" :key="part.id" class="props-part">
        <h3 class="props-part-title">{{ part.name }}</h3>
        <p class="props-part-description">{{ part.description }}</p>
        <PropsTable :rows="part.rows" :caption="`Select.${part.name} props`" />
      </div>
    </section>
  </DocPage>
</template>
