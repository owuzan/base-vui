<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import DrawerControlled from '~/components/demos/drawer/DrawerControlled.vue'
import drawerControlled from '~/components/demos/drawer/DrawerControlled.vue?highlight'
import DrawerDetachedTriggers from '~/components/demos/drawer/DrawerDetachedTriggers.vue'
import drawerDetachedTriggers from '~/components/demos/drawer/DrawerDetachedTriggers.vue?highlight'
import DrawerHero from '~/components/demos/drawer/DrawerHero.vue'
import drawerHero from '~/components/demos/drawer/DrawerHero.vue?highlight'
import DrawerIndent from '~/components/demos/drawer/DrawerIndent.vue'
import drawerIndent from '~/components/demos/drawer/DrawerIndent.vue?highlight'
import DrawerKeyboard from '~/components/demos/drawer/DrawerKeyboard.vue'
import drawerKeyboard from '~/components/demos/drawer/DrawerKeyboard.vue?highlight'
import DrawerLayering from '~/components/demos/drawer/DrawerLayering.vue'
import drawerLayering from '~/components/demos/drawer/DrawerLayering.vue?highlight'
import DrawerNested from '~/components/demos/drawer/DrawerNested.vue'
import drawerNested from '~/components/demos/drawer/DrawerNested.vue?highlight'
import DrawerNonModal from '~/components/demos/drawer/DrawerNonModal.vue'
import drawerNonModal from '~/components/demos/drawer/DrawerNonModal.vue?highlight'
import DrawerPosition from '~/components/demos/drawer/DrawerPosition.vue'
import drawerPosition from '~/components/demos/drawer/DrawerPosition.vue?highlight'
import DrawerSnapPoints from '~/components/demos/drawer/DrawerSnapPoints.vue'
import drawerSnapPoints from '~/components/demos/drawer/DrawerSnapPoints.vue?highlight'
import DrawerSwipeArea from '~/components/demos/drawer/DrawerSwipeArea.vue'
import drawerSwipeArea from '~/components/demos/drawer/DrawerSwipeArea.vue?highlight'
import snippets from '~/snippets/drawer.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import drawerApi from 'virtual:component-api/drawer'

const description =
  'A panel that slides in from the edge of the screen and can be swiped away, with snap points and nesting.'

