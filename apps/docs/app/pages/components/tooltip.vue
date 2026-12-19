<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import TooltipControlled from '~/components/demos/tooltip/TooltipControlled.vue'
import tooltipControlled from '~/components/demos/tooltip/TooltipControlled.vue?highlight'
import TooltipDelay from '~/components/demos/tooltip/TooltipDelay.vue'
import tooltipDelay from '~/components/demos/tooltip/TooltipDelay.vue?highlight'
import TooltipDetached from '~/components/demos/tooltip/TooltipDetached.vue'
import tooltipDetached from '~/components/demos/tooltip/TooltipDetached.vue?highlight'
import TooltipDisabled from '~/components/demos/tooltip/TooltipDisabled.vue'
import tooltipDisabled from '~/components/demos/tooltip/TooltipDisabled.vue?highlight'
import TooltipFollowCursor from '~/components/demos/tooltip/TooltipFollowCursor.vue'
import tooltipFollowCursor from '~/components/demos/tooltip/TooltipFollowCursor.vue?highlight'
import TooltipHero from '~/components/demos/tooltip/TooltipHero.vue'
import tooltipHero from '~/components/demos/tooltip/TooltipHero.vue?highlight'
import TooltipInDialog from '~/components/demos/tooltip/TooltipInDialog.vue'
import tooltipInDialog from '~/components/demos/tooltip/TooltipInDialog.vue?highlight'
import TooltipPlacement from '~/components/demos/tooltip/TooltipPlacement.vue'
import tooltipPlacement from '~/components/demos/tooltip/TooltipPlacement.vue?highlight'
import snippets from '~/snippets/tooltip.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import tooltipApi from 'virtual:component-api/tooltip'

const description = 'A short label that appears when an element is hovered or focused.'

useHead({ title: 'Tooltip', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'delay', label: 'Delays', depth: 3 as const },
  { id: 'placement', label: 'Placement', depth: 3 as const },
  { id: 'follow-cursor', label: 'Following the cursor', depth: 3 as const },
  { id: 'detached', label: 'Detached triggers', depth: 3 as const },
  { id: 'disabled-button', label: 'On a disabled button', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Tooltip" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/tooltip`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/tooltip`"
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
      <ComponentExample :snippet="tooltipHero">
        <TooltipHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Tooltip ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Wrap groups of tooltips in a <code>Tooltip.Provider</code> so that once one has opened, its
        neighbours open without waiting. Each <code>Tooltip.Root</code> owns one tooltip; a single
        root can also serve many triggers.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Tooltips are visual labels. They open on hover and keyboard focus, never on touch, so keep
        anything a user needs out of them and give icon buttons an <code>aria-label</code> that
        matches the tooltip text. For interactive or longer content, use a
        <NuxtLink to="/components/popover">Popover</NuxtLink> instead.
      </p>
      <p>
        Parts render no styles. Target them with classes, the data attributes they expose, such as
        <code>data-side</code>, <code>data-instant</code> and <code>data-starting-style</code>, and
        the CSS variables set on the positioner, such as <code>--transform-origin</code>. The arrow
        is placed along the edge for you; offset it with the side it points from.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="tooltipControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:open</code> to open the tooltip from your own code.
          Here a click keeps it open to confirm the copy, with
          <code class="inline-code">close-on-click</code> turned off.
        </template>
        <TooltipControlled />
      </ComponentExample>

      <ComponentExample id="delay" title="Delays" :snippet="tooltipDelay">
        <template #caption>
          A trigger waits 600 ms before opening and closes at once. Change that per trigger with
          <code class="inline-code">delay</code> and <code class="inline-code">close-delay</code>,
          or for a whole group on the <code class="inline-code">Tooltip.Provider</code>.
        </template>
        <TooltipDelay />
      </ComponentExample>

      <ComponentExample id="placement" title="Placement" :snippet="tooltipPlacement">
        <template #caption>
          Set <code class="inline-code">side</code>, <code class="inline-code">align</code> and
          their offsets on the positioner. The tooltip flips to the other side when it would not
          fit.
        </template>
        <TooltipPlacement />
      </ComponentExample>

      <ComponentExample
        id="follow-cursor"
        title="Following the cursor"
        :snippet="tooltipFollowCursor"
      >
        <template #caption>
          With <code class="inline-code">track-cursor-axis="x"</code> the tooltip follows the
          pointer along the trigger, useful for timelines and charts.
        </template>
        <TooltipFollowCursor />
      </ComponentExample>

      <ComponentExample id="detached" title="Detached triggers" :snippet="tooltipDetached">
        <template #caption>
          One root serves many triggers through a handle from
          <code class="inline-code">Tooltip.createHandle()</code>. Each trigger passes a
          <code class="inline-code">payload</code>,
          <code class="inline-code">Tooltip.Viewport</code> animates the content between them, and
          <code class="inline-code">handle.open(id)</code>
          opens it from anywhere.
        </template>
        <TooltipDetached />
      </ComponentExample>

      <ComponentExample
        id="disabled-button"
        title="On a disabled button"
        :snippet="tooltipDisabled"
      >
        <template #caption>
          A native disabled button cannot take focus, so keyboard users never see its tooltip.
          Render a <code class="inline-code">Button</code> with
          <code class="inline-code">focusable-when-disabled</code> so the tooltip can explain why it
          is disabled, and disable the tooltip once the button works.
        </template>
        <TooltipDisabled />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="tooltipInDialog">
        <template #caption>
          Tooltips join the dialog's layer: Escape closes the open tooltip first, and the dialog
          only on the next press. A tooltip on a menu trigger closes as the menu opens.
        </template>
        <TooltipInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Tooltip" :parts="tooltipApi" />
    </section>
  </DocPage>
</template>
