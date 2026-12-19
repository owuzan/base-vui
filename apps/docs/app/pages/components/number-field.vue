<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import NumberFieldControlled from '~/components/demos/number-field/NumberFieldControlled.vue'
import numberFieldControlled from '~/components/demos/number-field/NumberFieldControlled.vue?highlight'
import NumberFieldForm from '~/components/demos/number-field/NumberFieldForm.vue'
import numberFieldForm from '~/components/demos/number-field/NumberFieldForm.vue?highlight'
import NumberFieldFormat from '~/components/demos/number-field/NumberFieldFormat.vue'
import numberFieldFormat from '~/components/demos/number-field/NumberFieldFormat.vue?highlight'
import NumberFieldHero from '~/components/demos/number-field/NumberFieldHero.vue'
import numberFieldHero from '~/components/demos/number-field/NumberFieldHero.vue?highlight'
import NumberFieldInDialog from '~/components/demos/number-field/NumberFieldInDialog.vue'
import numberFieldInDialog from '~/components/demos/number-field/NumberFieldInDialog.vue?highlight'
import NumberFieldStates from '~/components/demos/number-field/NumberFieldStates.vue'
import numberFieldStates from '~/components/demos/number-field/NumberFieldStates.vue?highlight'
import NumberFieldStep from '~/components/demos/number-field/NumberFieldStep.vue'
import numberFieldStep from '~/components/demos/number-field/NumberFieldStep.vue?highlight'
import snippets from '~/snippets/number-field.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import numberFieldApi from 'virtual:component-api/number-field'

const description =
  'A numeric input with increment and decrement buttons, a scrub area and locale-aware formatting.'

useHead({ title: 'Number Field', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'formatting', label: 'Formatting', depth: 3 as const },
  { id: 'steps', label: 'Steps and keyboard', depth: 3 as const },
  { id: 'states', label: 'Read-only and disabled', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Number Field" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/number-field`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/number-field`"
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
      <ComponentExample :snippet="numberFieldHero">
        <NumberFieldHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Number Field ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Compose the parts you need: the scrub area and the buttons are optional. The input needs an
        accessible name, from a <code>&lt;label&gt;</code> pointing at the Root <code>id</code>, a
        <code>Field.Label</code> or <code>aria-label</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Every part carries the same state attributes, such as
        <code>data-disabled</code>, <code>data-readonly</code>, <code>data-scrubbing</code> and,
        inside a <code>Field</code>, <code>data-invalid</code> and <code>data-focused</code>. The
        steppers also get <code>data-disabled</code> when the value reaches <code>min</code> or
        <code>max</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="numberFieldControlled">
        <template #caption>
          Bind the value with <code class="inline-code">v-model</code>; it is
          <code class="inline-code">null</code> when the input is empty. Use
          <code class="inline-code">value-committed</code> for work that should wait until typing
          ends on blur or a step is done.
        </template>
        <NumberFieldControlled />
      </ComponentExample>

      <ComponentExample id="formatting" title="Formatting" :snippet="numberFieldFormat">
        <template #caption>
          Pass <code class="inline-code">Intl.NumberFormat</code> options to
          <code class="inline-code">format</code> and a <code class="inline-code">locale</code>
          to show currencies, percentages and units. Typed text is parsed back with the same rules.
        </template>
        <NumberFieldFormat />
      </ComponentExample>

      <ComponentExample id="steps" title="Steps and keyboard" :snippet="numberFieldStep">
        <template #caption>
          <code class="inline-code">step</code>, <code class="inline-code">small-step</code> and
          <code class="inline-code">large-step</code> set the increments for arrows, Alt and Shift.
          <code class="inline-code">snap-on-step</code> lands each step on a multiple of its size
          and <code class="inline-code">allow-wheel-scrub</code> lets the wheel change a focused
          input.
        </template>
        <NumberFieldStep />
      </ComponentExample>

      <ComponentExample id="states" title="Read-only and disabled" :snippet="numberFieldStates">
        <template #caption>
          A <code class="inline-code">read-only</code> field stays focusable and is submitted with
          its form; a <code class="inline-code">disabled</code> one is skipped entirely.
        </template>
        <NumberFieldStates />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="numberFieldForm">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the input gets its label, description
          and validation state. With <code class="inline-code">allow-out-of-range</code> a typed
          value above <code class="inline-code">max</code> is kept, so the range error can show. Try
          submitting 12.
        </template>
        <NumberFieldForm />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="numberFieldInDialog">
        <template #caption>
          The scrub area locks the pointer while you drag, and its cursor is portaled above the
          modal backdrop. Arrow keys step the value without reaching the dialog, and Escape still
          closes it.
        </template>
        <NumberFieldInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="NumberField" :parts="numberFieldApi" />
    </section>
  </DocPage>
</template>
