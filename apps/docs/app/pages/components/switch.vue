<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import SwitchConfirm from '~/components/demos/switch/SwitchConfirm.vue'
import switchConfirm from '~/components/demos/switch/SwitchConfirm.vue?highlight'
import SwitchControlled from '~/components/demos/switch/SwitchControlled.vue'
import switchControlled from '~/components/demos/switch/SwitchControlled.vue?highlight'
import SwitchField from '~/components/demos/switch/SwitchField.vue'
import switchField from '~/components/demos/switch/SwitchField.vue?highlight'
import SwitchFormData from '~/components/demos/switch/SwitchFormData.vue'
import switchFormData from '~/components/demos/switch/SwitchFormData.vue?highlight'
import SwitchHero from '~/components/demos/switch/SwitchHero.vue'
import switchHero from '~/components/demos/switch/SwitchHero.vue?highlight'
import SwitchInDialog from '~/components/demos/switch/SwitchInDialog.vue'
import switchInDialog from '~/components/demos/switch/SwitchInDialog.vue?highlight'
import SwitchNativeButton from '~/components/demos/switch/SwitchNativeButton.vue'
import switchNativeButton from '~/components/demos/switch/SwitchNativeButton.vue?highlight'
import SwitchStates from '~/components/demos/switch/SwitchStates.vue'
import switchStates from '~/components/demos/switch/SwitchStates.vue?highlight'
import SwitchThumbIcon from '~/components/demos/switch/SwitchThumbIcon.vue'
import switchThumbIcon from '~/components/demos/switch/SwitchThumbIcon.vue?highlight'
import snippets from '~/snippets/switch.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import switchApi from 'virtual:component-api/switch'

const description = 'A control that turns a setting on or off right away.'

useHead({ title: 'Switch', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'states', label: 'Disabled and read-only', depth: 3 as const },
  { id: 'thumb-content', label: 'Content in the thumb', depth: 3 as const },
  { id: 'native-button', label: 'Rendering as a native button', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'form-data', label: 'Submitted values', depth: 3 as const },
  { id: 'confirm', label: 'Confirming a change', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Switch" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/switch`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/switch`"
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
      <ComponentExample :snippet="switchHero">
        <SwitchHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Switch ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The root renders a <code>&lt;span role="switch"&gt;</code> and a visually hidden
        <code>&lt;input type="checkbox"&gt;</code> next to it, which takes part in forms and native
        labels. Give every switch an accessible name: wrap it in a <code>&lt;label&gt;</code>, or
        use <code>Field.Label</code> inside a <code>Field.Root</code>. Space and Enter toggle it.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. The root and the thumb both carry <code>data-checked</code>,
        <code>data-unchecked</code>, <code>data-disabled</code>, <code>data-readonly</code> and
        <code>data-required</code>, plus the field states such as <code>data-invalid</code> and
        <code>data-focused</code>, so the thumb can move on its own selector.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="switchControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:checked</code> to own the state, so other parts of
          the page can read and change it. Use <code class="inline-code">default-checked</code> when
          the switch can keep its own state.
        </template>
        <SwitchControlled />
      </ComponentExample>

      <ComponentExample id="states" title="Disabled and read-only" :snippet="switchStates">
        <template #caption>
          A <code class="inline-code">disabled</code> switch ignores input and is skipped by Tab. A
          <code class="inline-code">read-only</code> one stays focusable and announced, but its
          state cannot change.
        </template>
        <SwitchStates />
      </ComponentExample>

      <ComponentExample id="thumb-content" title="Content in the thumb" :snippet="switchThumbIcon">
        <template #caption>
          The thumb's slot receives the switch state, so it can render a different icon for each
          side. Both parts carry the same data attributes for styling.
        </template>
        <SwitchThumbIcon />
      </ComponentExample>

      <ComponentExample
        id="native-button"
        title="Rendering as a native button"
        :snippet="switchNativeButton"
      >
        <template #caption>
          Render the root as a <code class="inline-code">&lt;button&gt;</code> with
          <code class="inline-code">as="button"</code> and
          <code class="inline-code">native-button</code>. The
          <code class="inline-code">id</code> moves to the button, so a sibling
          <code class="inline-code">&lt;label for&gt;</code> points at it. Do not wrap a button in a
          label.
        </template>
        <SwitchNativeButton />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="switchField">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the switch takes its name, label,
          description and validation state from the field. A
          <code class="inline-code">required</code> switch must be on; save without it to see the
          error.
        </template>
        <SwitchField />
      </ComponentExample>

      <ComponentExample id="form-data" title="Submitted values" :snippet="switchFormData">
        <template #caption>
          In a native form a switch submits <code class="inline-code">value</code> when on (<code
            class="inline-code"
            >"on"</code
          >
          by default) and nothing when off. Set <code class="inline-code">unchecked-value</code> to
          submit a value for the off state too.
        </template>
        <SwitchFormData />
      </ComponentExample>

      <ComponentExample id="confirm" title="Confirming a change" :snippet="switchConfirm">
        <template #caption>
          Call <code class="inline-code">details.cancel()</code> in
          <code class="inline-code">@checked-change</code> to keep the current state. Here turning
          public access off asks for confirmation in an alert dialog first.
        </template>
        <SwitchConfirm />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="switchInDialog">
        <template #caption>
          Switches that save right away inside a modal dialog. Each change shows a toast with an
          undo action: the toast stays usable while the dialog is open, and pressing it does not
          close the dialog.
        </template>
        <SwitchInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Switch" :parts="switchApi" />
    </section>
  </DocPage>
</template>
