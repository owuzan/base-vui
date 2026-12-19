<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ScrollAreaBothScrollbars from '~/components/demos/scroll-area/ScrollAreaBothScrollbars.vue'
import scrollAreaBothScrollbars from '~/components/demos/scroll-area/ScrollAreaBothScrollbars.vue?highlight'
import ScrollAreaFade from '~/components/demos/scroll-area/ScrollAreaFade.vue'
import scrollAreaFade from '~/components/demos/scroll-area/ScrollAreaFade.vue?highlight'
import ScrollAreaHero from '~/components/demos/scroll-area/ScrollAreaHero.vue'
import scrollAreaHero from '~/components/demos/scroll-area/ScrollAreaHero.vue?highlight'
import ScrollAreaHorizontal from '~/components/demos/scroll-area/ScrollAreaHorizontal.vue'
import scrollAreaHorizontal from '~/components/demos/scroll-area/ScrollAreaHorizontal.vue?highlight'
import ScrollAreaInDialog from '~/components/demos/scroll-area/ScrollAreaInDialog.vue'
import scrollAreaInDialog from '~/components/demos/scroll-area/ScrollAreaInDialog.vue?highlight'
import ScrollAreaInPopover from '~/components/demos/scroll-area/ScrollAreaInPopover.vue'
import scrollAreaInPopover from '~/components/demos/scroll-area/ScrollAreaInPopover.vue?highlight'
import ScrollAreaOverflowEdges from '~/components/demos/scroll-area/ScrollAreaOverflowEdges.vue'
import scrollAreaOverflowEdges from '~/components/demos/scroll-area/ScrollAreaOverflowEdges.vue?highlight'
import snippets from '~/snippets/scroll-area.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import scrollAreaApi from 'virtual:component-api/scroll-area'

const description = 'A native scroll container with custom scrollbars.'

useHead({ title: 'Scroll Area', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'both-scrollbars', label: 'Both scrollbars', depth: 3 as const },
  { id: 'horizontal', label: 'Horizontal with scroll state', depth: 3 as const },
  { id: 'fade', label: 'Gradient scroll fade', depth: 3 as const },
  { id: 'overflow-edges', label: 'Overflow edges', depth: 3 as const },
  { id: 'popover', label: 'Inside a popover', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Scroll Area" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/scroll-area`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/scroll-area`"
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
      <ComponentExample :snippet="scrollAreaHero">
        <ScrollAreaHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Scroll Area ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The viewport scrolls natively, so wheel, touch, keyboard and find-in-page all keep working;
        only the browser scrollbar is hidden and replaced by the parts you style. Give the root a
        size, and wrap the content in <code>ScrollArea.Content</code> so the scrollbars follow
        changes to its size.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles beyond the positioning they need. The thumb sizes itself from the
        <code>--scroll-area-thumb-height</code> and <code>--scroll-area-thumb-width</code> variables
        its scrollbar sets. Style the scrollbar per <code>data-orientation</code>, and reveal it
        with <code>data-hovering</code> and <code>data-scrolling</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        The viewport exposes how far it can scroll toward each edge as
        <code>--scroll-area-overflow-y-start</code>, <code>--scroll-area-overflow-y-end</code> and
        their <code>x</code> counterparts. They do not inherit, so a child that reads them opts in:
      </p>
      <CodeBlock :snippet="snippets.inherit!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample
        id="both-scrollbars"
        title="Both scrollbars"
        :snippet="scrollAreaBothScrollbars"
      >
        <template #caption>
          Add a scrollbar per axis with <code class="inline-code">orientation</code>, and a
          <code class="inline-code">ScrollArea.Corner</code> so the two never overlap where they
          meet.
        </template>
        <ScrollAreaBothScrollbars />
      </ComponentExample>

      <ComponentExample
        id="horizontal"
        title="Horizontal with scroll state"
        :snippet="scrollAreaHorizontal"
      >
        <template #caption>
          The root's slot exposes the scroll state, such as
          <code class="inline-code">overflowXStart</code> and
          <code class="inline-code">overflowXEnd</code>, here used to disable the arrow buttons at
          either end. A template ref on the viewport scrolls it.
        </template>
        <ScrollAreaHorizontal />
      </ComponentExample>

      <ComponentExample id="fade" title="Gradient scroll fade" :snippet="scrollAreaFade">
        <template #caption>
          A mask built from <code class="inline-code">--scroll-area-overflow-y-start</code> and
          <code class="inline-code">--scroll-area-overflow-y-end</code> fades an edge in as soon as
          there is content past it. Give each variable a fallback so the server HTML is styled too.
        </template>
        <ScrollAreaFade />
      </ComponentExample>

      <ComponentExample
        id="overflow-edges"
        title="Overflow edges"
        :snippet="scrollAreaOverflowEdges"
      >
        <template #caption>
          <code class="inline-code">data-overflow-y-start</code> appears once the content is
          scrolled past <code class="inline-code">overflowEdgeThreshold</code>. With a threshold of
          120px, the Back to top button shows only after the first section.
        </template>
        <ScrollAreaOverflowEdges />
      </ComponentExample>

      <ComponentExample id="popover" title="Inside a popover" :snippet="scrollAreaInPopover">
        <template #caption>
          A scroll area in a portaled popup: cap the popup with
          <code class="inline-code">--available-height</code> and let the viewport take the space
          that is left. Scrolling stays inside the list and never closes the popover.
        </template>
        <ScrollAreaInPopover />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="scrollAreaInDialog">
        <template #caption>
          The dialog keeps its header and footer in place while the terms scroll. The viewport is
          focusable, so keyboard users can scroll it with the arrow keys, and a toast raised from
          the open dialog stays interactive above it.
        </template>
        <ScrollAreaInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="ScrollArea" :parts="scrollAreaApi" />
    </section>
  </DocPage>
</template>
