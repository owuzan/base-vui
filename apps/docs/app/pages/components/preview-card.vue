<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import PreviewCardAnimated from '~/components/demos/preview-card/PreviewCardAnimated.vue'
import previewCardAnimated from '~/components/demos/preview-card/PreviewCardAnimated.vue?highlight'
import PreviewCardControlled from '~/components/demos/preview-card/PreviewCardControlled.vue'
import previewCardControlled from '~/components/demos/preview-card/PreviewCardControlled.vue?highlight'
import PreviewCardDetachedTriggers from '~/components/demos/preview-card/PreviewCardDetachedTriggers.vue'
import previewCardDetachedTriggers from '~/components/demos/preview-card/PreviewCardDetachedTriggers.vue?highlight'
import PreviewCardHero from '~/components/demos/preview-card/PreviewCardHero.vue'
import previewCardHero from '~/components/demos/preview-card/PreviewCardHero.vue?highlight'
import PreviewCardInDialog from '~/components/demos/preview-card/PreviewCardInDialog.vue'
import previewCardInDialog from '~/components/demos/preview-card/PreviewCardInDialog.vue?highlight'
import PreviewCardWrapped from '~/components/demos/preview-card/PreviewCardWrapped.vue'
import previewCardWrapped from '~/components/demos/preview-card/PreviewCardWrapped.vue?highlight'
import snippets from '~/snippets/preview-card.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import previewCardApi from 'virtual:component-api/preview-card'

const description = 'A popup that shows a preview of a link when you hover or focus it.'

