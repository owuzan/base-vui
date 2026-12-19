<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import AlertDialogControlled from '~/components/demos/alert-dialog/AlertDialogControlled.vue'
import alertDialogControlled from '~/components/demos/alert-dialog/AlertDialogControlled.vue?highlight'
import AlertDialogDetachedTriggers from '~/components/demos/alert-dialog/AlertDialogDetachedTriggers.vue'
import alertDialogDetachedTriggers from '~/components/demos/alert-dialog/AlertDialogDetachedTriggers.vue?highlight'
import AlertDialogFromMenu from '~/components/demos/alert-dialog/AlertDialogFromMenu.vue'
import alertDialogFromMenu from '~/components/demos/alert-dialog/AlertDialogFromMenu.vue?highlight'
import AlertDialogHero from '~/components/demos/alert-dialog/AlertDialogHero.vue'
import alertDialogHero from '~/components/demos/alert-dialog/AlertDialogHero.vue?highlight'
import AlertDialogInDialog from '~/components/demos/alert-dialog/AlertDialogInDialog.vue'
import alertDialogInDialog from '~/components/demos/alert-dialog/AlertDialogInDialog.vue?highlight'
import AlertDialogTypedConfirmation from '~/components/demos/alert-dialog/AlertDialogTypedConfirmation.vue'
import alertDialogTypedConfirmation from '~/components/demos/alert-dialog/AlertDialogTypedConfirmation.vue?highlight'
import snippets from '~/snippets/alert-dialog.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import alertDialogApi from 'virtual:component-api/alert-dialog'

const description = 'A dialog that requires a user response to proceed.'

useHead({ title: 'Alert Dialog', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'async-action', label: 'Async action', depth: 3 as const },
  { id: 'detached-triggers', label: 'Detached triggers', depth: 3 as const },
  { id: 'from-menu', label: 'Open from a menu', depth: 3 as const },
  { id: 'typed-confirmation', label: 'Typed confirmation', depth: 3 as const },
  { id: 'in-dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
  { id: 'root-actions', label: 'Root actions', depth: 3 as const },
  { id: 'handle', label: 'Handle', depth: 3 as const },
]

const rootActions = [
  {
    name: 'close',
    type: '() => void',
    description: 'Closes the alert dialog with the `imperative-action` reason.',
  },
  {
    name: 'unmount',
    type: '() => void',
    description:
      'Unmounts an alert dialog whose close was held by `details.preventUnmountOnClose()`, for example after a custom exit animation.',
  },
]

const handleMembers = [
  {
    name: 'open',
    type: '(triggerId: string | null) => void',
    description:
      'Opens the alert dialog from the trigger with this id. `null` opens it without an active trigger.',
  },
  {
    name: 'openWithPayload',
    type: '(payload: Payload) => void',
    description: 'Opens the alert dialog with a payload, without associating it with a trigger.',
  },
  { name: 'close', type: '() => void', description: 'Closes the alert dialog.' },
  {
    name: 'isOpen',
    type: 'boolean',
    description: 'Whether the alert dialog is open. `false` while no root uses the handle.',
  },
]
</script>

<template>
  <DocPage title="Alert Dialog" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/alert-dialog`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/alert-dialog`"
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
      <ComponentExample :snippet="alertDialogHero">
        <AlertDialogHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Alert Dialog ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Alert Dialog has the same parts as <NuxtLink to="/components/dialog">Dialog</NuxtLink>, but
        it is meant for one job: asking the user to confirm or cancel an action before anything
        else. It is always modal and a press outside the popup never closes it, so the user has to
        answer with a button or Escape. The popup has the <code>alertdialog</code> role and is
        labelled by its title and description, which screen readers announce when it opens. For
        dialogs that hold forms or other content, use
        <NuxtLink to="/components/dialog">Dialog</NuxtLink>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. The popup, backdrop and viewport expose <code>data-open</code>,
        <code>data-closed</code>, <code>data-starting-style</code> and
        <code>data-ending-style</code> for transitions. Opened from inside a dialog, the alert
        dialog gets <code>data-nested</code> and its parent gets
        <code>data-nested-dialog-open</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="async-action" title="Async action" :snippet="alertDialogControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:open</code> to keep the alert dialog open until the
          request finishes. While it runs, <code class="inline-code">details.cancel()</code> in
          <code class="inline-code">@open-change</code> ignores Escape.
        </template>
        <AlertDialogControlled />
      </ComponentExample>

      <ComponentExample
        id="detached-triggers"
        title="Detached triggers"
        :snippet="alertDialogDetachedTriggers"
      >
        <template #caption>
          A handle from <code class="inline-code">AlertDialog.createHandle&lt;ApiKey&gt;()</code>
          links one root to a trigger on every row. The root's slot reads the typed
          <code class="inline-code">payload</code> of the trigger that opened it.
        </template>
        <AlertDialogDetachedTriggers />
      </ComponentExample>

      <ComponentExample id="from-menu" title="Open from a menu" :snippet="alertDialogFromMenu">
        <template #caption>
          Control the alert dialog and open it from a menu item's
          <code class="inline-code">@click</code>. The menu closes first, and focus goes back to the
          menu trigger when the alert dialog closes.
        </template>
        <AlertDialogFromMenu />
      </ComponentExample>

      <ComponentExample
        id="typed-confirmation"
        title="Typed confirmation"
        :snippet="alertDialogTypedConfirmation"
      >
        <template #caption>
          For actions that cannot be undone, ask for the resource name.
          <code class="inline-code">initial-focus</code> moves focus to the field, and the delete
          button stays disabled until the name matches.
        </template>
        <AlertDialogTypedConfirmation />
      </ComponentExample>

      <ComponentExample id="in-dialog" title="Inside a dialog" :snippet="alertDialogInDialog">
        <template #caption>
          Rendered inside a dialog's popup, the alert dialog stacks on top: Escape closes only the
          alert, and the dialog is dimmed through
          <code class="inline-code">data-nested-dialog-open</code>. The Undo toast stays clickable
          while the dialog is open.
        </template>
        <AlertDialogInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="AlertDialog" :parts="alertDialogApi" />
      <div class="api alert-dialog-api">
        <section class="api-part" aria-labelledby="root-actions">
          <DocHeading id="root-actions" :level="3">Root actions</DocHeading>
          <p class="api-part-description">
            Exposed on a template ref of <code class="inline-code">AlertDialog.Root</code>.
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
            Returned by
            <code class="inline-code">AlertDialog.createHandle&lt;Payload&gt;()</code>. Pass it to
            the root and to detached triggers. Calls made while no root uses it are ignored.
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
