<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ToggleGroupControlled from '~/components/demos/toggle-group/ToggleGroupControlled.vue'
import toggleGroupControlled from '~/components/demos/toggle-group/ToggleGroupControlled.vue?highlight'
import ToggleGroupDisabled from '~/components/demos/toggle-group/ToggleGroupDisabled.vue'
import toggleGroupDisabled from '~/components/demos/toggle-group/ToggleGroupDisabled.vue?highlight'
import ToggleGroupHero from '~/components/demos/toggle-group/ToggleGroupHero.vue'
import toggleGroupHero from '~/components/demos/toggle-group/ToggleGroupHero.vue?highlight'
import ToggleGroupInDialog from '~/components/demos/toggle-group/ToggleGroupInDialog.vue'
import toggleGroupInDialog from '~/components/demos/toggle-group/ToggleGroupInDialog.vue?highlight'
import ToggleGroupMultiple from '~/components/demos/toggle-group/ToggleGroupMultiple.vue'
import toggleGroupMultiple from '~/components/demos/toggle-group/ToggleGroupMultiple.vue?highlight'
import ToggleGroupRequired from '~/components/demos/toggle-group/ToggleGroupRequired.vue'
import toggleGroupRequired from '~/components/demos/toggle-group/ToggleGroupRequired.vue?highlight'
import ToggleGroupVertical from '~/components/demos/toggle-group/ToggleGroupVertical.vue'
import toggleGroupVertical from '~/components/demos/toggle-group/ToggleGroupVertical.vue?highlight'
import snippets from '~/snippets/toggle-group.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import toggleGroupApi from 'virtual:component-api/toggle-group'

const description = 'Provides a shared state to a series of toggle buttons.'

useHead({ title: 'Toggle Group', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'multiple', label: 'Multiple', depth: 3 as const },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'required', label: 'Always one pressed', depth: 3 as const },
  { id: 'vertical', label: 'Vertical with tooltips', depth: 3 as const },
  { id: 'disabled', label: 'Disabled', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Toggle Group" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/toggle-group`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/toggle-group`"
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
      <ComponentExample :snippet="toggleGroupHero">
        <ToggleGroupHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        Toggle Group ships in the main package. Import it together with
        <NuxtLink to="/components/toggle"><code>Toggle</code></NuxtLink
        >, which renders each button.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Wrap toggles in a group and give each one a <code>value</code>. The group's value is an
        array of the pressed values, bound with <code>v-model</code>, and it moves focus between
        toggles with the arrow keys so the whole group is a single tab stop.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Neither part renders styles. Style the pressed state with <code>data-pressed</code> on each
        toggle, and the group with <code>data-orientation</code>, <code>data-disabled</code> and
        <code>data-multiple</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="multiple" title="Multiple" :snippet="toggleGroupMultiple">
        <template #caption>
          Add <code class="inline-code">multiple</code> to let more than one toggle be pressed at a
          time. The model holds every pressed value.
        </template>
        <ToggleGroupMultiple />
      </ComponentExample>

      <ComponentExample id="controlled" title="Controlled" :snippet="toggleGroupControlled">
        <template #caption>
          Bind <code class="inline-code">v-model</code> to read the pressed values and to change
          them from outside the group, here to filter a list and to clear the filters.
        </template>
        <ToggleGroupControlled />
      </ComponentExample>

      <ComponentExample id="required" title="Always one pressed" :snippet="toggleGroupRequired">
        <template #caption>
          A single-value group lets the pressed toggle be released, leaving the value empty. Call
          <code class="inline-code">details.cancel()</code> in
          <code class="inline-code">@value-change</code> to keep one option pressed.
        </template>
        <ToggleGroupRequired />
      </ComponentExample>

      <ComponentExample id="vertical" title="Vertical with tooltips" :snippet="toggleGroupVertical">
        <template #caption>
          With <code class="inline-code">orientation="vertical"</code> the up and down arrow keys
          move focus. Icon-only toggles take their name from
          <code class="inline-code">aria-label</code> and show it in a tooltip, composed with
          <code class="inline-code">Tooltip.Trigger as-child</code>.
        </template>
        <ToggleGroupVertical />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled" :snippet="toggleGroupDisabled">
        <template #caption>
          <code class="inline-code">disabled</code> on the group turns off every toggle; on a toggle
          it turns off only that one, and arrow keys skip it. Switch on automatic quality to disable
          the group.
        </template>
        <ToggleGroupDisabled />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="toggleGroupInDialog">
        <template #caption>
          Arrow keys stay inside each group while Tab moves between them and the dialog keeps focus
          trapped. Send a test to raise a toast while the modal is open; it stays interactive above
          the backdrop.
        </template>
        <ToggleGroupInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="ToggleGroup" :parts="toggleGroupApi" />
    </section>
  </DocPage>
</template>
