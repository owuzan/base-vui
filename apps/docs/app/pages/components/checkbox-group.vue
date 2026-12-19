<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import CheckboxGroupDisabled from '~/components/demos/checkbox-group/CheckboxGroupDisabled.vue'
import checkboxGroupDisabled from '~/components/demos/checkbox-group/CheckboxGroupDisabled.vue?highlight'
import CheckboxGroupForm from '~/components/demos/checkbox-group/CheckboxGroupForm.vue'
import checkboxGroupForm from '~/components/demos/checkbox-group/CheckboxGroupForm.vue?highlight'
import CheckboxGroupHero from '~/components/demos/checkbox-group/CheckboxGroupHero.vue'
import checkboxGroupHero from '~/components/demos/checkbox-group/CheckboxGroupHero.vue?highlight'
import CheckboxGroupInDialog from '~/components/demos/checkbox-group/CheckboxGroupInDialog.vue'
import checkboxGroupInDialog from '~/components/demos/checkbox-group/CheckboxGroupInDialog.vue?highlight'
import CheckboxGroupNativeButton from '~/components/demos/checkbox-group/CheckboxGroupNativeButton.vue'
import checkboxGroupNativeButton from '~/components/demos/checkbox-group/CheckboxGroupNativeButton.vue?highlight'
import CheckboxGroupNested from '~/components/demos/checkbox-group/CheckboxGroupNested.vue'
import checkboxGroupNested from '~/components/demos/checkbox-group/CheckboxGroupNested.vue?highlight'
import CheckboxGroupParent from '~/components/demos/checkbox-group/CheckboxGroupParent.vue'
import checkboxGroupParent from '~/components/demos/checkbox-group/CheckboxGroupParent.vue?highlight'
import snippets from '~/snippets/checkbox-group.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import checkboxGroupApi from 'virtual:component-api/checkbox-group'

const description = 'Provides shared state to a series of checkboxes.'

useHead({ title: 'Checkbox Group', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'parent', label: 'Parent checkbox', depth: 3 as const },
  { id: 'nested', label: 'Nested parent checkbox', depth: 3 as const },
  { id: 'disabled', label: 'Disabled items', depth: 3 as const },
  { id: 'native-button', label: 'Native buttons', depth: 3 as const },
  { id: 'form', label: 'Forms and validation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Checkbox Group" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/checkbox-group`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/checkbox-group`"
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
      <ComponentExample :snippet="checkboxGroupHero">
        <CheckboxGroupHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        Checkbox Group ships in the main package. Import it together with the Checkbox parts it
        groups.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Put <code>Checkbox.Root</code> parts inside a <code>CheckboxGroup</code> and give each one a
        <code>value</code> (or a <code>name</code>). The group owns an array of the ticked values,
        so the checkboxes need no <code>v-model</code> of their own.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Form controls need an accessible name. Point the group's <code>aria-labelledby</code> at a
        visible caption, and wrap each checkbox in a <code>&lt;label&gt;</code> with its text.
      </p>
      <CodeBlock :snippet="snippets.labeling!" />
      <p>
        Parts render no styles. The group sets <code>data-disabled</code> and the field state
        attributes, such as <code>data-dirty</code> and <code>data-invalid</code>; each checkbox
        sets <code>data-checked</code>, <code>data-unchecked</code> or
        <code>data-indeterminate</code>, and its indicator animates with
        <code>data-starting-style</code> and <code>data-ending-style</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="parent" title="Parent checkbox" :snippet="checkboxGroupParent">
        <template #caption>
          Pass every child value to <code class="inline-code">allValues</code> and mark one checkbox
          as <code class="inline-code">parent</code>. It is mixed while some children are ticked and
          cycles through all, none and your last partial selection.
        </template>
        <CheckboxGroupParent />
      </ComponentExample>

      <ComponentExample id="nested" title="Nested parent checkbox" :snippet="checkboxGroupNested">
        <template #caption>
          Groups nest. Keep both values in sync from
          <code class="inline-code">@update:model-value</code> and set
          <code class="inline-code">indeterminate</code> on the outer parent while the inner group
          is partly ticked.
        </template>
        <CheckboxGroupNested />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled items" :snippet="checkboxGroupDisabled">
        <template #caption>
          A disabled checkbox keeps its state: the parent checkbox ticks and unticks around it. Set
          <code class="inline-code">disabled</code> on the group to disable every checkbox.
        </template>
        <CheckboxGroupDisabled />
      </ComponentExample>

      <ComponentExample
        id="native-button"
        title="Native buttons"
        :snippet="checkboxGroupNativeButton"
      >
        <template #caption>
          Render the checkbox as a <code class="inline-code">&lt;button&gt;</code> with
          <code class="inline-code">as="button"</code> and
          <code class="inline-code">native-button</code>. Its <code class="inline-code">id</code>
          moves to the button, so a sibling label can point at it with
          <code class="inline-code">for</code>.
        </template>
        <CheckboxGroupNativeButton />
      </ComponentExample>

      <ComponentExample id="form" title="Forms and validation" :snippet="checkboxGroupForm">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the group submits its values under the
          field's name. <code class="inline-code">Fieldset.Legend</code> labels the group and
          <code class="inline-code">Field.Item</code> labels each checkbox. Untick every topic and
          submit to see the error.
        </template>
        <CheckboxGroupForm />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="checkboxGroupInDialog">
        <template #caption>
          The dialog edits a draft copy of the value and commits it on save. Toasts sent while the
          dialog is open stay interactive, and dismissing one leaves the dialog open.
        </template>
        <CheckboxGroupInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="CheckboxGroup" :parts="checkboxGroupApi" />
    </section>
  </DocPage>
</template>
