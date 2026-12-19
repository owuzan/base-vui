<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import { ScrollArea } from 'base-vui'
import LayeringModal from '~/components/demos/layering/LayeringModal.vue'
import layeringModal from '~/components/demos/layering/LayeringModal.vue?highlight'
import LayeringNestedDialogs from '~/components/demos/layering/LayeringNestedDialogs.vue'
import layeringNestedDialogs from '~/components/demos/layering/LayeringNestedDialogs.vue?highlight'
import LayeringPopupsInDialog from '~/components/demos/layering/LayeringPopupsInDialog.vue'
import layeringPopupsInDialog from '~/components/demos/layering/LayeringPopupsInDialog.vue?highlight'
import LayeringToastOverDialog from '~/components/demos/layering/LayeringToastOverDialog.vue'
import layeringToastOverDialog from '~/components/demos/layering/LayeringToastOverDialog.vue?highlight'
import snippets from '~/snippets/layering.md?highlight'
import { site } from '~/site'

const description =
  'How portals, nested popups, modal layers and toasts stack, and how to keep them in order.'

useHead({ title: 'Layering', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'portals', label: 'Portals' },
  { id: 'popups-in-dialogs', label: 'Popups inside dialogs' },
  { id: 'nested-dialogs', label: 'Nested dialogs' },
  { id: 'modal-layers', label: 'Modal layers' },
  { id: 'focus', label: 'Focus' },
  { id: 'scroll-lock', label: 'Scroll lock' },
  { id: 'toasts', label: 'Toasts over modals' },
  { id: 'stacking-order', label: 'Stacking order' },
]

const modalDefaults = [
  {
    components: 'Dialog, Alert Dialog, Drawer',
    default: 'true',
    effect:
      'Traps focus, locks page scroll, hides the rest of the page from assistive technology and blocks outside presses. Pass "trap-focus" to keep only the focus trap and the hiding.',
  },
  {
    components: 'Menu, Context Menu, Menubar, Select',
    default: 'true',
    effect:
      'Locks page scroll and blocks outside presses: the first press outside only closes the popup. Menus opened by hover are never modal.',
  },
  {
    components: 'Popover',
    default: 'false',
    effect:
      'Locks page scroll, hides the rest of the page from assistive technology and blocks outside presses. Focus is trapped when the popup has a Popover.Close.',
  },
  {
    components: 'Combobox, Autocomplete',
    default: 'false',
    effect:
      'Locks page scroll, hides the rest of the page from assistive technology and blocks outside presses.',
  },
]
</script>

