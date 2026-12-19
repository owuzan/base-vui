<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ToastAnchored from '~/components/demos/toast/ToastAnchored.vue'
import toastAnchored from '~/components/demos/toast/ToastAnchored.vue?highlight'
import ToastDeduplicate from '~/components/demos/toast/ToastDeduplicate.vue'
import toastDeduplicate from '~/components/demos/toast/ToastDeduplicate.vue?highlight'
import ToastHero from '~/components/demos/toast/ToastHero.vue'
import toastHero from '~/components/demos/toast/ToastHero.vue?highlight'
import ToastInDialog from '~/components/demos/toast/ToastInDialog.vue'
import toastInDialog from '~/components/demos/toast/ToastInDialog.vue?highlight'
import toastList from '~/components/demos/toast/ToastList.vue?highlight'
import ToastPosition from '~/components/demos/toast/ToastPosition.vue'
import toastPosition from '~/components/demos/toast/ToastPosition.vue?highlight'
import ToastPromise from '~/components/demos/toast/ToastPromise.vue'
import toastPromise from '~/components/demos/toast/ToastPromise.vue?highlight'
import ToastUndo from '~/components/demos/toast/ToastUndo.vue'
import toastUndo from '~/components/demos/toast/ToastUndo.vue?highlight'
import snippets from '~/snippets/toast.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import toastApi from 'virtual:component-api/toast'

const description = 'Show short, temporary notifications that stack, pause on hover and swipe away.'

