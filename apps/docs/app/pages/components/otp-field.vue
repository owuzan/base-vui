<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import OTPFieldControlled from '~/components/demos/otp-field/OTPFieldControlled.vue'
import otpFieldControlled from '~/components/demos/otp-field/OTPFieldControlled.vue?highlight'
import OTPFieldForm from '~/components/demos/otp-field/OTPFieldForm.vue'
import otpFieldForm from '~/components/demos/otp-field/OTPFieldForm.vue?highlight'
import OTPFieldGrouped from '~/components/demos/otp-field/OTPFieldGrouped.vue'
import otpFieldGrouped from '~/components/demos/otp-field/OTPFieldGrouped.vue?highlight'
import OTPFieldHero from '~/components/demos/otp-field/OTPFieldHero.vue'
import otpFieldHero from '~/components/demos/otp-field/OTPFieldHero.vue?highlight'
import OTPFieldInDialog from '~/components/demos/otp-field/OTPFieldInDialog.vue'
import otpFieldInDialog from '~/components/demos/otp-field/OTPFieldInDialog.vue?highlight'
import OTPFieldMasked from '~/components/demos/otp-field/OTPFieldMasked.vue'
import otpFieldMasked from '~/components/demos/otp-field/OTPFieldMasked.vue?highlight'
import OTPFieldNormalize from '~/components/demos/otp-field/OTPFieldNormalize.vue'
import otpFieldNormalize from '~/components/demos/otp-field/OTPFieldNormalize.vue?highlight'
import snippets from '~/snippets/otp-field.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import otpFieldApi from 'virtual:component-api/otp-field'

const description =
  'A one-time code input split into single-character slots, with paste, autofill and keyboard navigation.'

useHead({ title: 'OTP Field', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled and completion', depth: 3 as const },
  { id: 'grouped', label: 'Grouped slots', depth: 3 as const },
  { id: 'normalization', label: 'Alphanumeric codes', depth: 3 as const },
  { id: 'masked', label: 'Masked entry', depth: 3 as const },
  { id: 'field', label: 'Forms and validation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="OTP Field" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/otp-field`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/otp-field`"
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
      <ComponentExample :snippet="otpFieldHero">
        <OTPFieldHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>OTP Field ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Set <code>length</code> on the root and render one <code>OTPField.Input</code> per
        character. Typing moves to the next slot, Backspace moves back, the arrow keys,
        <code>Home</code> and <code>End</code> move between slots, and a pasted or autofilled code
        fills every slot at once.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        The field needs an accessible name. A <code>&lt;label for&gt;</code> pointing at the root
        <code>id</code>, or <code>Field.Label</code>, names the group and the first slot. Give every
        other slot an <code>aria-label</code> such as “Character 2 of 4”, so screen readers announce
        where focus is.
      </p>
      <CodeBlock :snippet="snippets.labels!" />
      <p>
        Parts render no styles. Each slot carries <code>data-filled</code> when it holds a
        character, and the root state on every slot: <code>data-complete</code>,
        <code>data-focused</code>, <code>data-invalid</code>, <code>data-disabled</code> and
        <code>data-readonly</code>. Use <code>:focus</code> for the slot that has the caret.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample
        id="controlled"
        title="Controlled and completion"
        :snippet="otpFieldControlled"
      >
        <template #caption>
          Bind the code with <code class="inline-code">v-model</code> and verify it from
          <code class="inline-code">value-complete</code>, which fires once the last slot is filled.
          <code class="inline-code">read-only</code> keeps the code in place while it is checked.
        </template>
        <OTPFieldControlled />
      </ComponentExample>

      <ComponentExample id="grouped" title="Grouped slots" :snippet="otpFieldGrouped">
        <template #caption>
          Wrap slots in your own elements and put an
          <code class="inline-code">OTPField.Separator</code>
          between them. Focus and paste still flow across the groups.
        </template>
        <OTPFieldGrouped />
      </ComponentExample>

      <ComponentExample id="normalization" title="Alphanumeric codes" :snippet="otpFieldNormalize">
        <template #caption>
          <code class="inline-code">validation-type="alphanumeric"</code> accepts letters and
          numbers, <code class="inline-code">normalize-value</code> uppercases them, and
          <code class="inline-code">value-invalid</code> reports rejected input in a live region.
          Paste “ab-12 cd” to see both.
        </template>
        <OTPFieldNormalize />
      </ComponentExample>

      <ComponentExample id="masked" title="Masked entry" :snippet="otpFieldMasked">
        <template #caption>
          <code class="inline-code">mask</code> renders the slots as password inputs. Toggle it to
          let people check what they typed.
        </template>
        <OTPFieldMasked />
      </ComponentExample>

      <ComponentExample id="field" title="Forms and validation" :snippet="otpFieldForm">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the code is labelled, validated and
          submitted under the field name. <code class="inline-code">auto-submit</code> submits the
          form when the last digit is typed, and server errors come back through
          <code class="inline-code">Form</code> <code class="inline-code">errors</code>.
        </template>
        <OTPFieldForm />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="otpFieldInDialog">
        <template #caption>
          A verification step in a modal dialog. Resending the code shows a toast while the dialog
          stays open, and completing the code closes it.
        </template>
        <OTPFieldInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="OTPField" :parts="otpFieldApi" />
    </section>
  </DocPage>
</template>
