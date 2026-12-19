<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import ContextMenuCheckboxRadio from '~/components/demos/context-menu/ContextMenuCheckboxRadio.vue'
import contextMenuCheckboxRadio from '~/components/demos/context-menu/ContextMenuCheckboxRadio.vue?highlight'
import ContextMenuControlled from '~/components/demos/context-menu/ContextMenuControlled.vue'
import contextMenuControlled from '~/components/demos/context-menu/ContextMenuControlled.vue?highlight'
import ContextMenuFileRows from '~/components/demos/context-menu/ContextMenuFileRows.vue'
import contextMenuFileRows from '~/components/demos/context-menu/ContextMenuFileRows.vue?highlight'
import ContextMenuHero from '~/components/demos/context-menu/ContextMenuHero.vue'
import contextMenuHero from '~/components/demos/context-menu/ContextMenuHero.vue?highlight'
import ContextMenuInDialog from '~/components/demos/context-menu/ContextMenuInDialog.vue'
import contextMenuInDialog from '~/components/demos/context-menu/ContextMenuInDialog.vue?highlight'
import ContextMenuSubmenu from '~/components/demos/context-menu/ContextMenuSubmenu.vue'
import contextMenuSubmenu from '~/components/demos/context-menu/ContextMenuSubmenu.vue?highlight'
import snippets from '~/snippets/context-menu.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import contextMenuApi from 'virtual:component-api/context-menu'

const description = 'A menu that appears at the pointer on right click or long press.'

useHead({ title: 'Context Menu', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'checkbox-radio', label: 'Checkbox and radio items', depth: 3 as const },
  { id: 'submenus', label: 'Submenus', depth: 3 as const },
  { id: 'controlled', label: 'Controlled and disabled', depth: 3 as const },
  { id: 'list-rows', label: 'List rows with a visible fallback', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Context Menu" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/context-menu`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/context-menu`"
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
      <ComponentExample :snippet="contextMenuHero">
        <ContextMenuHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Context Menu ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        The <code>Trigger</code> is the area that listens for right clicks and long presses; the
        menu opens where the pointer is. Every part after the trigger is the same as in
        <NuxtLink to="/components/menu">Menu</NuxtLink>, so items, groups, checkbox and radio items
        and submenus work the same way.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Use a context menu as a shortcut, not the only way to reach an action. Touch, keyboard and
        screen reader users may never find it, so offer the same actions through a visible control
        too.
      </p>
      <p>
        Parts render no styles. The trigger gets <code>data-popup-open</code> while its menu is
        open, items get <code>data-highlighted</code> under the pointer or keyboard, and the popup
        gets <code>data-starting-style</code> / <code>data-ending-style</code> for transitions. The
        positioner sets <code>--available-height</code> and <code>--transform-origin</code>. Turn
        off text selection on the trigger so a long press opens the menu instead of selecting text.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample
        id="checkbox-radio"
        title="Checkbox and radio items"
        :snippet="contextMenuCheckboxRadio"
      >
        <template #caption>
          <code class="inline-code">CheckboxItem</code> binds a boolean with
          <code class="inline-code">v-model:checked</code> and
          <code class="inline-code">RadioGroup</code> binds one value with
          <code class="inline-code">v-model</code>. The menu stays open while you toggle them.
        </template>
        <ContextMenuCheckboxRadio />
      </ComponentExample>

      <ComponentExample id="submenus" title="Submenus" :snippet="contextMenuSubmenu">
        <template #caption>
          A <code class="inline-code">SubmenuRoot</code> with a
          <code class="inline-code">SubmenuTrigger</code> opens a nested menu next to the item. Long
          lists scroll inside a <code class="inline-code">ScrollArea</code> while the actions below
          stay in place.
        </template>
        <ContextMenuSubmenu />
      </ComponentExample>

      <ComponentExample
        id="controlled"
        title="Controlled and disabled"
        :snippet="contextMenuControlled"
      >
        <template #caption>
          <code class="inline-code">v-model:open</code> holds the open state and
          <code class="inline-code">@open-change</code> reports why it changed. With
          <code class="inline-code">disabled</code> the trigger lets the browser show its own menu.
        </template>
        <ContextMenuControlled />
      </ComponentExample>

      <ComponentExample
        id="list-rows"
        title="List rows with a visible fallback"
        :snippet="contextMenuFileRows"
      >
        <template #caption>
          Each row is a trigger rendered as an <code class="inline-code">li</code> with
          <code class="inline-code">as</code>, and a <code class="inline-code">Menu</code> button
          offers the same actions. <em>Delete…</em> opens a dialog kept outside the menu, so it
          stays open after the menu closes.
        </template>
        <ContextMenuFileRows />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="contextMenuInDialog">
        <template #caption>
          Context menus opened in a modal dialog stay part of its layer: Escape closes the topmost
          menu first, and the toast from <em>Copy link</em> shows above the dialog.
        </template>
        <ContextMenuInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="ContextMenu" :parts="contextMenuApi" />
    </section>
  </DocPage>
</template>
