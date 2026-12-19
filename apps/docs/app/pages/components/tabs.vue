<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import TabsAnimated from '~/components/demos/tabs/TabsAnimated.vue'
import tabsAnimated from '~/components/demos/tabs/TabsAnimated.vue?highlight'
import TabsControlled from '~/components/demos/tabs/TabsControlled.vue'
import tabsControlled from '~/components/demos/tabs/TabsControlled.vue?highlight'
import TabsHero from '~/components/demos/tabs/TabsHero.vue'
import tabsHero from '~/components/demos/tabs/TabsHero.vue?highlight'
import TabsIconTooltips from '~/components/demos/tabs/TabsIconTooltips.vue'
import tabsIconTooltips from '~/components/demos/tabs/TabsIconTooltips.vue?highlight'
import TabsInDialog from '~/components/demos/tabs/TabsInDialog.vue'
import tabsInDialog from '~/components/demos/tabs/TabsInDialog.vue?highlight'
import TabsKeepMounted from '~/components/demos/tabs/TabsKeepMounted.vue'
import tabsKeepMounted from '~/components/demos/tabs/TabsKeepMounted.vue?highlight'
import TabsOverflow from '~/components/demos/tabs/TabsOverflow.vue'
import tabsOverflow from '~/components/demos/tabs/TabsOverflow.vue?highlight'
import TabsVertical from '~/components/demos/tabs/TabsVertical.vue'
import tabsVertical from '~/components/demos/tabs/TabsVertical.vue?highlight'
import snippets from '~/snippets/tabs.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import tabsApi from 'virtual:component-api/tabs'

const description = 'Toggle between related panels on the same page.'

useHead({ title: 'Tabs', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'vertical', label: 'Vertical and disabled tabs', depth: 3 as const },
  { id: 'overflow', label: 'Scrolling tab list', depth: 3 as const },
  { id: 'animated', label: 'Animated panels', depth: 3 as const },
  { id: 'keep-mounted', label: 'Keep panels mounted', depth: 3 as const },
  { id: 'tooltips', label: 'Icon tabs with tooltips', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Tabs" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/tabs`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/tabs`"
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
      <ComponentExample :snippet="tabsHero">
        <TabsHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Tabs ship in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Give each <code>Tabs.Tab</code> and its <code>Tabs.Panel</code> the same <code>value</code>.
        The first tab is active by default, or pass <code>default-value</code>, or bind
        <code>v-model</code>. Arrow keys move focus between tabs, and Enter or Space activates the
        focused one.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. The active tab has <code>data-active</code> and
        <code>aria-selected="true"</code>, hidden panels have <code>data-hidden</code>, and every
        part carries <code>data-orientation</code> and <code>data-activation-direction</code>. The
        indicator exposes the active tab's box as <code>--active-tab-left</code>,
        <code>--active-tab-top</code>, <code>--active-tab-width</code> and
        <code>--active-tab-height</code>, relative to the list.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        The indicator is measured after hydration. Set <code>render-before-hydration</code> on it,
        as the demo above does, to position it from the server HTML with a small inline script, so
        it is visible on first paint.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="tabsControlled">
        <template #caption>
          Bind <code class="inline-code">v-model</code> to read the active tab or change it from
          outside, here with the Back and Continue buttons of a checkout.
        </template>
        <TabsControlled />
      </ComponentExample>

      <ComponentExample id="vertical" title="Vertical and disabled tabs" :snippet="tabsVertical">
        <template #caption>
          With <code class="inline-code">orientation="vertical"</code> the up and down arrows move
          between tabs, and <code class="inline-code">activate-on-focus</code> shows each panel as
          soon as its tab is focused. A <code class="inline-code">disabled</code> tab stays
          reachable with the keyboard but never activates.
        </template>
        <TabsVertical />
      </ComponentExample>

      <ComponentExample id="overflow" title="Scrolling tab list" :snippet="tabsOverflow">
        <template #caption>
          Wrap the list in a <code class="inline-code">ScrollArea</code> when there are more tabs
          than fit. The indicator is measured within the list, so it keeps up while the list
          scrolls, and focusing a tab scrolls it into view.
        </template>
        <TabsOverflow />
      </ComponentExample>

      <ComponentExample id="animated" title="Animated panels" :snippet="tabsAnimated">
        <template #caption>
          Panels get <code class="inline-code">data-starting-style</code> and
          <code class="inline-code">data-ending-style</code> while they enter and leave. Combined
          with <code class="inline-code">data-activation-direction</code> they slide in from the
          side of the tab that was pressed.
        </template>
        <TabsAnimated />
      </ComponentExample>

      <ComponentExample id="keep-mounted" title="Keep panels mounted" :snippet="tabsKeepMounted">
        <template #caption>
          Inactive panels are unmounted by default. With
          <code class="inline-code">keep-mounted</code> they stay in the DOM, hidden, so each log
          keeps its scroll position when you switch back.
        </template>
        <TabsKeepMounted />
      </ComponentExample>

      <ComponentExample id="tooltips" title="Icon tabs with tooltips" :snippet="tabsIconTooltips">
        <template #caption>
          Icon-only tabs need an <code class="inline-code">aria-label</code>. Wrap each one in
          <code class="inline-code">Tooltip.Trigger as-child</code> to show the label on hover and
          keyboard focus without adding an element.
        </template>
        <TabsIconTooltips />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="tabsInDialog">
        <template #caption>
          Popups in a panel stay part of the dialog's layer: choosing a region or pressing Escape in
          the list closes only the select, and the dialog stays on the same tab.
        </template>
        <TabsInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Tabs" :parts="tabsApi" />
    </section>
  </DocPage>
</template>
