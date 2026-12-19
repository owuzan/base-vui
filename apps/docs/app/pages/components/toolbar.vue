<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ToolbarDisabled from '~/components/demos/toolbar/ToolbarDisabled.vue'
import toolbarDisabled from '~/components/demos/toolbar/ToolbarDisabled.vue?highlight'
import ToolbarHero from '~/components/demos/toolbar/ToolbarHero.vue'
import toolbarHero from '~/components/demos/toolbar/ToolbarHero.vue?highlight'
import ToolbarInDialog from '~/components/demos/toolbar/ToolbarInDialog.vue'
import toolbarInDialog from '~/components/demos/toolbar/ToolbarInDialog.vue?highlight'
import ToolbarMenu from '~/components/demos/toolbar/ToolbarMenu.vue'
import toolbarMenu from '~/components/demos/toolbar/ToolbarMenu.vue?highlight'
import ToolbarNumberField from '~/components/demos/toolbar/ToolbarNumberField.vue'
import toolbarNumberField from '~/components/demos/toolbar/ToolbarNumberField.vue?highlight'
import ToolbarSearch from '~/components/demos/toolbar/ToolbarSearch.vue'
import toolbarSearch from '~/components/demos/toolbar/ToolbarSearch.vue?highlight'
import ToolbarTooltips from '~/components/demos/toolbar/ToolbarTooltips.vue'
import toolbarTooltips from '~/components/demos/toolbar/ToolbarTooltips.vue?highlight'
import ToolbarVertical from '~/components/demos/toolbar/ToolbarVertical.vue'
import toolbarVertical from '~/components/demos/toolbar/ToolbarVertical.vue?highlight'
import snippets from '~/snippets/toolbar.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import toolbarApi from 'virtual:component-api/toolbar'

const description = 'A container for grouping a set of buttons and controls.'

useHead({ title: 'Toolbar', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'menu', label: 'With a menu', depth: 3 as const },
  { id: 'tooltips', label: 'With tooltips', depth: 3 as const },
  { id: 'text-input', label: 'Text input', depth: 3 as const },
  { id: 'number-field', label: 'Number field', depth: 3 as const },
  { id: 'disabled', label: 'Disabled items', depth: 3 as const },
  { id: 'vertical', label: 'Vertical orientation', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Toolbar" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/toolbar`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/toolbar`"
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
      <ComponentExample :snippet="toolbarHero">
        <ToolbarHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Toolbar ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The toolbar is a single tab stop: Tab moves into it, and the arrow keys move between its
        buttons, links and inputs, with <kbd class="kbd">Home</kbd> and
        <kbd class="kbd">End</kbd> jumping to the ends. Give it an <code>aria-label</code> that says
        what it acts on.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Every part carries <code>data-orientation</code>; buttons and inputs
        also expose <code>data-disabled</code> and <code>data-focusable</code>, and a separator is
        oriented across the toolbar unless you set its <code>orientation</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        Keep inputs to a minimum. In a horizontal toolbar the left and right arrow keys both move
        the caret and move focus, so use at most one input and place it last.
      </p>
      <p>
        Other components join the toolbar through <code>as-child</code>. A popup trigger (Menu,
        Select, Popover, Dialog...) goes inside <code>Toolbar.Button as-child</code>; set
        <code>disabled</code> on the toolbar button, not the trigger, so it stays in the keyboard
        order. A tooltip trigger goes the other way round and wraps the toolbar button, and a
        <code>NumberField.Input</code> goes inside <code>Toolbar.Input as-child</code>.
      </p>
      <CodeBlock :snippet="snippets.composition!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="menu" title="With a menu" :snippet="toolbarMenu">
        <template #caption>
          Wrap a <code class="inline-code">Menu.Trigger</code> in
          <code class="inline-code">Toolbar.Button as-child</code>. The trigger joins the arrow-key
          order, and the menu returns focus to it when it closes.
        </template>
        <ToolbarMenu />
      </ComponentExample>

      <ComponentExample id="tooltips" title="With tooltips" :snippet="toolbarTooltips">
        <template #caption>
          Icon-only buttons get a tooltip by wrapping them in
          <code class="inline-code">Tooltip.Trigger as-child</code>. Disabled buttons stay
          focusable, so Undo and Redo still explain themselves when there is nothing to do.
        </template>
        <ToolbarTooltips />
      </ComponentExample>

      <ComponentExample id="text-input" title="Text input" :snippet="toolbarSearch">
        <template #caption>
          <code class="inline-code">Toolbar.Input</code> takes a
          <code class="inline-code">v-model</code>. The arrow keys move the caret first and only
          leave the input at the edge of its text.
        </template>
        <ToolbarSearch />
      </ComponentExample>

      <ComponentExample id="number-field" title="Number field" :snippet="toolbarNumberField">
        <template #caption>
          Render a <code class="inline-code">NumberField.Input</code> through
          <code class="inline-code">Toolbar.Input as-child</code>. Up and down change the value,
          left and right move through the toolbar.
        </template>
        <ToolbarNumberField />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled items" :snippet="toolbarDisabled">
        <template #caption>
          <code class="inline-code">disabled</code> on a
          <code class="inline-code">Toolbar.Group</code> disables every item in it. Disabled items
          stay reachable unless <code class="inline-code">focusable-when-disabled</code> is false,
          as on Attach.
        </template>
        <ToolbarDisabled />
      </ComponentExample>

      <ComponentExample id="vertical" title="Vertical orientation" :snippet="toolbarVertical">
        <template #caption>
          With <code class="inline-code">orientation="vertical"</code> the up and down arrows move
          focus and separators turn horizontal. <code class="inline-code">loop-focus</code> is off,
          so focus stops at the ends.
        </template>
        <ToolbarVertical />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="toolbarInDialog">
        <template #caption>
          Menus, tooltips and a nested alert dialog opened from the toolbar stack above the dialog.
          Escape closes the topmost layer first, and toasts show while the dialog stays open.
        </template>
        <ToolbarInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Toolbar" :parts="toolbarApi" />
    </section>
  </DocPage>
</template>