useHead({ title: 'Preview Card', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'state', label: 'Controlled state', depth: 3 as const },
  { id: 'detached-triggers', label: 'Detached triggers', depth: 3 as const },
  { id: 'animated', label: 'Animating between triggers', depth: 3 as const },
  { id: 'wrapped', label: 'Links that wrap', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
  { id: 'root-actions', label: 'Root actions', depth: 3 as const },
  { id: 'handle', label: 'Handle', depth: 3 as const },
]

const rootActions = [
  {
    name: 'close',
    type: '() => void',
    description: 'Closes the preview card with the `imperative-action` reason.',
  },
  {
    name: 'unmount',
    type: '() => void',
    description:
      'Unmounts a preview card whose close was held by `details.preventUnmountOnClose()`, for example after a custom exit animation.',
  },
]

const handleMembers = [
  {
    name: 'open',
    type: '(triggerId?: string | null) => void',
    description:
      'Opens the preview card anchored to the trigger with this id, or without a trigger when omitted. Throws when no trigger with that id uses the handle.',
  },
  { name: 'close', type: '() => void', description: 'Closes the preview card.' },
  {
    name: 'isOpen',
    type: 'boolean',
    description: 'Whether the preview card is open. `false` while no root uses the handle.',
  },
]
</script>

<template>
  <DocPage title="Preview Card" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/preview-card`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/preview-card`"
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
      <ComponentExample :snippet="previewCardHero">
        <PreviewCardHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Preview Card ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The trigger is a link. The card opens after the pointer rests on it or keyboard focus
        reaches it, stays open while the pointer moves onto the card, and closes when the pointer
        leaves, focus moves on, Escape is pressed or the page is pressed elsewhere.
      </p>
      <p>
        The card is a visual extra for sighted mouse and keyboard users: it is not announced to
        screen readers and touch input does not open it. Keep everything it shows on the page the
        link leads to. For interactive content use
        <NuxtLink to="/components/popover">Popover</NuxtLink>, and for a short label use
        <NuxtLink to="/components/tooltip">Tooltip</NuxtLink>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. The popup and arrow expose <code>data-side</code>,
        <code>data-align</code>, <code>data-starting-style</code> and
        <code>data-ending-style</code>; the popup also gets <code>data-instant</code> when it opens
        from keyboard focus or closes with Escape, so you can skip the animation. The trigger gets
        <code>data-popup-open</code> while its card is open. The positioner sets
        <code>--available-width</code>, <code>--available-height</code>,
        <code>--anchor-width</code> and <code>--transform-origin</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="state" title="Controlled state" :snippet="previewCardControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:open</code> and
          <code class="inline-code">v-model:trigger-id</code> to know which link the card is open
          on, or to open it on a specific trigger yourself. Each trigger needs an
          <code class="inline-code">id</code>.
        </template>
        <PreviewCardControlled />
      </ComponentExample>

      <ComponentExample
        id="detached-triggers"
        title="Detached triggers"
        :snippet="previewCardDetachedTriggers"
      >
        <template #caption>
          A handle from <code class="inline-code">PreviewCard.createHandle()</code> links triggers
          rendered anywhere to one root. Each trigger passes a
          <code class="inline-code">payload</code>, typed by the handle, that the root's slot reads.
        </template>
        <PreviewCardDetachedTriggers />
      </ComponentExample>

      <ComponentExample
        id="animated"
        title="Animating between triggers"
        :snippet="previewCardAnimated"
      >
        <template #caption>
          Moving to another trigger while the card is open moves the positioner and resizes the
          popup through <code class="inline-code">--popup-width</code> and
          <code class="inline-code">--popup-height</code>.
          <code class="inline-code">PreviewCard.Viewport</code> slides the old content out and the
          new one in, keyed on <code class="inline-code">data-activation-direction</code>.
        </template>
        <PreviewCardAnimated />
      </ComponentExample>

      <ComponentExample id="wrapped" title="Links that wrap" :snippet="previewCardWrapped">
        <template #caption>
          When a link breaks across lines, the card anchors to the line the pointer entered on
          rather than the whole box. <code class="inline-code">delay</code> and
          <code class="inline-code">close-delay</code> on the trigger shorten the waits here.
        </template>
        <PreviewCardWrapped />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="previewCardInDialog">
        <template #caption>
          Preview cards stack above a dialog. Escape closes the card first and leaves the dialog
          open; pressing Escape again closes the dialog.
        </template>
        <PreviewCardInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="PreviewCard" :parts="previewCardApi" />
      <div class="api preview-card-api">
        <section class="api-part" aria-labelledby="root-actions">
          <DocHeading id="root-actions" :level="3">Root actions</DocHeading>
          <p class="api-part-description">
            Exposed on a template ref of <code class="inline-code">PreviewCard.Root</code> and
            through its <code class="inline-code">actions-ref</code> prop.
          </p>
          <div class="props-table">
            <table>
              <caption class="sr-only">
                Root actions
              </caption>
              <thead>
                <tr>
                  <th scope="col" data-col="name">Member</th>
                  <th scope="col" data-col="type">Type</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in rootActions" :key="row.name">
                  <td>
                    <code class="props-name">{{ row.name }}</code>
                  </td>
                  <td>
                    <code class="props-type">{{ row.type }}</code>
                  </td>
                  <td class="props-description"><InlineMarkdown :text="row.description" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        <section class="api-part" aria-labelledby="handle">
          <DocHeading id="handle" :level="3">Handle</DocHeading>
          <p class="api-part-description">
            Returned by <code class="inline-code">PreviewCard.createHandle&lt;Payload&gt;()</code>.
            Pass it to the root and to detached triggers. Calls made while no root uses it are
            ignored.
          </p>
          <div class="props-table">
            <table>
              <caption class="sr-only">
                Handle members
              </caption>
              <thead>
                <tr>
                  <th scope="col" data-col="name">Member</th>
                  <th scope="col" data-col="type">Type</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in handleMembers" :key="row.name">
                  <td>
                    <code class="props-name">{{ row.name }}</code>
                  </td>
                  <td>
                    <code class="props-type">{{ row.type }}</code>
                  </td>
                  <td class="props-description"><InlineMarkdown :text="row.description" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  </DocPage>
</template>
