<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import CollapsibleControlled from '~/components/demos/collapsible/CollapsibleControlled.vue'
import collapsibleControlled from '~/components/demos/collapsible/CollapsibleControlled.vue?highlight'
import CollapsibleDisabled from '~/components/demos/collapsible/CollapsibleDisabled.vue'
import collapsibleDisabled from '~/components/demos/collapsible/CollapsibleDisabled.vue?highlight'
import CollapsibleHero from '~/components/demos/collapsible/CollapsibleHero.vue'
import collapsibleHero from '~/components/demos/collapsible/CollapsibleHero.vue?highlight'
import CollapsibleHiddenUntilFound from '~/components/demos/collapsible/CollapsibleHiddenUntilFound.vue'
import collapsibleHiddenUntilFound from '~/components/demos/collapsible/CollapsibleHiddenUntilFound.vue?highlight'
import CollapsibleInDialog from '~/components/demos/collapsible/CollapsibleInDialog.vue'
import collapsibleInDialog from '~/components/demos/collapsible/CollapsibleInDialog.vue?highlight'
import CollapsibleNested from '~/components/demos/collapsible/CollapsibleNested.vue'
import collapsibleNested from '~/components/demos/collapsible/CollapsibleNested.vue?highlight'
import CollapsibleSidebar from '~/components/demos/collapsible/CollapsibleSidebar.vue'
import collapsibleSidebar from '~/components/demos/collapsible/CollapsibleSidebar.vue?highlight'
import snippets from '~/snippets/collapsible.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import collapsibleApi from 'virtual:component-api/collapsible'

const description = 'A panel whose content can be shown and hidden with a button.'

useHead({ title: 'Collapsible', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'nested', label: 'Nested collapsibles', depth: 3 as const },
  { id: 'horizontal', label: 'Animating the width', depth: 3 as const },
  { id: 'hidden-until-found', label: 'Hidden until found', depth: 3 as const },
  { id: 'disabled', label: 'Disabled', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Collapsible" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/collapsible`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/collapsible`"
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
      <ComponentExample :snippet="collapsibleHero">
        <CollapsibleHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Collapsible ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The trigger is a native button with <code>aria-expanded</code> and
        <code>aria-controls</code>; Enter and Space toggle it. The panel is removed from the DOM
        while closed, unless it has <code>keep-mounted</code> or <code>hidden-until-found</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Style the open state with <code>data-open</code> /
        <code>data-closed</code> on the root and panel and <code>data-panel-open</code> on the
        trigger. While it opens or closes, the panel sets
        <code>--collapsible-panel-height</code> and <code>--collapsible-panel-width</code> to its
        measured size and adds <code>data-starting-style</code> / <code>data-ending-style</code> at
        either end, so a size transition needs no JavaScript.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        Every part exposes its state through its default slot, for labels or icons that change with
        it:
      </p>
      <CodeBlock :snippet="snippets.state!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="collapsibleControlled">
        <template #caption>
          Bind the state with <code class="inline-code">v-model:open</code> so your code can open
          the panel too. Set the retention to 0, collapse the section and submit: the form opens it
          and focuses the invalid field.
        </template>
        <CollapsibleControlled />
      </ComponentExample>

      <ComponentExample id="nested" title="Nested collapsibles" :snippet="collapsibleNested">
        <template #caption>
          Each collapsible keeps its own state. <code class="inline-code">keep-mounted</code> on the
          outer panel keeps the inner ones, and which folders were open, while it is closed. The
          slot’s <code class="inline-code">open</code> swaps the folder icon.
        </template>
        <CollapsibleNested />
      </ComponentExample>

      <ComponentExample id="horizontal" title="Animating the width" :snippet="collapsibleSidebar">
        <template #caption>
          Transition <code class="inline-code">--collapsible-panel-width</code> instead of the
          height for a sidebar. The trigger can sit anywhere inside the root.
        </template>
        <CollapsibleSidebar />
      </ComponentExample>

      <ComponentExample
        id="hidden-until-found"
        title="Hidden until found"
        :snippet="collapsibleHiddenUntilFound"
      >
        <template #caption>
          With <code class="inline-code">hidden-until-found</code>, the closed panel stays in the
          page as <code class="inline-code">hidden="until-found"</code>, so find in page can match
          its text and open it. Search this page for “AAAA record” to try it.
        </template>
        <CollapsibleHiddenUntilFound />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled" :snippet="collapsibleDisabled">
        <template #caption>
          <code class="inline-code">disabled</code> on the root disables the trigger and adds
          <code class="inline-code">data-disabled</code> to every part.
        </template>
        <CollapsibleDisabled />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="collapsibleInDialog">
        <template #caption>
          Optional sections in a scrolling dialog. The select popup inside it and the toast from
          “Copy request” sit above the modal: picking an option, pressing Escape in the list or
          dismissing the toast leaves the dialog open.
        </template>
        <CollapsibleInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Collapsible" :parts="collapsibleApi" />
    </section>
  </DocPage>
</template>
