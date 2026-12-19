<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ToggleConfirm from '~/components/demos/toggle/ToggleConfirm.vue'
import toggleConfirm from '~/components/demos/toggle/ToggleConfirm.vue?highlight'
import ToggleControlled from '~/components/demos/toggle/ToggleControlled.vue'
import toggleControlled from '~/components/demos/toggle/ToggleControlled.vue?highlight'
import ToggleCustomElement from '~/components/demos/toggle/ToggleCustomElement.vue'
import toggleCustomElement from '~/components/demos/toggle/ToggleCustomElement.vue?highlight'
import ToggleDisabled from '~/components/demos/toggle/ToggleDisabled.vue'
import toggleDisabled from '~/components/demos/toggle/ToggleDisabled.vue?highlight'
import ToggleHero from '~/components/demos/toggle/ToggleHero.vue'
import toggleHero from '~/components/demos/toggle/ToggleHero.vue?highlight'
import ToggleInDialog from '~/components/demos/toggle/ToggleInDialog.vue'
import toggleInDialog from '~/components/demos/toggle/ToggleInDialog.vue?highlight'
import ToggleTooltips from '~/components/demos/toggle/ToggleTooltips.vue'
import toggleTooltips from '~/components/demos/toggle/ToggleTooltips.vue?highlight'
import snippets from '~/snippets/toggle.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import toggleApi from 'virtual:component-api/toggle'

const description = 'A two-state button that can be on or off.'

useHead({ title: 'Toggle', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'tooltips', label: 'Icon toggles with tooltips', depth: 3 as const },
  { id: 'disabled', label: 'Disabled', depth: 3 as const },
  { id: 'confirm', label: 'Confirm before pressing', depth: 3 as const },
  { id: 'custom-element', label: 'Custom element', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Toggle" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/toggle`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/toggle`"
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
      <ComponentExample :snippet="toggleHero">
        <ToggleHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Toggle ships in the main package as a single component.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Toggle renders a <code>&lt;button&gt;</code> with <code>aria-pressed</code>, so assistive
        technology announces it as on or off. Keep its accessible name the same in both states: the
        pressed state already says whether it is on. Toggle is not a form control; use a
        <NuxtLink to="/components/checkbox">Checkbox</NuxtLink> or a
        <NuxtLink to="/components/switch">Switch</NuxtLink> when the value has to be submitted with
        a form.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Toggle renders no styles. Style the pressed state with <code>data-pressed</code> and the
        disabled state with <code>data-disabled</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        A <code>@click</code> listener runs after the toggle has changed its state, so it cannot
        stop the change. Call <code>details.cancel()</code> in <code>@pressed-change</code> instead,
        or merge your handler in a component passed to <code>as</code> and call
        <code>preventBaseUIHandler()</code>, as described in
        <NuxtLink to="/utilities/merge-props#preventing-base-ui-handlers"
          ><code>mergeProps</code></NuxtLink
        >.
      </p>
      <p>
        The default slot receives the <code>pressed</code> and <code>disabled</code> state, which is
        handy for swapping an icon when the toggle is pressed.
      </p>
      <CodeBlock :snippet="snippets.slot!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="toggleControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:pressed</code> to read the state elsewhere, here to
          update the call preview. The labels stay fixed while the icons follow the state.
        </template>
        <ToggleControlled />
      </ComponentExample>

      <ComponentExample id="tooltips" title="Icon toggles with tooltips" :snippet="toggleTooltips">
        <template #caption>
          Icon-only toggles take their name from <code class="inline-code">aria-label</code> and
          show it in a tooltip, composed with
          <code class="inline-code">Tooltip.Trigger as-child</code>. Each toggle is independent; use
          a Toggle Group when only one may be pressed.
        </template>
        <ToggleTooltips />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled" :snippet="toggleDisabled">
        <template #caption>
          <code class="inline-code">disabled</code> blocks presses and sets
          <code class="inline-code">data-disabled</code>. Here the remaining pin toggles turn off
          once three projects are pinned.
        </template>
        <ToggleDisabled />
      </ComponentExample>

      <ComponentExample id="confirm" title="Confirm before pressing" :snippet="toggleConfirm">
        <template #caption>
          Call <code class="inline-code">details.cancel()</code> in
          <code class="inline-code">@pressed-change</code> to keep the current state. The toggle
          asks for confirmation in an Alert Dialog and only turns on when it is accepted.
        </template>
        <ToggleConfirm />
      </ComponentExample>

      <ComponentExample id="custom-element" title="Custom element" :snippet="toggleCustomElement">
        <template #caption>
          A <code class="inline-code">&lt;button&gt;</code> may only hold inline content, so these
          cards render a <code class="inline-code">div</code> with
          <code class="inline-code">as="div"</code> and
          <code class="inline-code">:native-button="false"</code>, which adds the button role, focus
          and Enter and Space handling.
        </template>
        <ToggleCustomElement />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="toggleInDialog">
        <template #caption>
          Toggles and their tooltips work inside a modal dialog, and Escape closes the dialog. Save
          a draft to raise a toast while the dialog is open; it stays interactive above the
          backdrop.
        </template>
        <ToggleInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Toggle" :parts="toggleApi" />
    </section>
  </DocPage>
</template>
