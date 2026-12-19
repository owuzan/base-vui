<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import PopoverAnimated from '~/components/demos/popover/PopoverAnimated.vue'
import popoverAnimated from '~/components/demos/popover/PopoverAnimated.vue?highlight'
import PopoverControlled from '~/components/demos/popover/PopoverControlled.vue'
import popoverControlled from '~/components/demos/popover/PopoverControlled.vue?highlight'
import PopoverDetachedTriggers from '~/components/demos/popover/PopoverDetachedTriggers.vue'
import popoverDetachedTriggers from '~/components/demos/popover/PopoverDetachedTriggers.vue?highlight'
import PopoverHero from '~/components/demos/popover/PopoverHero.vue'
import popoverHero from '~/components/demos/popover/PopoverHero.vue?highlight'
import PopoverHover from '~/components/demos/popover/PopoverHover.vue'
import popoverHover from '~/components/demos/popover/PopoverHover.vue?highlight'
import PopoverInDialog from '~/components/demos/popover/PopoverInDialog.vue'
import popoverInDialog from '~/components/demos/popover/PopoverInDialog.vue?highlight'
import PopoverModalToast from '~/components/demos/popover/PopoverModalToast.vue'
import popoverModalToast from '~/components/demos/popover/PopoverModalToast.vue?highlight'
import PopoverTour from '~/components/demos/popover/PopoverTour.vue'
import popoverTour from '~/components/demos/popover/PopoverTour.vue?highlight'
import snippets from '~/snippets/popover.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import popoverApi from 'virtual:component-api/popover'

const description = 'An accessible popup anchored to a button, for content and controls.'

useHead({ title: 'Popover', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'state', label: 'Controlled state', depth: 3 as const },
  { id: 'hover', label: 'Opening on hover', depth: 3 as const },
  { id: 'detached-triggers', label: 'Detached triggers', depth: 3 as const },
  { id: 'controlled-triggers', label: 'Controlled triggers', depth: 3 as const },
  { id: 'animated', label: 'Animating between triggers', depth: 3 as const },
  { id: 'modal', label: 'Modal popover with toasts', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
  { id: 'root-actions', label: 'Root actions', depth: 3 as const },
  { id: 'handle', label: 'Handle', depth: 3 as const },
]

const rootActions = [
  {
    name: 'close',
    type: '() => void',
    description: 'Closes the popover with the `imperative-action` reason.',
  },
  {
    name: 'unmount',
    type: '() => void',
    description:
      'Unmounts a popover whose close was held by `details.preventUnmountOnClose()`, for example after a custom exit animation.',
  },
]

const handleMembers = [
  {
    name: 'open',
    type: '(triggerId?: string | null) => void',
    description:
      'Opens the popover anchored to the trigger with this id, or without a trigger when omitted. Throws when no trigger with that id uses the handle.',
  },
  { name: 'close', type: '() => void', description: 'Closes the popover.' },
  {
    name: 'isOpen',
    type: 'boolean',
    description: 'Whether the popover is open. `false` while no root uses the handle.',
  },
]
</script>

<template>
  <DocPage title="Popover" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/popover`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/popover`"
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
      <ComponentExample :snippet="popoverHero">
        <PopoverHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Popover ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Compose the parts you need. The popup opens on press, closes on Escape, an outside press or
        when focus leaves it, and returns focus to the trigger. <code>Popover.Title</code> and
        <code>Popover.Description</code> label and describe it. Use a popover for interactive
        content; for a short hint on hover use
        <NuxtLink to="/components/tooltip">Tooltip</NuxtLink>, for a preview of a link use
        <NuxtLink to="/components/preview-card">Preview Card</NuxtLink>, and for a list of actions
        use <NuxtLink to="/components/menu">Menu</NuxtLink>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. The popup and arrow expose <code>data-side</code>,
        <code>data-align</code>, <code>data-starting-style</code> and
        <code>data-ending-style</code>; the trigger gets <code>data-popup-open</code> while the
        popover is open. The positioner sets <code>--available-width</code>,
        <code>--available-height</code>, <code>--anchor-width</code> and
        <code>--transform-origin</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="state" title="Controlled state" :snippet="popoverControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:open</code> to close the popover yourself, here
          after the feedback is sent. <code class="inline-code">Popover.Close</code> closes it
          without sending.
        </template>
        <PopoverControlled />
      </ComponentExample>

      <ComponentExample id="hover" title="Opening on hover" :snippet="popoverHover">
        <template #caption>
          <code class="inline-code">open-on-hover</code> opens the popover when the pointer rests on
          the trigger; <code class="inline-code">delay</code> and
          <code class="inline-code">close-delay</code> set how long to wait. Pressing the trigger
          still toggles it, so it works on touch and with the keyboard.
        </template>
        <PopoverHover />
      </ComponentExample>

      <ComponentExample
        id="detached-triggers"
        title="Detached triggers"
        :snippet="popoverDetachedTriggers"
      >
        <template #caption>
          A handle from <code class="inline-code">Popover.createHandle()</code> links triggers
          rendered anywhere to one root. Each trigger passes a
          <code class="inline-code">payload</code>, typed by the handle, that the root's slot reads.
        </template>
        <PopoverDetachedTriggers />
      </ComponentExample>

      <ComponentExample id="controlled-triggers" title="Controlled triggers" :snippet="popoverTour">
        <template #caption>
          With several triggers, bind <code class="inline-code">v-model:trigger-id</code> next to
          <code class="inline-code">v-model:open</code> to choose which one the popup is anchored
          to. The tour moves the same popover from step to step.
        </template>
        <PopoverTour />
      </ComponentExample>

      <ComponentExample id="animated" title="Animating between triggers" :snippet="popoverAnimated">
        <template #caption>
          Switching triggers while open moves the positioner and resizes the popup through
          <code class="inline-code">--popup-width</code> and
          <code class="inline-code">--popup-height</code>.
          <code class="inline-code">Popover.Viewport</code> slides the old content out and the new
          one in, keyed on <code class="inline-code">data-activation-direction</code>.
        </template>
        <PopoverAnimated />
      </ComponentExample>

      <ComponentExample id="modal" title="Modal popover with toasts" :snippet="popoverModalToast">
        <template #caption>
          <code class="inline-code">modal</code> locks page scroll, blocks the rest of the page and
          traps focus while a <code class="inline-code">Popover.Close</code> is rendered. Toasts
          stay interactive: dismissing one leaves the popover open.
        </template>
        <PopoverModalToast />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="popoverInDialog">
        <template #caption>
          Popovers and the selects inside them stack on top of a dialog. Escape and outside presses
          close only the topmost layer, so the dialog stays open while you change the settings.
        </template>
        <PopoverInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Popover" :parts="popoverApi" />
      <div class="api popover-api">
        <section class="api-part" aria-labelledby="root-actions">
          <DocHeading id="root-actions" :level="3">Root actions</DocHeading>
          <p class="api-part-description">
            Exposed on a template ref of <code class="inline-code">Popover.Root</code> and through
            its <code class="inline-code">actions-ref</code> prop.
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
            Returned by <code class="inline-code">Popover.createHandle&lt;Payload&gt;()</code>. Pass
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
