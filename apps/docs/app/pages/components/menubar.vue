<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import MenubarCheckboxRadio from '~/components/demos/menubar/MenubarCheckboxRadio.vue'
import menubarCheckboxRadio from '~/components/demos/menubar/MenubarCheckboxRadio.vue?highlight'
import MenubarDisabled from '~/components/demos/menubar/MenubarDisabled.vue'
import menubarDisabled from '~/components/demos/menubar/MenubarDisabled.vue?highlight'
import MenubarHero from '~/components/demos/menubar/MenubarHero.vue'
import menubarHero from '~/components/demos/menubar/MenubarHero.vue?highlight'
import MenubarInDialog from '~/components/demos/menubar/MenubarInDialog.vue'
import menubarInDialog from '~/components/demos/menubar/MenubarInDialog.vue?highlight'
import MenubarNonModal from '~/components/demos/menubar/MenubarNonModal.vue'
import menubarNonModal from '~/components/demos/menubar/MenubarNonModal.vue?highlight'
import MenubarVertical from '~/components/demos/menubar/MenubarVertical.vue'
import menubarVertical from '~/components/demos/menubar/MenubarVertical.vue?highlight'
import snippets from '~/snippets/menubar.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import menubarApi from 'virtual:component-api/menubar'

const description = 'A bar of menus that gives quick access to the commands of an application.'

useHead({ title: 'Menubar', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'checkbox-radio', label: 'Checkbox and radio items', depth: 3 as const },
  { id: 'vertical', label: 'Vertical orientation', depth: 3 as const },
  { id: 'non-modal', label: 'Non-modal menus', depth: 3 as const },
  { id: 'disabled', label: 'Disabled', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Menubar" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/menubar`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/menubar`"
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
      <ComponentExample :snippet="menubarHero">
        <MenubarHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        Menubar ships in the main package. It is a single component that hosts
        <NuxtLink to="/components/menu">Menu</NuxtLink> parts, so import both.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Put one <code>Menu.Root</code> per menu inside <code>Menubar</code>. Each menu is built from
        the regular <NuxtLink to="/components/menu">Menu</NuxtLink> parts, including submenus,
        groups, checkbox and radio items.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        The bar has a single tab stop. The arrow keys along its orientation move between triggers,
        and <kbd class="kbd">↓</kbd> (<kbd class="kbd">→</kbd> in a vertical bar) opens the focused
        menu. While a menu is open, the arrow keys across the bar and hovering another trigger
        switch straight to the neighboring menu. Disabled triggers are skipped.
      </p>
      <p>
        Menubar renders no styles. It sets <code>data-orientation</code>,
        <code>data-has-submenu-open</code> while one of its menus is open and
        <code>data-modal</code>. Triggers get <code>data-popup-open</code> and
        <code>data-disabled</code>, and popups opened while another menu of the bar was open get
        <code>data-instant</code> so you can skip their transition.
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
        :snippet="menubarCheckboxRadio"
      >
        <template #caption>
          Menus in a bar support every Menu item:
          <code class="inline-code">CheckboxItem</code> binds a boolean with
          <code class="inline-code">v-model:checked</code>, and
          <code class="inline-code">RadioGroup</code> binds one value with
          <code class="inline-code">v-model</code>, here inside a submenu.
        </template>
        <MenubarCheckboxRadio />
      </ComponentExample>

      <ComponentExample id="vertical" title="Vertical orientation" :snippet="menubarVertical">
        <template #caption>
          <code class="inline-code">orientation="vertical"</code> stacks the triggers: the up and
          down arrows move between them, and menus open to the side with <kbd class="kbd">→</kbd>.
        </template>
        <MenubarVertical />
      </ComponentExample>

      <ComponentExample id="non-modal" title="Non-modal menus" :snippet="menubarNonModal">
        <template #caption>
          Menus of a bar are modal by default: the page stops scrolling while one is open. Set
          <code class="inline-code">:modal="false"</code> for tool bars that sit next to content
          people keep working on, so the page scrolls and the note stays one click away.
        </template>
        <MenubarNonModal />
      </ComponentExample>

      <ComponentExample id="disabled" title="Disabled" :snippet="menubarDisabled">
        <template #caption>
          <code class="inline-code">disabled</code> on <code class="inline-code">Menubar</code>
          disables every trigger at once. To disable a single menu, set
          <code class="inline-code">disabled</code> on its
          <code class="inline-code">Menu.Root</code>, like <em>Help</em> in the first example.
        </template>
        <MenubarDisabled />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="menubarInDialog">
        <template #caption>
          Menus opened in a modal dialog stay part of its layer: Escape closes the menu before the
          dialog, <em>Resize…</em> opens a nested dialog on top, and the export toasts show above
          the modal.
        </template>
        <MenubarInDialog />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="Menubar" :parts="menubarApi" />
    </section>
  </DocPage>
</template>
