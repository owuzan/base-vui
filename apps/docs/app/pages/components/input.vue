<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import InputCancel from '~/components/demos/input/InputCancel.vue'
import inputCancel from '~/components/demos/input/InputCancel.vue?highlight'
import InputControlled from '~/components/demos/input/InputControlled.vue'
import inputControlled from '~/components/demos/input/InputControlled.vue?highlight'
import InputField from '~/components/demos/input/InputField.vue'
import inputField from '~/components/demos/input/InputField.vue?highlight'
import InputHero from '~/components/demos/input/InputHero.vue'
import inputHero from '~/components/demos/input/InputHero.vue?highlight'
import InputInDialog from '~/components/demos/input/InputInDialog.vue'
import inputInDialog from '~/components/demos/input/InputInDialog.vue?highlight'
import InputSearch from '~/components/demos/input/InputSearch.vue'
import inputSearch from '~/components/demos/input/InputSearch.vue?highlight'
import InputTextarea from '~/components/demos/input/InputTextarea.vue'
import inputTextarea from '~/components/demos/input/InputTextarea.vue?highlight'
import snippets from '~/snippets/input.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import inputApi from 'virtual:component-api/input'

const description = 'A native text input that tracks its state and works with Field and Form.'

useHead({ title: 'Input', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'reject-changes', label: 'Rejecting changes', depth: 3 as const },
  { id: 'adornments', label: 'Icons and buttons', depth: 3 as const },
  { id: 'textarea', label: 'Multi-line text', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Input" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/input`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/input`"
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
      <ComponentExample :snippet="inputHero">
        <InputHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Input ships in the main package as a single component.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Input renders one native <code>&lt;input&gt;</code> and passes every attribute through, so
        <code>type</code>, <code>placeholder</code>, <code>required</code> and the other native
        attributes work as usual. It is the same component as <code>Field.Control</code>: inside a
        <code>Field.Root</code> it picks up the label, description, name and validation of the
        field.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        It renders no styles. Target it with a class and the data attributes it sets:
        <code>data-disabled</code> always, and <code>data-focused</code>, <code>data-touched</code>,
        <code>data-dirty</code>, <code>data-filled</code>, <code>data-valid</code> and
        <code>data-invalid</code> while it is inside a field.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="inputControlled">
        <template #caption>
          Bind the value with <code class="inline-code">v-model</code> to derive other state from it
          as the user types. Use <code class="inline-code">default-value</code> instead when you
          only need the initial value.
        </template>
        <InputControlled />
      </ComponentExample>

      <ComponentExample id="reject-changes" title="Rejecting changes" :snippet="inputCancel">
        <template #caption>
          <code class="inline-code">@value-change</code> runs before the value updates. Call
          <code class="inline-code">details.cancel()</code> to keep the previous value, here for
          anything but up to five digits.
        </template>
        <InputCancel />
      </ComponentExample>

      <ComponentExample id="adornments" title="Icons and buttons" :snippet="inputSearch">
        <template #caption>
          Put the input in a styled wrapper with an icon and a clear button. The template ref on
          <code class="inline-code">Input</code> reaches the native element through
          <code class="inline-code">$el</code> to move focus back.
        </template>
        <InputSearch />
      </ComponentExample>

      <ComponentExample id="textarea" title="Multi-line text" :snippet="inputTextarea">
        <template #caption>
          <code class="inline-code">as="textarea"</code> renders a
          <code class="inline-code">&lt;textarea&gt;</code> with the same value handling and data
          attributes.
        </template>
        <InputTextarea />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="inputField">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the input is labelled, described and
          validated with native constraints plus a custom
          <code class="inline-code">validate</code> function. Try
          <code class="inline-code">admin</code>.
        </template>
        <InputField />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="inputInDialog">
        <template #caption>
          Each invite raises a toast that stays clickable while the modal dialog is open; Undo
          removes the address without closing the dialog.
        </template>
        <InputInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Input" :parts="inputApi" />
    </section>
  </DocPage>
</template>
