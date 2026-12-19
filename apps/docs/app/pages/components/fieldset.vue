<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import FieldsetDisabled from '~/components/demos/fieldset/FieldsetDisabled.vue'
import fieldsetDisabled from '~/components/demos/fieldset/FieldsetDisabled.vue?highlight'
import FieldsetHero from '~/components/demos/fieldset/FieldsetHero.vue'
import fieldsetHero from '~/components/demos/fieldset/FieldsetHero.vue?highlight'
import FieldsetInDialog from '~/components/demos/fieldset/FieldsetInDialog.vue'
import fieldsetInDialog from '~/components/demos/fieldset/FieldsetInDialog.vue?highlight'
import FieldsetNested from '~/components/demos/fieldset/FieldsetNested.vue'
import fieldsetNested from '~/components/demos/fieldset/FieldsetNested.vue?highlight'
import FieldsetRadioGroup from '~/components/demos/fieldset/FieldsetRadioGroup.vue'
import fieldsetRadioGroup from '~/components/demos/fieldset/FieldsetRadioGroup.vue?highlight'
import snippets from '~/snippets/fieldset.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import fieldsetApi from 'virtual:component-api/fieldset'

const description = 'Group related fields under a shared legend and disable them together.'

useHead({ title: 'Fieldset', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'disabled', label: 'Disabling a group', depth: 3 as const },
  { id: 'nested', label: 'Nested fieldsets', depth: 3 as const },
  { id: 'radio-group', label: 'Radio group as a fieldset', depth: 3 as const },
  { id: 'dialog', label: 'Locking a dialog form', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Fieldset" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/fieldset`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/fieldset`"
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
      <ComponentExample :snippet="fieldsetHero">
        <FieldsetHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Fieldset ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        <code>Fieldset.Root</code> renders a native <code>&lt;fieldset&gt;</code> labelled by its
        <code>Fieldset.Legend</code> through <code>aria-labelledby</code>. The legend is a
        <code>&lt;div&gt;</code> rather than a <code>&lt;legend&gt;</code>, so it lays out like any
        other element. Put <code>Field.Root</code> parts inside to group them.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        With <code>disabled</code>, every <code>Field</code> inside the fieldset is disabled, and
        both parts get <code>data-disabled</code>. Browsers give a fieldset a border, padding and a
        minimum width, so reset them first.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="disabled" title="Disabling a group" :snippet="fieldsetDisabled">
        <template #caption>
          Bind <code class="inline-code">disabled</code> to switch off a whole group. The billing
          fields are required, but while the fieldset is disabled they skip validation, so the form
          submits.
        </template>
        <FieldsetDisabled />
      </ComponentExample>

      <ComponentExample id="nested" title="Nested fieldsets" :snippet="fieldsetNested">
        <template #caption>
          A nested fieldset is disabled when it or any fieldset around it is. The legend reads the
          inherited state from its scoped slot: pause notifications and the digest turns off even
          while it is checked.
        </template>
        <FieldsetNested />
      </ComponentExample>

      <ComponentExample
        id="radio-group"
        title="Radio group as a fieldset"
        :snippet="fieldsetRadioGroup"
      >
        <template #caption>
          With <code class="inline-code">as-child</code>, the fieldset renders as the
          <code class="inline-code">RadioGroup</code> itself, so the legend names the radio group
          and the surrounding <code class="inline-code">Field.Root</code> submits its value.
        </template>
        <FieldsetRadioGroup />
      </ComponentExample>

      <ComponentExample id="dialog" title="Locking a dialog form" :snippet="fieldsetInDialog">
        <template #caption>
          Wrap the form in a fieldset bound to the pending state to lock every control, the select
          and the buttons while the request runs. The toast confirms the save while the dialog stays
          open.
        </template>
        <FieldsetInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Fieldset" :parts="fieldsetApi" />
    </section>
  </DocPage>
</template>
