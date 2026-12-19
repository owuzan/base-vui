<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import SeparatorHero from '~/components/demos/separator/SeparatorHero.vue'
import separatorHero from '~/components/demos/separator/SeparatorHero.vue?highlight'
import SeparatorInline from '~/components/demos/separator/SeparatorInline.vue'
import separatorInline from '~/components/demos/separator/SeparatorInline.vue?highlight'
import SeparatorInPopover from '~/components/demos/separator/SeparatorInPopover.vue'
import separatorInPopover from '~/components/demos/separator/SeparatorInPopover.vue?highlight'
import SeparatorLabeled from '~/components/demos/separator/SeparatorLabeled.vue'
import separatorLabeled from '~/components/demos/separator/SeparatorLabeled.vue?highlight'
import SeparatorVertical from '~/components/demos/separator/SeparatorVertical.vue'
import separatorVertical from '~/components/demos/separator/SeparatorVertical.vue?highlight'
import snippets from '~/snippets/separator.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import separatorApi from 'virtual:component-api/separator'

const description = 'A separator element accessible to screen readers.'

useHead({ title: 'Separator', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'vertical', label: 'Vertical', depth: 3 as const },
  { id: 'labeled', label: 'With a label', depth: 3 as const },
  { id: 'inline', label: 'Inline in text', depth: 3 as const },
  { id: 'popover', label: 'Inside a popover', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Separator" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/separator`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/separator`"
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
      <ComponentExample :snippet="separatorHero">
        <SeparatorHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Separator ships in the main package as a single component.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Separator renders a <code>&lt;div&gt;</code> with <code>role="separator"</code> and
        <code>aria-orientation</code>, so screen readers announce the boundary between two groups of
        content. It is not focusable and has no content of its own.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Separator renders no styles and has no size. Give it a background and use
        <code>data-orientation</code> to draw a horizontal or a vertical line with one class.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        Menus, selects, comboboxes, autocompletes and toolbars have their own
        <code>Separator</code> part with the same markup. Use it inside those components; in a
        toolbar it also defaults to the orientation opposite to the toolbar's.
      </p>
      <CodeBlock :snippet="snippets.parts!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="vertical" title="Vertical" :snippet="separatorVertical">
        <template #caption>
          With <code class="inline-code">orientation="vertical"</code> the separator sets
          <code class="inline-code">aria-orientation</code> and
          <code class="inline-code">data-orientation</code>; in a flex row it stretches to the full
          height of its neighbors.
        </template>
        <SeparatorVertical />
      </ComponentExample>

      <ComponentExample id="labeled" title="With a label" :snippet="separatorLabeled">
        <template #caption>
          A separator has no accessible content, so put the label next to it: two separators around
          an "or" divide the sign-in options while the text stays readable.
        </template>
        <SeparatorLabeled />
      </ComponentExample>

      <ComponentExample id="inline" title="Inline in text" :snippet="separatorInline">
        <template #caption>
          A <code class="inline-code">&lt;div&gt;</code> is not allowed inside a paragraph, so the
          byline renders its separators as spans with <code class="inline-code">as="span"</code>.
        </template>
        <SeparatorInline />
      </ComponentExample>

      <ComponentExample id="popover" title="Inside a popover" :snippet="separatorInPopover">
        <template #caption>
          Separators split the sections of a portaled popup the same way they do on the page. Here
          they divide the cart items from the title and the totals.
        </template>
        <SeparatorInPopover />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Separator" :parts="separatorApi" />
    </section>
  </DocPage>
</template>
