<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import MenuCheckboxRadio from '~/components/demos/menu/MenuCheckboxRadio.vue'
import menuCheckboxRadio from '~/components/demos/menu/MenuCheckboxRadio.vue?highlight'
import MenuDetached from '~/components/demos/menu/MenuDetached.vue'
import menuDetached from '~/components/demos/menu/MenuDetached.vue?highlight'
import MenuFilter from '~/components/demos/menu/MenuFilter.vue'
import menuFilter from '~/components/demos/menu/MenuFilter.vue?highlight'
import MenuHero from '~/components/demos/menu/MenuHero.vue'
import menuHero from '~/components/demos/menu/MenuHero.vue?highlight'
import MenuHover from '~/components/demos/menu/MenuHover.vue'
import menuHover from '~/components/demos/menu/MenuHover.vue?highlight'
import MenuInDialog from '~/components/demos/menu/MenuInDialog.vue'
import menuInDialog from '~/components/demos/menu/MenuInDialog.vue?highlight'
import MenuOpenDialog from '~/components/demos/menu/MenuOpenDialog.vue'
import menuOpenDialog from '~/components/demos/menu/MenuOpenDialog.vue?highlight'
import MenuSubmenu from '~/components/demos/menu/MenuSubmenu.vue'
import menuSubmenu from '~/components/demos/menu/MenuSubmenu.vue?highlight'
import snippets from '~/snippets/menu.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import menuApi from 'virtual:component-api/menu'

const description = 'A list of actions in a popup, opened from a button.'

useHead({ title: 'Menu', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'checkbox-radio', label: 'Checkbox and radio items', depth: 3 as const },
  { id: 'submenus', label: 'Submenus', depth: 3 as const },
  { id: 'hover-links', label: 'Open on hover with links', depth: 3 as const },
  { id: 'filtering', label: 'Filtering', depth: 3 as const },
  { id: 'detached-triggers', label: 'Detached triggers', depth: 3 as const },
  { id: 'open-dialog', label: 'Opening a dialog', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Menu" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/menu`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/menu`"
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
      <ComponentExample :snippet="menuHero">
        <MenuHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Menu ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Compose the parts you need. Nested menus repeat the <code>Portal</code> to
        <code>Popup</code> parts inside a <code>SubmenuRoot</code>.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        To filter the items, wrap the root in a <code>FilterProvider</code> and put the items in a
        <code>List</code> next to the <code>Input</code>.
      </p>
      <CodeBlock :snippet="snippets.filtering!" />
      <p>
        Parts render no styles. Target them with classes and the data attributes they expose:
        <code>data-highlighted</code> on the item under the pointer or keyboard,
        <code>data-popup-open</code> on the trigger of an open menu, <code>data-checked</code> on
        checkbox and radio items, and <code>data-starting-style</code> /
        <code>data-ending-style</code> for transitions. The positioner sets CSS variables such as
        <code>--available-height</code> and <code>--transform-origin</code>.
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
        :snippet="menuCheckboxRadio"
      >
        <template #caption>
          <code class="inline-code">CheckboxItem</code> binds a boolean with
          <code class="inline-code">v-model:checked</code>, and
          <code class="inline-code">RadioGroup</code> binds one value with
          <code class="inline-code">v-model</code>. Both keep the menu open while you toggle.
        </template>
        <MenuCheckboxRadio />
      </ComponentExample>

      <ComponentExample id="submenus" title="Submenus" :snippet="menuSubmenu">
        <template #caption>
          A <code class="inline-code">SubmenuRoot</code> with a
          <code class="inline-code">SubmenuTrigger</code> opens a nested menu on hover, click or the
          arrow key that points to it.
        </template>
        <MenuSubmenu />
      </ComponentExample>

      <ComponentExample id="hover-links" title="Open on hover with links" :snippet="menuHover">
        <template #caption>
          <code class="inline-code">open-on-hover</code> opens the menu when the pointer rests on
          the trigger. <code class="inline-code">LinkItem</code> renders an anchor, so links keep
          their native behavior such as opening in a new tab.
        </template>
        <MenuHover />
      </ComponentExample>

      <ComponentExample id="filtering" title="Filtering" :snippet="menuFilter">
        <template #caption>
          <code class="inline-code">FilterProvider</code> hides the items that do not match the
          <code class="inline-code">Input</code>, and the arrow keys move through the matches while
          you type. The list scrolls in a <code class="inline-code">ScrollArea</code>.
        </template>
        <MenuFilter />
      </ComponentExample>

      <ComponentExample id="detached-triggers" title="Detached triggers" :snippet="menuDetached">
        <template #caption>
          One menu serves every row: each trigger connects with
          <code class="inline-code">Menu.createHandle()</code> and passes its row as
          <code class="inline-code">payload</code>, which the root slot reads.
        </template>
        <MenuDetached />
      </ComponentExample>

      <ComponentExample id="open-dialog" title="Opening a dialog" :snippet="menuOpenDialog">
        <template #caption>
          Keep the dialog outside the menu and open it with
          <code class="inline-code">v-model:open</code> from an item's click handler, so it stays
          open after the menu closes.
        </template>
        <MenuOpenDialog />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="menuInDialog">
        <template #caption>
          Menus and submenus opened in a modal dialog stay part of its layer: Escape closes only the
          topmost menu, and the toast from <em>Copy invite link</em> shows above the dialog.
        </template>
        <MenuInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Menu" :parts="menuApi" />
    </section>
  </DocPage>
</template>
