<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import CheckboxControlled from '~/components/demos/checkbox/CheckboxControlled.vue'
import checkboxControlled from '~/components/demos/checkbox/CheckboxControlled.vue?highlight'
import CheckboxField from '~/components/demos/checkbox/CheckboxField.vue'
import checkboxField from '~/components/demos/checkbox/CheckboxField.vue?highlight'
import CheckboxHero from '~/components/demos/checkbox/CheckboxHero.vue'
import checkboxHero from '~/components/demos/checkbox/CheckboxHero.vue?highlight'
import CheckboxInDialog from '~/components/demos/checkbox/CheckboxInDialog.vue'
import checkboxInDialog from '~/components/demos/checkbox/CheckboxInDialog.vue?highlight'
import CheckboxIndeterminate from '~/components/demos/checkbox/CheckboxIndeterminate.vue'
import checkboxIndeterminate from '~/components/demos/checkbox/CheckboxIndeterminate.vue?highlight'
import CheckboxNativeButton from '~/components/demos/checkbox/CheckboxNativeButton.vue'
import checkboxNativeButton from '~/components/demos/checkbox/CheckboxNativeButton.vue?highlight'
import CheckboxStates from '~/components/demos/checkbox/CheckboxStates.vue'
import checkboxStates from '~/components/demos/checkbox/CheckboxStates.vue?highlight'
import snippets from '~/snippets/checkbox.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import checkboxApi from 'virtual:component-api/checkbox'

const description = 'A control that the user can toggle on and off, or show in a mixed state.'

useHead({ title: 'Checkbox', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'indeterminate', label: 'Indeterminate', depth: 3 as const },
  { id: 'states', label: 'Disabled and read-only', depth: 3 as const },
  { id: 'native-button', label: 'Rendering as a native button', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Checkbox" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/checkbox`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/checkbox`"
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
      <ComponentExample :snippet="checkboxHero">
        <CheckboxHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Checkbox ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The root renders a <code>&lt;span role="checkbox"&gt;</code> and a visually hidden
        <code>&lt;input type="checkbox"&gt;</code> next to it, which takes part in forms and native
        labels. Give every checkbox an accessible name: wrap it in a <code>&lt;label&gt;</code>, or
        use <code>Field.Label</code> inside a <code>Field.Root</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Style the root and the indicator through
        <code>data-checked</code>, <code>data-unchecked</code>, <code>data-indeterminate</code>,
        <code>data-disabled</code> and <code>data-readonly</code>. The indicator only mounts while
        the checkbox is checked or indeterminate, and exposes <code>data-starting-style</code> and
        <code>data-ending-style</code> for its transition; pass <code>keepMounted</code> to keep it
        in the DOM.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="checkboxControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:checked</code> to own the state, so other parts of
          the page can read and change it. Use <code class="inline-code">default-checked</code> when
          the checkbox can keep its own state.
        </template>
        <CheckboxControlled />
      </ComponentExample>

      <ComponentExample id="indeterminate" title="Indeterminate" :snippet="checkboxIndeterminate">
        <template #caption>
          <code class="inline-code">indeterminate</code> shows a mixed state, here for a select-all
          checkbox over a partial selection. The indicator's slot tells you which icon to render.
          Checkbox Group does this for you with a <code class="inline-code">parent</code> checkbox.
        </template>
        <CheckboxIndeterminate />
      </ComponentExample>

      <ComponentExample id="states" title="Disabled and read-only" :snippet="checkboxStates">
        <template #caption>
          A <code class="inline-code">disabled</code> checkbox ignores input and is skipped by Tab.
          A <code class="inline-code">read-only</code> one stays focusable and announced, but its
          state cannot change.
        </template>
        <CheckboxStates />
      </ComponentExample>

      <ComponentExample
        id="native-button"
        title="Rendering as a native button"
        :snippet="checkboxNativeButton"
      >
        <template #caption>
          Render the root as a <code class="inline-code">&lt;button&gt;</code> with
          <code class="inline-code">as="button"</code> and
          <code class="inline-code">native-button</code>. The
          <code class="inline-code">id</code> moves to the button, so a sibling
          <code class="inline-code">&lt;label for&gt;</code>
          points at it. Do not wrap a button in a label.
        </template>
        <CheckboxNativeButton />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="checkboxField">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the checkbox takes its name, label,
          description and validation state from the field. Submit without accepting the terms to see
          the error; Enter on a focused checkbox submits the form.
        </template>
        <CheckboxField />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="checkboxInDialog">
        <template #caption>
          Checkboxes work inside a modal dialog's focus trap: Space toggles, Enter submits the
          dialog's form, and Escape closes the dialog. The delete button stays disabled until the
          confirmation is checked.
        </template>
        <CheckboxInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Checkbox" :parts="checkboxApi" />
    </section>
  </DocPage>
</template>
