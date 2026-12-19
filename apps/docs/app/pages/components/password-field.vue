<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import PasswordFieldAnimatedIcon from '~/components/demos/password-field/PasswordFieldAnimatedIcon.vue'
import passwordFieldAnimatedIcon from '~/components/demos/password-field/PasswordFieldAnimatedIcon.vue?highlight'
import PasswordFieldControlled from '~/components/demos/password-field/PasswordFieldControlled.vue'
import passwordFieldControlled from '~/components/demos/password-field/PasswordFieldControlled.vue?highlight'
import PasswordFieldForm from '~/components/demos/password-field/PasswordFieldForm.vue'
import passwordFieldForm from '~/components/demos/password-field/PasswordFieldForm.vue?highlight'
import PasswordFieldHero from '~/components/demos/password-field/PasswordFieldHero.vue'
import passwordFieldHero from '~/components/demos/password-field/PasswordFieldHero.vue?highlight'
import PasswordFieldInDialog from '~/components/demos/password-field/PasswordFieldInDialog.vue'
import passwordFieldInDialog from '~/components/demos/password-field/PasswordFieldInDialog.vue?highlight'
import PasswordFieldRequirements from '~/components/demos/password-field/PasswordFieldRequirements.vue'
import passwordFieldRequirements from '~/components/demos/password-field/PasswordFieldRequirements.vue?highlight'
import snippets from '~/snippets/password-field.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import passwordFieldApi from 'virtual:component-api/password-field'

const description = 'A password input with a button to reveal or hide its value.'

useHead({ title: 'Password Field', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'animated-icon', label: 'Animated icon', depth: 3 as const },
  { id: 'form', label: 'Forms and validation', depth: 3 as const },
  { id: 'requirements', label: 'Password requirements', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Password Field" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/password-field`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/password-field`"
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
      <ComponentExample :snippet="passwordFieldHero">
        <PasswordFieldHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Password Field ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The input switches between <code>type="password"</code> and <code>type="text"</code>; the
        toggle reports its state with <code>aria-pressed</code> and points at the input with
        <code>aria-controls</code>. Submitting the form hides the password again, and resetting it
        restores the initial visibility. The input also hides the browser's own reveal button so
        only your toggle is shown.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Every part exposes <code>data-revealed</code>; the group and input
        also carry the field state attributes such as <code>data-focused</code>,
        <code>data-invalid</code> and <code>data-disabled</code>. Indicators with
        <code>match</code> mount and unmount with <code>data-starting-style</code> and
        <code>data-ending-style</code>, so icons can animate in and out.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="passwordFieldControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:revealed</code> to drive the visibility from your
          own state. Here one switch and both toggles share a single value.
        </template>
        <PasswordFieldControlled />
      </ComponentExample>

      <ComponentExample
        id="animated-icon"
        title="Animated icon"
        :snippet="passwordFieldAnimatedIcon"
      >
        <template #caption>
          Without <code class="inline-code">match</code> the indicator stays mounted, so a single
          icon can animate on <code class="inline-code">data-revealed</code>. The slash draws in and
          out with <code class="inline-code">stroke-dashoffset</code>.
        </template>
        <PasswordFieldAnimatedIcon />
      </ComponentExample>

      <ComponentExample id="form" title="Forms and validation" :snippet="passwordFieldForm">
        <template #caption>
          Inside <code class="inline-code">Field.Root</code> the input gets its label and validation
          state. Reveal the password and sign in: submitting hides it again, reported to
          <code class="inline-code">revealed-change</code> with the
          <code class="inline-code">form-submit</code> reason.
        </template>
        <PasswordFieldForm />
      </ComponentExample>

      <ComponentExample
        id="requirements"
        title="Password requirements"
        :snippet="passwordFieldRequirements"
      >
        <template #caption>
          A <code class="inline-code">validate</code> function on the field returns the unmet rules
          as you type, and <code class="inline-code">Field.Validity</code> renders them as a
          checklist and a strength meter.
        </template>
        <PasswordFieldRequirements />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="passwordFieldInDialog">
        <template #caption>
          Generate fills and reveals the new password through
          <code class="inline-code">v-model</code> and
          <code class="inline-code">v-model:revealed</code>, then shows a toast above the modal
          dialog. The toast stays interactive and dismissing it leaves the dialog open.
        </template>
        <PasswordFieldInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="PasswordField" :parts="passwordFieldApi" />
    </section>
  </DocPage>
</template>
