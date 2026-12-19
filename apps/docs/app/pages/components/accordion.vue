<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import AccordionControlled from '~/components/demos/accordion/AccordionControlled.vue'
import accordionControlled from '~/components/demos/accordion/AccordionControlled.vue?highlight'
import AccordionDisabled from '~/components/demos/accordion/AccordionDisabled.vue'
import accordionDisabled from '~/components/demos/accordion/AccordionDisabled.vue?highlight'
import AccordionHero from '~/components/demos/accordion/AccordionHero.vue'
import accordionHero from '~/components/demos/accordion/AccordionHero.vue?highlight'
import AccordionHiddenUntilFound from '~/components/demos/accordion/AccordionHiddenUntilFound.vue'
import accordionHiddenUntilFound from '~/components/demos/accordion/AccordionHiddenUntilFound.vue?highlight'
import AccordionInDialog from '~/components/demos/accordion/AccordionInDialog.vue'
import accordionInDialog from '~/components/demos/accordion/AccordionInDialog.vue?highlight'
import AccordionUnsavedChanges from '~/components/demos/accordion/AccordionUnsavedChanges.vue'
import accordionUnsavedChanges from '~/components/demos/accordion/AccordionUnsavedChanges.vue?highlight'
import snippets from '~/snippets/accordion.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import accordionApi from 'virtual:component-api/accordion'

const description = 'A set of collapsible panels with headings.'

useHead({ title: 'Accordion', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled, multiple open', depth: 3 as const },
  { id: 'disabled', label: 'Disabled items', depth: 3 as const },
  { id: 'hidden-until-found', label: 'Hidden until found', depth: 3 as const },
  { id: 'unsaved-changes', label: 'Canceling a change', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Accordion" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/accordion`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/accordion`"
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
      <ComponentExample :snippet="accordionHero">
        <AccordionHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Accordion ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Each item pairs a header and trigger with a panel. The trigger is a native button with
        <code>aria-expanded</code> and <code>aria-controls</code>, and the panel is a region
        labelled by it. Tab moves between triggers; Enter and Space toggle them.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Style the open state with <code>data-open</code> on items and panels
        and <code>data-panel-open</code> on the trigger. The panel sets
        <code>--accordion-panel-height</code> to its measured height while it opens or closes, and
        <code>data-starting-style</code> / <code>data-ending-style</code> at either end, so a height
        transition needs no JavaScript.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
      <p>
        The header renders an <code>h3</code>. Pick the level that fits the surrounding outline with
        <code>as</code>:
      </p>
      <CodeBlock :snippet="snippets.heading!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample
        id="controlled"
        title="Controlled, multiple open"
        :snippet="accordionControlled"
      >
        <template #caption>
          Bind the open items with <code class="inline-code">v-model</code>: an array of item
          values. With <code class="inline-code">multiple</code>, opening one item leaves the others
          open, so the buttons can expand or collapse everything at once.
        </template>
        <AccordionControlled />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled items" :snippet="accordionDisabled">
        <template #caption>
          A <code class="inline-code">disabled</code> item renders a disabled trigger that cannot be
          focused or toggled. Put <code class="inline-code">disabled</code> on the root to disable
          every item.
        </template>
        <AccordionDisabled />
      </ComponentExample>

      <ComponentExample
        id="hidden-until-found"
        title="Hidden until found"
        :snippet="accordionHiddenUntilFound"
      >
        <template #caption>
          With <code class="inline-code">hidden-until-found</code>, closed panels stay in the page
          as <code class="inline-code">hidden="until-found"</code>, so find in page can match their
          text and open them. Search this page for “restocking” to try it.
        </template>
        <AccordionHiddenUntilFound />
      </ComponentExample>

      <ComponentExample
        id="unsaved-changes"
        title="Canceling a change"
        :snippet="accordionUnsavedChanges"
      >
        <template #caption>
          Call <code class="inline-code">details.cancel()</code> in
          <code class="inline-code">@value-change</code> to keep the current value. Edit the name,
          then try to open another section.
        </template>
        <AccordionUnsavedChanges />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="accordionInDialog">
        <template #caption>
          Settings grouped in a scrolling dialog. The select popup inside a panel and the toasts
          from “Send test notification” sit above the modal: pressing Escape in the list or
          dismissing a toast leaves the dialog open.
        </template>
        <AccordionInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Accordion" :parts="accordionApi" />
    </section>
  </DocPage>
</template>
