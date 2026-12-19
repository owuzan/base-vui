<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ButtonCustomElement from '~/components/demos/button/ButtonCustomElement.vue'
import buttonCustomElement from '~/components/demos/button/ButtonCustomElement.vue?highlight'
import ButtonDisabled from '~/components/demos/button/ButtonDisabled.vue'
import buttonDisabled from '~/components/demos/button/ButtonDisabled.vue?highlight'
import ButtonHero from '~/components/demos/button/ButtonHero.vue'
import buttonHero from '~/components/demos/button/ButtonHero.vue?highlight'
import ButtonInDialog from '~/components/demos/button/ButtonInDialog.vue'
import buttonInDialog from '~/components/demos/button/ButtonInDialog.vue?highlight'
import ButtonLoading from '~/components/demos/button/ButtonLoading.vue'
import buttonLoading from '~/components/demos/button/ButtonLoading.vue?highlight'
import snippets from '~/snippets/button.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import buttonApi from 'virtual:component-api/button'

const description =
  'A button that can be rendered as another element and stay focusable while disabled.'

useHead({ title: 'Button', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'loading', label: 'Loading states', depth: 3 as const },
  { id: 'disabled', label: 'Disabled', depth: 3 as const },
  { id: 'custom-element', label: 'Rendering another element', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Button" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/button`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/button`"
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
      <ComponentExample :snippet="buttonHero">
        <ButtonHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Button ships in the main package as a single component.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        <code>Button</code> renders a <code>&lt;button type="button"&gt;</code>, so it never submits
        a form by accident; pass <code>type="submit"</code> when it should. Attributes, classes and
        listeners go straight to the element, and the default slot receives the
        <code>disabled</code> state.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        It renders no styles. Target it with a class and the <code>data-disabled</code> attribute,
        which is set whether or not the button stays focusable.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        A <code>@click</code> listener runs after the button's own handlers. While the button is
        disabled they stop the event, so your listener does not run. To run before them or skip them
        with <code>preventBaseUIHandler()</code>, merge your handler in a component passed to
        <code>as</code>, as described in
        <NuxtLink to="/utilities/merge-props#preventing-base-ui-handlers"
          ><code>mergeProps</code></NuxtLink
        >.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="loading" title="Loading states" :snippet="buttonLoading">
        <template #caption>
          With <code class="inline-code">focusable-when-disabled</code>, a button that disables
          itself while a request runs keeps focus and is announced as disabled. Clicks, Enter and
          form submission are blocked until it is enabled again.
        </template>
        <ButtonLoading />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled" :snippet="buttonDisabled">
        <template #caption>
          A plain <code class="inline-code">disabled</code> button leaves the tab order. Add
          <code class="inline-code">focusable-when-disabled</code> to keep it reachable, and read
          <code class="inline-code">disabled</code> from the slot to change its content.
        </template>
        <ButtonDisabled />
      </ComponentExample>

      <ComponentExample
        id="custom-element"
        title="Rendering another element"
        :snippet="buttonCustomElement"
      >
        <template #caption>
          Render a <code class="inline-code">div</code> with
          <code class="inline-code">as</code> when the content is not allowed inside a
          <code class="inline-code">button</code>, and set
          <code class="inline-code">:native-button="false"</code> so it gets
          <code class="inline-code">role="button"</code>, a tab stop and Enter and Space handling.
        </template>
        <ButtonCustomElement />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="buttonInDialog">
        <template #caption>
          The delete button stays focused inside the dialog while it works, and the dialog cannot be
          dismissed until it finishes. Toasts raised while the dialog is open stay on top and can be
          dismissed.
        </template>
        <ButtonInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Button" :parts="buttonApi" />
    </section>
  </DocPage>
</template>