useHead({ title: 'Drawer', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'controlled', label: 'Controlled', depth: 3 as const },
  { id: 'position', label: 'Position', depth: 3 as const },
  { id: 'nested', label: 'Nested drawers', depth: 3 as const },
  { id: 'snap-points', label: 'Snap points', depth: 3 as const },
  { id: 'indent', label: 'Indent effect', depth: 3 as const },
  { id: 'non-modal', label: 'Non-modal', depth: 3 as const },
  { id: 'swipe-to-open', label: 'Swipe to open', depth: 3 as const },
  { id: 'detached-triggers', label: 'Detached triggers', depth: 3 as const },
  { id: 'virtual-keyboard', label: 'Virtual keyboard', depth: 3 as const },
  { id: 'layering', label: 'Popups and toasts inside', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Drawer" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/drawer`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/drawer`"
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
      <ComponentExample :snippet="drawerHero">
        <DrawerHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Drawer ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Drawer is a dialog that can be swiped away, snapped to set heights and stacked. When you
        only need a panel pinned to an edge, a positioned
        <NuxtLink to="/components/dialog">Dialog</NuxtLink> is enough. <code>Provider</code>,
        <code>Indent</code>, <code>IndentBackground</code> and <code>SwipeArea</code> are optional.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. The popup follows the finger through
        <code>--drawer-swipe-movement-x</code> / <code>-y</code> and rests at
        <code>--drawer-snap-point-offset</code>; <code>data-swiping</code> is set while it is
        dragged, so turn transitions off there. <code>--drawer-swipe-strength</code> scales the
        release animation with the swipe speed, and the backdrop fades with
        <code>--drawer-swipe-progress</code>.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample id="controlled" title="Controlled" :snippet="drawerControlled">
        <template #caption>
          Bind <code class="inline-code">v-model:open</code> to close the drawer yourself, here
          after the form is saved. <code class="inline-code">@open-change</code> reports why it
          changed: a swipe, Escape, an outside press or a close button.
        </template>
        <DrawerControlled />
      </ComponentExample>

      <ComponentExample id="position" title="Position" :snippet="drawerPosition">
        <template #caption>
          <code class="inline-code">swipe-direction</code> is the direction that dismisses the
          drawer and defaults to <code class="inline-code">down</code>. The popup gets
          <code class="inline-code">data-swipe-direction</code> to style each edge.
        </template>
        <DrawerPosition />
      </ComponentExample>

      <ComponentExample id="nested" title="Nested drawers" :snippet="drawerNested">
        <template #caption>
          A Root inside a popup opens on top of it. Parents get
          <code class="inline-code">data-nested-drawer-open</code>,
          <code class="inline-code">--nested-drawers</code> and the height of the frontmost drawer
          in <code class="inline-code">--drawer-frontmost-height</code>, so they can shrink and step
          back. Escape and swipes close one level at a time.
        </template>
        <DrawerNested />
      </ComponentExample>

      <ComponentExample id="snap-points" title="Snap points" :snippet="drawerSnapPoints">
        <template #caption>
          <code class="inline-code">snap-points</code> takes fractions of the viewport height,
          pixels or <code class="inline-code">rem</code> strings. Drag the sheet up to expand it;
          the long history scrolls in a ScrollArea and the sheet only follows the swipe once the
          list is at its top.
        </template>
        <DrawerSnapPoints />
      </ComponentExample>

      <ComponentExample id="indent" title="Indent effect" :snippet="drawerIndent">
        <template #caption>
          Wrap the app in <code class="inline-code">Drawer.Provider</code> and
          <code class="inline-code">Drawer.Indent</code>: while any drawer is open, the indent gets
          <code class="inline-code">data-active</code> and steps back over
          <code class="inline-code">Drawer.IndentBackground</code>. The portal renders into the
          frame here so the effect stays inside the example.
        </template>
        <DrawerIndent />
      </ComponentExample>

      <ComponentExample id="non-modal" title="Non-modal" :snippet="drawerNonModal">
        <template #caption>
          With <code class="inline-code">:modal="false"</code> the page stays scrollable and
          focusable, and <code class="inline-code">disable-pointer-dismissal</code> keeps the player
          open while you click elsewhere. Swipe it to the right to dismiss it.
        </template>
        <DrawerNonModal />
      </ComponentExample>

      <ComponentExample id="swipe-to-open" title="Swipe to open" :snippet="drawerSwipeArea">
        <template #caption>
          <code class="inline-code">Drawer.SwipeArea</code> is an invisible edge strip that pulls
          the drawer out as you drag it, with a finger or the mouse. Keep a trigger for keyboard and
          screen reader users.
        </template>
        <DrawerSwipeArea />
      </ComponentExample>

      <ComponentExample
        id="detached-triggers"
        title="Detached triggers"
        :snippet="drawerDetachedTriggers"
      >
        <template #caption>
          Create a handle with <code class="inline-code">Drawer.createHandle()</code> and pass it to
          triggers anywhere on the page. Each trigger's
          <code class="inline-code">payload</code> reaches the Root's default slot, so one drawer
          shows the row that opened it.
        </template>
        <DrawerDetachedTriggers />
      </ComponentExample>

      <ComponentExample id="virtual-keyboard" title="Virtual keyboard" :snippet="drawerKeyboard">
        <template #caption>
          Inside <code class="inline-code">Drawer.VirtualKeyboardProvider</code>, the viewport gets
          the software keyboard height in <code class="inline-code">--drawer-keyboard-inset</code>
          and focused fields are scrolled into view. Offset the sheet by it to keep the composer
          above the keyboard on phones.
        </template>
        <DrawerKeyboard />
      </ComponentExample>

      <ComponentExample id="layering" title="Popups and toasts inside" :snippet="drawerLayering">
        <template #caption>
          Selects, menus and alert dialogs opened from a drawer stay part of its layer: Escape
          closes the topmost one first, and choosing an option never closes the drawer. Toasts stay
          clickable while the modal drawer is open.
        </template>
        <DrawerLayering />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Drawer" :parts="drawerApi" />
    </section>
  </DocPage>
</template>