useHead({ title: 'Toast', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'undo', label: 'Undo action', depth: 3 as const },
  { id: 'promise', label: 'Promise', depth: 3 as const },
  { id: 'position', label: 'Custom position', depth: 3 as const },
  { id: 'deduplicate', label: 'Updating a toast', depth: 3 as const },
  { id: 'anchored', label: 'Anchored toast', depth: 3 as const },
  { id: 'dialog', label: 'While a dialog is open', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
  { id: 'toast-manager', label: 'Toast manager', depth: 3 as const },
  { id: 'toast-options', label: 'Toast options', depth: 3 as const },
]

const managerMethods = [
  {
    name: 'toasts',
    type: 'ComputedRef<ToastObject[]>',
    description:
      'The toasts of the nearest provider, newest first. Only `useToastManager()` returns it.',
  },
  {
    name: 'add',
    type: '(options: ToastManagerAddOptions) => string',
    description:
      'Adds a toast and returns its id. An existing `id` updates that toast in place and restarts its timer.',
  },
  {
    name: 'update',
    type: '(id: string, options | (previous) => options) => void',
    description: 'Changes a toast. `data` is replaced as a whole, not merged.',
  },
  {
    name: 'close',
    type: '(id?: string) => void',
    description: 'Closes one toast, or every toast when the id is omitted.',
  },
  {
    name: 'promise',
    type: '(promise, { loading, success, error }) => Promise',
    description:
      'Shows a `loading` toast and turns it into `success` or `error`. Each state takes toast options, a string for the description or, when settled, a function of the result.',
  },
]

const toastOptions = [
  { name: 'id', type: 'string', description: 'Identifies the toast. Generated when omitted.' },
  {
    name: 'title',
    type: 'ToastNode',
    description: 'Rendered by `Toast.Title`. A string, a VNode or a render function.',
  },
  { name: 'description', type: 'ToastNode', description: 'Rendered by `Toast.Description`.' },
  {
    name: 'type',
    type: 'string',
    description:
      'Free-form type exposed as `data-type`, such as `success`. `loading` toasts never close on their own.',
  },
  {
    name: 'timeout',
    type: 'number',
    default: 'Provider timeout',
    description: 'Time in ms before the toast closes on its own. `0` keeps it open.',
  },
  {
    name: 'priority',
    type: "'low' | 'high'",
    default: "'low'",
    description: 'High priority toasts are announced right away and get the `alertdialog` role.',
  },
  {
    name: 'actionProps',
    type: 'ToastActionButtonProps',
    description: 'Props for `Toast.Action`; `children` is its label.',
  },
  {
    name: 'positionerProps',
    type: 'ToastManagerPositionerProps',
    description: 'Defaults for `Toast.Positioner`, such as `anchor` and `sideOffset`.',
  },
  { name: 'data', type: 'object', description: 'Custom data to render the toast with.' },
  { name: 'onClose', type: '() => void', description: 'Called when the toast starts closing.' },
  {
    name: 'onRemove',
    type: '() => void',
    description: 'Called after the toast has animated out and left the DOM.',
  },
]
</script>

<template>
  <DocPage title="Toast" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/toast`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/toast`"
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
      <ComponentExample :snippet="toastHero">
        <ToastHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        Toast ships in the main package. Import the namespace with the manager helpers and use its
        parts.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        <code>Toast.Provider</code> owns the toasts. Render it once near the root of your app, with
        a single viewport, so every toast shares one stack. Stacked toasts render a
        <code>Toast.Root</code> each; anchored toasts wrap theirs in a
        <code>Toast.Positioner</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Create a manager with <code>createToastManager()</code> and pass it to the provider to add
        toasts from anywhere, including plain modules outside components. It has <code>add</code>,
        <code>close</code>, <code>update</code> and <code>promise</code>. Toasts only exist in the
        browser, so add them from client-side code: a toast added during a server render, for
        example from a Nuxt route middleware running on the server, is dropped.
      </p>
      <CodeBlock :snippet="snippets.manager!" />
      <CodeBlock :snippet="snippets.app!" />
      <p>
        <code>useToastManager()</code> returns the reactive <code>toasts</code> of the nearest
        provider, so render them from a component placed inside it. The same composable gives the
        manager methods to any component in the tree.
      </p>
      <CodeBlock :snippet="snippets.toaster!" />
      <CodeBlock :snippet="snippets.use!" />
      <p>
        The examples on this site create their provider and render the toasts in the same file, so
        they read <code>toasts</code> through this small renderless <code>ToastList</code> component
        placed inside the provider.
      </p>
      <CodeBlock :snippet="toastList" />
      <p>
        Timers pause while the pointer is over the viewport, while it has focus and while the window
        is in the background. Press <kbd class="kbd">F6</kbd> to move focus to the toasts and again
        to go back. Toasts can be swiped away; add <code>data-swipe-ignore</code> to an element that
        should not start a swipe.
      </p>
      <p>
        Parts render no styles. The stack is built from CSS variables on each root:
        <code>--toast-index</code> (0 for the front toast), <code>--toast-offset-y</code> and
        <code>--toast-height</code> spread the toasts while the viewport has
        <code>data-expanded</code>, <code>--toast-frontmost-height</code> on the viewport keeps
        collapsed toasts the size of the front one, and <code>--toast-swipe-movement-x</code> /
        <code>-y</code> follow a swipe. <code>data-behind</code> on the content hides what sits
        behind the front toast, <code>data-limited</code> marks toasts over the limit and
        <code>data-type</code> carries the toast's type.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="undo" title="Undo action" :snippet="toastUndo">
        <template #caption>
          Pass <code class="inline-code">actionProps</code> to render a
          <code class="inline-code">Toast.Action</code>. A longer
          <code class="inline-code">timeout</code> leaves time to reach the button.
        </template>
        <ToastUndo />
      </ComponentExample>

      <ComponentExample id="promise" title="Promise" :snippet="toastPromise">
        <template #caption>
          <code class="inline-code">promise()</code> shows a toast of type
          <code class="inline-code">loading</code> that never closes on its own, then turns it into
          <code class="inline-code">success</code> or <code class="inline-code">error</code>.
        </template>
        <ToastPromise />
      </ComponentExample>

      <ComponentExample id="position" title="Custom position" :snippet="toastPosition">
        <template #caption>
          The viewport goes wherever your CSS puts it. Here toasts stack from the top center and
          <code class="inline-code">swipe-direction="up"</code> dismisses them upwards.
        </template>
        <ToastPosition />
      </ComponentExample>

      <ComponentExample id="deduplicate" title="Updating a toast" :snippet="toastDeduplicate">
        <template #caption>
          Adding a toast with an existing <code class="inline-code">id</code> updates it in place
          and restarts its timer. <code class="inline-code">updateKey</code> counts the updates.
        </template>
        <ToastDeduplicate />
      </ComponentExample>

      <ComponentExample id="anchored" title="Anchored toast" :snippet="toastAnchored">
        <template #caption>
          Set <code class="inline-code">positionerProps.anchor</code> and render the toast in a
          <code class="inline-code">Toast.Positioner</code> to show it next to the element it is
          about. Use a separate provider for anchored toasts.
        </template>
        <ToastAnchored />
      </ComponentExample>

      <ComponentExample id="dialog" title="While a dialog is open" :snippet="toastInDialog">
        <template #caption>
          The viewport stays reachable while a modal dialog is open. Toasts from the dialog or from
          a menu inside it can be hovered, focused and acted on without closing either layer.
        </template>
        <ToastInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Toast" :parts="toastApi" />
      <div class="api toast-api">
        <section class="api-part" aria-labelledby="toast-manager">
          <DocHeading id="toast-manager" :level="3">Toast manager</DocHeading>
          <p class="api-part-description">
            Returned by <code class="inline-code">useToastManager()</code> inside a provider and by
            <code class="inline-code">createToastManager()</code> anywhere.
          </p>
          <div class="props-table">
            <table>
              <caption class="sr-only">
                Toast manager members
              </caption>
              <thead>
                <tr>
                  <th scope="col" data-col="name">Member</th>
                  <th scope="col" data-col="type">Type</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in managerMethods" :key="row.name">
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
        <section class="api-part" aria-labelledby="toast-options">
          <DocHeading id="toast-options" :level="3">Toast options</DocHeading>
          <p class="api-part-description">
            Accepted by <code class="inline-code">add</code> and
            <code class="inline-code">update</code>, and stored on each toast object.
          </p>
          <PropsTable :rows="toastOptions" caption="Toast options" />
        </section>
      </div>
    </section>
  </DocPage>
</template>
