<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import FormActions from '~/components/demos/form/FormActions.vue'
import formActions from '~/components/demos/form/FormActions.vue?highlight'
import FormHero from '~/components/demos/form/FormHero.vue'
import formHero from '~/components/demos/form/FormHero.vue?highlight'
import FormInDialog from '~/components/demos/form/FormInDialog.vue'
import formInDialog from '~/components/demos/form/FormInDialog.vue?highlight'
import FormSchema from '~/components/demos/form/FormSchema.vue'
import formSchema from '~/components/demos/form/FormSchema.vue?highlight'
import FormSubmitValues from '~/components/demos/form/FormSubmitValues.vue'
import formSubmitValues from '~/components/demos/form/FormSubmitValues.vue?highlight'
import FormValidationMode from '~/components/demos/form/FormValidationMode.vue'
import formValidationMode from '~/components/demos/form/FormValidationMode.vue?highlight'
import snippets from '~/snippets/form.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import formApi from 'virtual:component-api/form'

const description =
  'A native form element that validates its fields together and shows errors from a server.'

useHead({ title: 'Form', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'submit-values', label: 'Submit values as an object', depth: 3 as const },
  { id: 'schema', label: 'Schema validation', depth: 3 as const },
  { id: 'validation-mode', label: 'Validate while typing', depth: 3 as const },
  { id: 'validate', label: 'Validate programmatically', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Form" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/form`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/form`"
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
      <ComponentExample :snippet="formHero">
        <FormHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        Form ships in the main package. Import it together with
        <NuxtLink to="/components/field">Field</NuxtLink>, which builds its fields.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Wrap <code>Field.Root</code> parts in a <code>Form</code>. Each field registers itself under
        its <code>name</code>. On submit the form validates every field, blocks the submit and
        focuses the first invalid control; after the first attempt, fields revalidate as they
        change.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        The form renders no styles and has no state of its own. Style the fields through the data
        attributes they share, such as <code>data-invalid</code>, <code>data-dirty</code>,
        <code>data-touched</code> and <code>data-filled</code>, and animate errors with
        <code>data-starting-style</code> and <code>data-ending-style</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        To show errors from a server, pass them through <code>errors</code>, keyed by field name.
        After a submit the first field with a new error takes focus, and an error clears as soon as
        its field changes.
      </p>
      <CodeBlock :snippet="snippets.errors!" />
      <p>
        Read the values with <code>onFormSubmit</code>. Bind it as
        <code>:on-form-submit</code> rather than <code>@form-submit</code> so TypeScript infers the
        type of the values from your handler.
      </p>
      <p>
        These are the controls' own values, which can differ from what a native submit sends. A
        Select or Combobox with object items gives the selected item itself, while the native form
        data holds the string from <code>itemToStringValue</code>. A Checkbox or Switch gives
        <code>true</code> or <code>false</code>; its <code>uncheckedValue</code> only changes what a
        native submit sends when it is unchecked.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample
        id="submit-values"
        title="Submit values as an object"
        :snippet="formSubmitValues"
      >
        <template #caption>
          <code class="inline-code">onFormSubmit</code> receives the values of every named field,
          including custom controls like Select, and prevents the native submit. Map them to the
          shape your API expects.
        </template>
        <FormSubmitValues />
      </ComponentExample>

      <ComponentExample id="schema" title="Schema validation" :snippet="formSchema">
        <template #caption>
          Run a schema, such as Zod or Valibot, on the submitted values and pass its field errors to
          <code class="inline-code">errors</code>. Submit empty, then with a negative age.
        </template>
        <FormSchema />
      </ComponentExample>

      <ComponentExample
        id="validation-mode"
        title="Validate while typing"
        :snippet="formValidationMode"
      >
        <template #caption>
          <code class="inline-code">validation-mode="onChange"</code> validates as you type; a field
          can override it, like the confirmation that waits for blur. Validators may be async and
          receive all form values. Try <code class="inline-code">admin</code>.
        </template>
        <FormValidationMode />
      </ComponentExample>

      <ComponentExample id="validate" title="Validate programmatically" :snippet="formActions">
        <template #caption>
          The template ref exposes <code class="inline-code">validate()</code>, which checks every
          field, or a single one when you pass its name, without submitting.
        </template>
        <FormActions />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="formInDialog">
        <template #caption>
          A form inside a modal dialog, with a Select portaled out of it and a toast for each sent
          invite. Choosing a role never closes the dialog, and the toasts stay interactive while it
          is open. Invite <code class="inline-code">ada@acme.dev</code> to see a server error.
        </template>
        <FormInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Form" :parts="formApi" />
    </section>
  </DocPage>
</template>
