<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import FieldAsyncValidation from '~/components/demos/field/FieldAsyncValidation.vue'
import fieldAsyncValidation from '~/components/demos/field/FieldAsyncValidation.vue?highlight'
import FieldGroup from '~/components/demos/field/FieldGroup.vue'
import fieldGroup from '~/components/demos/field/FieldGroup.vue?highlight'
import FieldHero from '~/components/demos/field/FieldHero.vue'
import fieldHero from '~/components/demos/field/FieldHero.vue?highlight'
import FieldInDialog from '~/components/demos/field/FieldInDialog.vue'
import fieldInDialog from '~/components/demos/field/FieldInDialog.vue?highlight'
import FieldState from '~/components/demos/field/FieldState.vue'
import fieldState from '~/components/demos/field/FieldState.vue?highlight'
import FieldValidity from '~/components/demos/field/FieldValidity.vue'
import fieldValidity from '~/components/demos/field/FieldValidity.vue?highlight'
import snippets from '~/snippets/field.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import fieldApi from 'virtual:component-api/field'

const description =
  'Label, describe and validate a form control, with error messages that follow its state.'

useHead({ title: 'Field', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'state', label: 'Field state', depth: 3 as const },
  { id: 'async-validation', label: 'Custom and async validation', depth: 3 as const },
  { id: 'validity', label: 'Rendering validity', depth: 3 as const },
  { id: 'groups', label: 'Checkbox and radio groups', depth: 3 as const },
  { id: 'dialog', label: 'Server errors in a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Field" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/field`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/field`"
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
      <ComponentExample :snippet="fieldHero">
        <FieldHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Field ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        <code>Field.Root</code> wires its parts together: the label gets <code>for</code>, the
        control gets <code>aria-describedby</code> for the description and the visible errors, and
        every part carries the same state attributes.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Style the parts with <code>data-invalid</code>, <code>data-valid</code>,
        <code>data-dirty</code>, <code>data-touched</code>, <code>data-filled</code>,
        <code>data-focused</code> and <code>data-disabled</code>. <code>Field.Error</code> is only
        mounted while it applies and animates in and out with <code>data-starting-style</code> and
        <code>data-ending-style</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        <code>Field.Control</code> renders an <code>&lt;input&gt;</code>, but every base-vui input,
        such as <NuxtLink to="/components/checkbox">Checkbox</NuxtLink>,
        <NuxtLink to="/components/radio">Radio Group</NuxtLink>,
        <NuxtLink to="/components/select">Select</NuxtLink>,
        <NuxtLink to="/components/combobox">Combobox</NuxtLink> or
        <NuxtLink to="/components/number-field">Number Field</NuxtLink>, registers with the field it
        sits in. For a password input with a button that shows and hides it, use
        <NuxtLink to="/components/password-field">Password Field</NuxtLink>. Controls that are not
        labelable elements need a label with <code>:native-label="false"</code>.
      </p>
      <CodeBlock :snippet="snippets['other-controls']!" />
      <p>
        By default a field validates when its <code>Form</code> is submitted, then again on every
        change. Call <code>validate()</code> on the template ref of <code>Field.Root</code> to run
        it yourself.
      </p>
      <CodeBlock :snippet="snippets.actions!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="state" title="Field state" :snippet="fieldState">
        <template #caption>
          Bind the value with <code class="inline-code">v-model</code> and read the state from the
          scoped slot of <code class="inline-code">Field.Root</code>. Edit, focus and leave the
          input to see the flags change.
        </template>
        <FieldState />
      </ComponentExample>

      <ComponentExample
        id="async-validation"
        title="Custom and async validation"
        :snippet="fieldAsyncValidation"
      >
        <template #caption>
          <code class="inline-code">validate</code> can return a promise. With
          <code class="inline-code">validationMode="onChange"</code> and
          <code class="inline-code">validationDebounceTime</code> the check runs once you stop
          typing; a stale result never overwrites a newer one.
        </template>
        <FieldAsyncValidation />
      </ComponentExample>

      <ComponentExample id="validity" title="Rendering validity" :snippet="fieldValidity">
        <template #caption>
          <code class="inline-code">Field.Validity</code> hands its slot the validity flags, the
          errors and the validated value, here to tick off password rules as you type.
        </template>
        <FieldValidity />
      </ComponentExample>

      <ComponentExample id="groups" title="Checkbox and radio groups" :snippet="fieldGroup">
        <template #caption>
          Wrap each radio or checkbox in <code class="inline-code">Field.Item</code> to give it its
          own label and description, and disable single options. The group is labelled by the
          <code class="inline-code">Fieldset.Legend</code>.
        </template>
        <FieldGroup />
      </ComponentExample>

      <ComponentExample id="dialog" title="Server errors in a dialog" :snippet="fieldInDialog">
        <template #caption>
          Pass server errors to <code class="inline-code">Form</code> keyed by field name; the field
          shows them and clears them on the next edit. Invite ada@acme.dev to see one: the select
          inside the modal and the success toast both stay usable.
        </template>
        <FieldInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Field" :parts="fieldApi" />
    </section>
  </DocPage>
</template>
