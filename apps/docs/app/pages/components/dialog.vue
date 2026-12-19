<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import DialogCloseConfirmation from '~/components/demos/dialog/DialogCloseConfirmation.vue'
import dialogCloseConfirmation from '~/components/demos/dialog/DialogCloseConfirmation.vue?highlight'
import DialogControlled from '~/components/demos/dialog/DialogControlled.vue'
import dialogControlled from '~/components/demos/dialog/DialogControlled.vue?highlight'
import DialogDetachedTriggers from '~/components/demos/dialog/DialogDetachedTriggers.vue'
import dialogDetachedTriggers from '~/components/demos/dialog/DialogDetachedTriggers.vue?highlight'
import DialogFocus from '~/components/demos/dialog/DialogFocus.vue'
import dialogFocus from '~/components/demos/dialog/DialogFocus.vue?highlight'
import DialogFromMenu from '~/components/demos/dialog/DialogFromMenu.vue'
import dialogFromMenu from '~/components/demos/dialog/DialogFromMenu.vue?highlight'
import DialogHero from '~/components/demos/dialog/DialogHero.vue'
import dialogHero from '~/components/demos/dialog/DialogHero.vue?highlight'
import DialogNested from '~/components/demos/dialog/DialogNested.vue'
import dialogNested from '~/components/demos/dialog/DialogNested.vue?highlight'
import DialogScrollable from '~/components/demos/dialog/DialogScrollable.vue'
import dialogScrollable from '~/components/demos/dialog/DialogScrollable.vue?highlight'
import snippets from '~/snippets/dialog.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import dialogApi from 'virtual:component-api/dialog'

const description = 'A popup that opens on top of the page and takes focus until it is dismissed.'

useHead({ title: 'Dialog', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'state', label: 'Controlled state', depth: 3 as const },
  { id: 'nested', label: 'Nested dialogs', depth: 3 as const },
  { id: 'close-confirmation', label: 'Close confirmation', depth: 3 as const },
  { id: 'from-menu', label: 'Open from a menu', depth: 3 as const },
  { id: 'scrolling', label: 'Scrolling content', depth: 3 as const },
  { id: 'detached-triggers', label: 'Detached triggers', depth: 3 as const },
  { id: 'focus', label: 'Focus management', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
  { id: 'root-actions', label: 'Root actions', depth: 3 as const },
  { id: 'handle', label: 'Handle', depth: 3 as const },
]

const rootActions = [
  {
    name: 'close',
    type: '() => void',
    description: 'Closes the dialog with the `imperative-action` reason.',
  },
  {
    name: 'unmount',
    type: '() => void',
    description:
      'Unmounts a dialog whose close was held by `details.preventUnmountOnClose()`, for example after a custom exit animation.',
  },
]

const handleMembers = [
  {
    name: 'open',
    type: '(triggerId: string | null) => void',
    description:
      'Opens the dialog from the trigger with this id. `null` opens it without an active trigger.',
  },
  {
    name: 'openWithPayload',
    type: '(payload: Payload) => void',
    description: 'Opens the dialog with a payload, without associating it with a trigger.',
  },
  { name: 'close', type: '() => void', description: 'Closes the dialog.' },
  {
    name: 'isOpen',
    type: 'boolean',
    description: 'Whether the dialog is open. `false` while no root uses the handle.',
  },
]
</script>

<template>
  <DocPage title="Dialog" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/dialog`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/dialog`"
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
      <ComponentExample :snippet="dialogHero">
        <DialogHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Dialog ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Compose the parts you need. A modal dialog traps focus, locks page scroll, hides the rest of
        the page from assistive technology and closes on Escape or a press outside the popup. Focus
        returns to the trigger when it closes. <code>Dialog.Viewport</code> is optional: use it when
        the popup needs a positioning or scrolling container. For a dialog that asks the user to
        confirm a destructive action, use
        <NuxtLink to="/components/alert-dialog">Alert Dialog</NuxtLink>; for swipeable panels, use
        <NuxtLink to="/components/drawer">Drawer</NuxtLink>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. The popup, backdrop and viewport expose <code>data-open</code>,
        <code>data-closed</code>, <code>data-starting-style</code> and
        <code>data-ending-style</code> for transitions. A dialog with another one open on top of it
        gets <code>data-nested-dialog-open</code> and the <code>--nested-dialogs</code> count; the
        inner one gets <code>data-nested</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="state" title="Controlled state" :snippet="dialogControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:open</code> to close the dialog yourself, here
          after the save finishes. <code class="inline-code">@open-change</code> resets the draft
          each time it opens.
        </template>
        <DialogControlled />
      </ComponentExample>

      <ComponentExample id="nested" title="Nested dialogs" :snippet="dialogNested">
        <template #caption>
          Render a dialog inside another one's popup. Escape and outside presses close only the top
          one, the inner backdrop is skipped, and the parent is styled through
          <code class="inline-code">data-nested-dialog-open</code>.
        </template>
        <DialogNested />
      </ComponentExample>

      <ComponentExample
        id="close-confirmation"
        title="Close confirmation"
        :snippet="dialogCloseConfirmation"
      >
        <template #caption>
          Call <code class="inline-code">details.cancel()</code> in
          <code class="inline-code">@open-change</code> to keep the dialog open, then ask with a
          nested Alert Dialog before discarding a draft. Type a message and press Escape.
        </template>
        <DialogCloseConfirmation />
      </ComponentExample>

      <ComponentExample id="from-menu" title="Open from a menu" :snippet="dialogFromMenu">
        <template #caption>
          Control the dialog and open it from a menu item's
          <code class="inline-code">@click</code>. The menu closes first, and focus goes back to the
          menu trigger when the dialog closes.
        </template>
        <DialogFromMenu />
      </ComponentExample>

      <ComponentExample id="scrolling" title="Scrolling content" :snippet="dialogScrollable">
        <template #caption>
          <code class="inline-code">Dialog.Viewport</code> centers the popup, and a Scroll Area
          scrolls the long part while the header and footer stay in view.
        </template>
        <DialogScrollable />
      </ComponentExample>

      <ComponentExample
        id="detached-triggers"
        title="Detached triggers"
        :snippet="dialogDetachedTriggers"
      >
        <template #caption>
          A handle from <code class="inline-code">Dialog.createHandle()</code> links triggers
          rendered anywhere to one root. Each trigger passes a
          <code class="inline-code">payload</code> that the root's slot reads.
        </template>
        <DialogDetachedTriggers />
      </ComponentExample>

      <ComponentExample id="focus" title="Focus management" :snippet="dialogFocus">
        <template #caption>
          <code class="inline-code">initial-focus</code> moves focus to the text field instead of
          the close button, and <code class="inline-code">final-focus</code> sends it to the list of
          notes when the dialog closes.
        </template>
        <DialogFocus />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Dialog" :parts="dialogApi" />
      <div class="api dialog-api">
        <section class="api-part" aria-labelledby="root-actions">
          <DocHeading id="root-actions" :level="3">Root actions</DocHeading>
          <p class="api-part-description">
            Exposed on a template ref of <code class="inline-code">Dialog.Root</code>.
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
            Returned by <code class="inline-code">Dialog.createHandle&lt;Payload&gt;()</code>. Pass
            it to the root and to detached triggers. Calls made while no root uses it are ignored.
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
