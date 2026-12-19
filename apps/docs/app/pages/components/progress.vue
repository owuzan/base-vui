<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ProgressControlled from '~/components/demos/progress/ProgressControlled.vue'
import progressControlled from '~/components/demos/progress/ProgressControlled.vue?highlight'
import ProgressFormat from '~/components/demos/progress/ProgressFormat.vue'
import progressFormat from '~/components/demos/progress/ProgressFormat.vue?highlight'
import ProgressHero from '~/components/demos/progress/ProgressHero.vue'
import progressHero from '~/components/demos/progress/ProgressHero.vue?highlight'
import ProgressInDialog from '~/components/demos/progress/ProgressInDialog.vue'
import progressInDialog from '~/components/demos/progress/ProgressInDialog.vue?highlight'
import ProgressInToast from '~/components/demos/progress/ProgressInToast.vue'
import progressInToast from '~/components/demos/progress/ProgressInToast.vue?highlight'
import ProgressIndeterminate from '~/components/demos/progress/ProgressIndeterminate.vue'
import progressIndeterminate from '~/components/demos/progress/ProgressIndeterminate.vue?highlight'
import snippets from '~/snippets/progress.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import progressApi from 'virtual:component-api/progress'

const description = 'Displays the status of a task that takes a long time.'

useHead({ title: 'Progress', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'live', label: 'Live updates', depth: 3 as const },
  { id: 'indeterminate', label: 'Indeterminate', depth: 3 as const },
  { id: 'format', label: 'Custom range and value text', depth: 3 as const },
  { id: 'toast', label: 'Inside a toast', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Progress" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/progress`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/progress`"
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
      <ComponentExample :snippet="progressHero">
        <ProgressHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Progress ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        <code>Progress.Root</code> renders a <code>progressbar</code> with
        <code>aria-valuenow</code>, <code>aria-valuemin</code>, <code>aria-valuemax</code> and a
        readable <code>aria-valuetext</code>. <code>Progress.Label</code> names it; without a
        visible label, put <code>aria-label</code> on the root. Use Progress for a task that
        finishes, such as an upload. For a static measurement, such as disk usage, use
        <NuxtLink to="/components/meter">Meter</NuxtLink>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. The indicator gets its width as an inline percentage, so you only
        size and color the track and the indicator. Every part carries one of
        <code>data-progressing</code>, <code>data-complete</code> or
        <code>data-indeterminate</code>; the root and each part also pass that
        <code>status</code> to their default slot.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="live" title="Live updates" :snippet="progressControlled">
        <template #caption>
          Bind <code class="inline-code">value</code> to your own state and update it as the task
          runs. <code class="inline-code">null</code> marks the compression step as indeterminate,
          and the indicator turns green on <code class="inline-code">data-complete</code>.
        </template>
        <ProgressControlled />
      </ComponentExample>

      <ComponentExample id="indeterminate" title="Indeterminate" :snippet="progressIndeterminate">
        <template #caption>
          With <code class="inline-code">:value="null"</code> the bar has no
          <code class="inline-code">aria-valuenow</code> and the indicator no width, so the
          animation lives in your CSS under <code class="inline-code">data-indeterminate</code>.
        </template>
        <ProgressIndeterminate />
      </ComponentExample>

      <ComponentExample id="format" title="Custom range and value text" :snippet="progressFormat">
        <template #caption>
          <code class="inline-code">min</code> and <code class="inline-code">max</code> set the
          range. <code class="inline-code">format</code> takes
          <code class="inline-code">Intl.NumberFormat</code> options, the
          <code class="inline-code">Progress.Value</code> slot rewrites the visible text, and
          <code class="inline-code">get-aria-value-text</code> gives screen readers the same words.
        </template>
        <ProgressFormat />
      </ComponentExample>

      <ComponentExample id="toast" title="Inside a toast" :snippet="progressInToast">
        <template #caption>
          Keep the progress in the toast's <code class="inline-code">data</code> and update it with
          <code class="inline-code">toastManager.update()</code>. A
          <code class="inline-code">loading</code> toast never times out; switching it to
          <code class="inline-code">success</code> starts the timer.
        </template>
        <ProgressInToast />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="progressInDialog">
        <template #caption>
          The restore runs inside a modal dialog and announces itself with a toast that stays
          interactive while the modal is open. The disabled button keeps focus with
          <code class="inline-code">focusable-when-disabled</code>, so focus never falls out of the
          dialog.
        </template>
        <ProgressInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Progress" :parts="progressApi" />
    </section>
  </DocPage>
</template>
