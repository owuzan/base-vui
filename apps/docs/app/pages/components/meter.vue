<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import MeterFormat from '~/components/demos/meter/MeterFormat.vue'
import meterFormat from '~/components/demos/meter/MeterFormat.vue?highlight'
import MeterHero from '~/components/demos/meter/MeterHero.vue'
import meterHero from '~/components/demos/meter/MeterHero.vue?highlight'
import MeterInDialog from '~/components/demos/meter/MeterInDialog.vue'
import meterInDialog from '~/components/demos/meter/MeterInDialog.vue?highlight'
import MeterPasswordStrength from '~/components/demos/meter/MeterPasswordStrength.vue'
import meterPasswordStrength from '~/components/demos/meter/MeterPasswordStrength.vue?highlight'
import MeterThresholds from '~/components/demos/meter/MeterThresholds.vue'
import meterThresholds from '~/components/demos/meter/MeterThresholds.vue?highlight'
import snippets from '~/snippets/meter.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import meterApi from 'virtual:component-api/meter'

const description = 'A graphical display of a numeric value within a known range.'

useHead({ title: 'Meter', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'formatting', label: 'Formatting values', depth: 3 as const },
  { id: 'thresholds', label: 'Thresholds', depth: 3 as const },
  { id: 'password-strength', label: 'Custom range and value text', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Meter" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/meter`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/meter`"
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
      <ComponentExample :snippet="meterHero">
        <MeterHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Meter ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Use a meter for a measurement that sits inside a known range, such as storage, quota or
        battery level. For the progress of a task that will finish, use
        <NuxtLink to="/components/progress">Progress</NuxtLink> instead. The root renders
        <code>role="meter"</code> with <code>aria-valuenow</code>, <code>aria-valuemin</code> and
        <code>aria-valuemax</code>, and the label names it.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles and expose no data attributes or CSS variables. The indicator sets
        its own <code>width</code> as a percentage of the range, so style the track as the full bar
        and give the indicator a background.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="formatting" title="Formatting values" :snippet="meterFormat">
        <template #caption>
          Without <code class="inline-code">format</code> the value reads as a percentage of the
          range. Pass <code class="inline-code">Intl.NumberFormatOptions</code> and a
          <code class="inline-code">locale</code> to show it as currency or units, and use the
          <code class="inline-code">Meter.Value</code> slot to add context.
        </template>
        <MeterFormat />
      </ComponentExample>

      <ComponentExample id="thresholds" title="Thresholds" :snippet="meterThresholds">
        <template #caption>
          Set your own attribute on the indicator, such as
          <code class="inline-code">data-level</code>, to change its color as usage climbs, and
          describe the level in <code class="inline-code">getAriaValueText</code> so it is not
          conveyed by color alone.
        </template>
        <MeterThresholds />
      </ComponentExample>

      <ComponentExample
        id="password-strength"
        title="Custom range and value text"
        :snippet="meterPasswordStrength"
      >
        <template #caption>
          A password strength score from 0 to 4 with <code class="inline-code">max</code>. The value
          slot shows a word instead of a number, and
          <code class="inline-code">getAriaValueText</code> announces the same word.
        </template>
        <MeterPasswordStrength />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="meterInDialog">
        <template #caption>
          Meters update as their value changes. Clearing the cache shrinks the totals and shows a
          toast above the modal dialog, which stays open.
        </template>
        <MeterInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Meter" :parts="meterApi" />
    </section>
  </DocPage>
</template>