<template>
  <DocPage title="Layering" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.github}/tree/main/packages/vue-base/src/internal/layer`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/overview/quick-start"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View the Base UI documentation"
        aria-label="View the Base UI documentation"
      >
        <PhBookOpenText :size="22" />
      </a>
    </template>

    <section class="prose">
      <p>
        Dialogs, popovers, menus, selects, tooltips and toasts render above the page. Each one is a
        layer: it is portaled to the end of the document, it knows which layer opened it, and it
        decides what happens to presses, keys, focus and scrolling outside of it. This guide
        explains those rules and how to style around them.
      </p>
    </section>

    <section class="prose">
      <DocHeading id="portals">Portals</DocHeading>
      <p>
        Every popup has a <code>Portal</code> part. It renders a <code>&lt;div&gt;</code> at the end
        of <code>&lt;body&gt;</code> while the popup is open, so no <code>overflow: hidden</code> or
        <code>transform</code> on an ancestor can clip it. The wrapper takes a class like any other
        part. Pass <code>container</code> with a selector, an element or a shadow root to render
        somewhere else, and <code>keep-mounted</code> to keep a closed popup in the DOM.
      </p>
      <CodeBlock :snippet="snippets.portal!" />
      <p>
        Portals render after hydration: the server HTML holds the trigger, not the popup, and a
        popup that starts open appears right after the page hydrates. Teleporting keeps the Vue tree
        intact, so <code>provide</code> / <code>inject</code>, slots and events work across it.
      </p>
      <p>
        Since portals are appended after your app, they already paint above it as long as the app
        does not create stacking contexts that escape its root. Isolate the root element once, and a
        <code>z-index</code> inside the page, such as on a sticky header, never competes with a
        popup.
      </p>
      <CodeBlock :snippet="snippets.isolation!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="popups-in-dialogs">Popups inside dialogs</DocHeading>
        <p>
          Layers form a tree that follows your components, not the DOM. A select rendered inside a
          dialog is a child of the dialog's layer, even though both popups are siblings at the end
          of <code>&lt;body&gt;</code>. That is what keeps them working together:
        </p>
        <ul>
          <li>
            Escape closes only the topmost layer, the one opened last. Press it in an open select
            and the select closes; press it again and the dialog closes.
          </li>
          <li>
            Pressing inside a child popup never counts as an outside press for its parents. Pressing
            outside closes open layers from the top down and stops at the first modal one.
          </li>
          <li>
            A modal dialog's focus trap lets focus move into its child popups and hides only what is
            outside the whole tree from assistive technology.
          </li>
        </ul>
        <CodeBlock :snippet="snippets.tree!" />
        <p>
          Keep the <code>Root</code> of a popup inside the dialog's <code>Popup</code> in your
          template. A popup whose <code>Root</code> lives elsewhere, such as at the app root, is not
          part of the dialog's tree: the dialog treats it as outside content.
        </p>
        <p>
          Popovers and menus in separate trees treat each other as outside content too, so only one
          of them stays open at a time. Give two sibling popovers or menus
          <code>default-open</code> and only the one that opens last stays open. Tooltips and
          preview cards are not affected.
        </p>
      </div>
      <ComponentExample :snippet="layeringPopupsInDialog">
        <LayeringPopupsInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="nested-dialogs">Nested dialogs</DocHeading>
        <p>
          Render a <code>Dialog.Root</code> inside another dialog's <code>Popup</code> to stack
          them. Alert dialogs and drawers nest the same way. Escape and outside presses close the
          innermost dialog first, and focus returns to the trigger inside the parent.
        </p>
        <CodeBlock :snippet="snippets.nested!" />
        <p>
          A nested dialog does not render its <code>Backdrop</code>, so the page does not get darker
          with every level. Pass <code>force-render</code> to render it anyway. Style the stack with
          the attributes on <code>Popup</code>: <code>data-nested</code> on a dialog opened from
          another, <code>data-nested-dialog-open</code> on a dialog with one open above it, and the
          <code>--nested-dialogs</code> variable, the number of dialogs open above it.
        </p>
        <CodeBlock :snippet="snippets['nested-styling']!" />
      </div>
      <ComponentExample :snippet="layeringNestedDialogs">
        <LayeringNestedDialogs />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="modal-layers">Modal layers</DocHeading>
        <p>
          A modal layer takes over the page while it is open. What that means depends on the
          component, and each one has a <code>modal</code> prop on its <code>Root</code>:
        </p>
      </div>
      <ScrollArea.Root class="scroll-area props-table layering-table">
        <ScrollArea.Viewport class="scroll-area-viewport">
          <table>
            <caption class="sr-only">
              Modal behavior by component
            </caption>
            <thead>
              <tr>
                <th scope="col">Component</th>
                <th scope="col"><code>modal</code> default</th>
                <th scope="col">When modal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in modalDefaults" :key="row.components">
                <td>{{ row.components }}</td>
                <td>
                  <code>{{ row.default }}</code>
                </td>
                <td>{{ row.effect }}</td>
              </tr>
            </tbody>
          </table>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="horizontal" class="scrollbar">
          <ScrollArea.Thumb class="scrollbar-thumb" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
      <div class="prose">
        <p>
          Blocking outside presses means the whole gesture: a press on the page beneath a modal
          layer closes the layer but never reaches the button under the pointer. Turn the switch off
          below and the same press closes the popover and adds a task. Layers opened above a modal
          layer, and the toast viewport, stay interactive.
        </p>
        <CodeBlock :snippet="snippets.modal!" />
      </div>
      <ComponentExample :snippet="layeringModal">
        <LayeringModal />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="focus">Focus</DocHeading>
      <p>
        Opening a dialog moves focus into its popup, and a modal dialog keeps Tab and Shift+Tab
        inside it. Closing it returns focus to the trigger that opened it, or into the parent dialog
        when it was nested. Popups such as menus and selects move focus to their items and give it
        back to their trigger in the same way.
      </p>
      <p>
        Change either end with <code>initial-focus</code> and <code>final-focus</code> on
        <code>Dialog.Popup</code>. Both accept an element, <code>false</code> to leave focus where
        it is, or a function that receives the interaction type, so touch and keyboard users can
        land in different places.
      </p>
      <CodeBlock :snippet="snippets.focus!" />
    </section>

    <section class="prose">
      <DocHeading id="scroll-lock">Scroll lock</DocHeading>
      <p>
        Modal layers stop the page from scrolling by setting <code>overflow: hidden</code> on
        <code>&lt;html&gt;</code>. The body gets right padding the width of the scrollbar so content
        does not shift. The lock is counted, so it lasts until the last modal layer closes, however
        they were nested. While it is on, <code>&lt;html&gt;</code> has a
        <code>data-base-ui-scroll-locked</code> attribute you can style.
      </p>
      <CodeBlock :snippet="snippets['scroll-lock']!" />
      <p>
        Content inside a popup still scrolls. Give a long dialog a <code>max-height</code> and
        <code>overflow-y: auto</code>, or a <code>ScrollArea</code>, and add
        <code>overscroll-behavior: contain</code> so scrolling to its end does not move the page on
        touch devices.
      </p>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="toasts">Toasts over modals</DocHeading>
        <p>
          The toast viewport is exempt from every modal rule. While a modal dialog is open, toasts
          are still announced and stay clickable, pressing one never closes the dialog, and F6 moves
          focus to the toasts and back. Render the viewport once at the app root, outside any
          dialog, and give it a higher <code>z-index</code> than your dialogs.
        </p>
        <CodeBlock :snippet="snippets.toasts!" />
      </div>
      <ComponentExample :snippet="layeringToastOverDialog">
        <LayeringToastOverDialog />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="stacking-order">Stacking order</DocHeading>
      <p>
        Portals are appended to <code>&lt;body&gt;</code> when their popup opens, so layers that
        share a <code>z-index</code> stack in the order they opened. That covers nested dialogs and
        popups opened from a dialog without any extra rule. Only elements mounted ahead of time
        break the order: the toast viewport and any popup with <code>keep-mounted</code> sit before
        layers opened later, so give them a higher value.
      </p>
      <p>
        With the app root isolated as shown under Portals, three values are enough. This site uses
        them for its dialogs, positioners and toasts:
      </p>
      <CodeBlock :snippet="snippets['z-index']!" />
      <div class="callout">
        <p class="callout-title">Third-party overlays</p>
        <p>
          Widgets that portal to <code>&lt;body&gt;</code> themselves, such as a chat launcher, take
          part in the same order. Give them a value below your dialogs so a modal layer still covers
          them.
        </p>
      </div>
    </section>
  </DocPage>
</template>
