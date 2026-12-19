<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import RadioControlled from '~/components/demos/radio/RadioControlled.vue'
import radioControlled from '~/components/demos/radio/RadioControlled.vue?highlight'
import RadioDisabled from '~/components/demos/radio/RadioDisabled.vue'
import radioDisabled from '~/components/demos/radio/RadioDisabled.vue?highlight'
import RadioField from '~/components/demos/radio/RadioField.vue'
import radioField from '~/components/demos/radio/RadioField.vue?highlight'
import RadioHero from '~/components/demos/radio/RadioHero.vue'
import radioHero from '~/components/demos/radio/RadioHero.vue?highlight'
import RadioInDialog from '~/components/demos/radio/RadioInDialog.vue'
import radioInDialog from '~/components/demos/radio/RadioInDialog.vue?highlight'
import RadioNativeButton from '~/components/demos/radio/RadioNativeButton.vue'
import radioNativeButton from '~/components/demos/radio/RadioNativeButton.vue?highlight'
import RadioObjectValues from '~/components/demos/radio/RadioObjectValues.vue'
import radioObjectValues from '~/components/demos/radio/RadioObjectValues.vue?highlight'
import RadioScrollArea from '~/components/demos/radio/RadioScrollArea.vue'
import radioScrollArea from '~/components/demos/radio/RadioScrollArea.vue?highlight'
import snippets from '~/snippets/radio.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import radioApi from 'virtual:component-api/radio'
import radioGroupApi from 'virtual:component-api/radio-group'

const description = 'An easily stylable radio button, grouped by RadioGroup to pick one value.'

useHead({ title: 'Radio', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'object-values', label: 'Object values', depth: 3 as const },
  { id: 'disabled', label: 'Disabled and read-only', depth: 3 as const },
  { id: 'native-button', label: 'Native buttons', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'scroll-area', label: 'Long lists', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Radio" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/radio`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/radio-group`"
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
      <ComponentExample :snippet="radioHero">
        <RadioHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        Radio and RadioGroup ship in the main package. Import the <code>Radio</code> namespace and
        the <code>RadioGroup</code> component.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Put every <code>Radio.Root</code> inside a <code>RadioGroup</code>, which owns the checked
        value, submits it under its <code>name</code> and moves focus between radios with the arrow
        keys. Each radio needs an accessible name: wrap it in a <code>&lt;label&gt;</code>, or use
        <code>Field.Item</code> and <code>Field.Label</code>. Label the group itself with
        <code>aria-labelledby</code> or a <code>Fieldset.Legend</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Style the radio and its indicator with <code>data-checked</code>,
        <code>data-disabled</code> and <code>data-readonly</code>, the field states such as
        <code>data-invalid</code>, and animate the indicator with
        <code>data-starting-style</code> and <code>data-ending-style</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="radioControlled">
        <template #caption>
          Bind the checked value with <code class="inline-code">v-model</code> on the group. The
          radios here carry their own text, so they need no indicator or label.
        </template>
        <RadioControlled />
      </ComponentExample>

      <ComponentExample id="object-values" title="Object values" :snippet="radioObjectValues">
        <template #caption>
          A radio's <code class="inline-code">value</code> can be any value, compared by identity.
          Keep objects in a <code class="inline-code">shallowRef</code>: a deep
          <code class="inline-code">ref</code> wraps them in a proxy that no radio matches.
        </template>
        <RadioObjectValues />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled and read-only" :snippet="radioDisabled">
        <template #caption>
          Disabled radios are skipped by the arrow keys. A
          <code class="inline-code">read-only</code> group stays focusable and keeps its value.
        </template>
        <RadioDisabled />
      </ComponentExample>

      <ComponentExample id="native-button" title="Native buttons" :snippet="radioNativeButton">
        <template #caption>
          Render the radio as a <code class="inline-code">&lt;button&gt;</code> with
          <code class="inline-code">as="button"</code> and
          <code class="inline-code">native-button</code>. Its
          <code class="inline-code">id</code> then moves to the button, so a sibling
          <code class="inline-code">&lt;label for&gt;</code>
          can point at it.
        </template>
        <RadioNativeButton />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="radioField">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the group submits under the field's
          name and shows its validation state. <code class="inline-code">Field.Item</code> labels
          each radio. Submit without a choice to see the error.
        </template>
        <RadioField />
      </ComponentExample>

      <ComponentExample id="scroll-area" title="Long lists" :snippet="radioScrollArea">
        <template #caption>
          Put a long group in a <code class="inline-code">ScrollArea</code>. The arrow keys check
          the next radio and scroll it into view.
        </template>
        <RadioScrollArea />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="radioInDialog">
        <template #caption>
          The arrow keys stay inside the group and Escape closes the dialog. Saving shows a toast
          above the closing dialog.
        </template>
        <RadioInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="RadioGroup" :parts="radioGroupApi" />
      <ApiReference namespace="Radio" :parts="radioApi" />
    </section>
  </DocPage>
</template>
