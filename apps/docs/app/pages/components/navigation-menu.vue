<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import NavigationMenuAnimated from '~/components/demos/navigation-menu/NavigationMenuAnimated.vue'
import navigationMenuAnimated from '~/components/demos/navigation-menu/NavigationMenuAnimated.vue?highlight'
import NavigationMenuCustomLinks from '~/components/demos/navigation-menu/NavigationMenuCustomLinks.vue'
import navigationMenuCustomLinks from '~/components/demos/navigation-menu/NavigationMenuCustomLinks.vue?highlight'
import NavigationMenuHero from '~/components/demos/navigation-menu/NavigationMenuHero.vue'
import navigationMenuHero from '~/components/demos/navigation-menu/NavigationMenuHero.vue?highlight'
import NavigationMenuInDialog from '~/components/demos/navigation-menu/NavigationMenuInDialog.vue'
import navigationMenuInDialog from '~/components/demos/navigation-menu/NavigationMenuInDialog.vue?highlight'
import NavigationMenuInline from '~/components/demos/navigation-menu/NavigationMenuInline.vue'
import navigationMenuInline from '~/components/demos/navigation-menu/NavigationMenuInline.vue?highlight'
import NavigationMenuLarge from '~/components/demos/navigation-menu/NavigationMenuLarge.vue'
import navigationMenuLarge from '~/components/demos/navigation-menu/NavigationMenuLarge.vue?highlight'
import NavigationMenuNested from '~/components/demos/navigation-menu/NavigationMenuNested.vue'
import navigationMenuNested from '~/components/demos/navigation-menu/NavigationMenuNested.vue?highlight'
import NavigationMenuVertical from '~/components/demos/navigation-menu/NavigationMenuVertical.vue'
import navigationMenuVertical from '~/components/demos/navigation-menu/NavigationMenuVertical.vue?highlight'
import snippets from '~/snippets/navigation-menu.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import navigationMenuApi from 'virtual:component-api/navigation-menu'

const description = 'A collection of links and menus for website navigation.'

useHead({ title: 'Navigation Menu', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'vertical', label: 'Vertical and controlled', depth: 3 as const },
  { id: 'nested', label: 'Nested submenus', depth: 3 as const },
  { id: 'nested-inline', label: 'Nested inline submenus', depth: 3 as const },
  { id: 'custom-links', label: 'Custom links', depth: 3 as const },
  { id: 'large-menus', label: 'Large menus', depth: 3 as const },
  { id: 'dialog', label: 'Inside a dialog', depth: 3 as const },
  { id: 'closing-animations', label: 'Closing animations', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Navigation Menu" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/navigation-menu`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        :href="`${site.baseUiDocs}/navigation-menu`"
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
      <ComponentExample :snippet="navigationMenuHero">
        <NavigationMenuHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>Navigation Menu ships in the main package. Import the namespace and use its parts.</p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Each <code>Item</code> holds a <code>Trigger</code> and its <code>Content</code>, or a
        single <code>Link</code>. There is one popup per menu: the open item's content is rendered
        into the <code>Viewport</code>, so moving between triggers swaps the content in place while
        the popup follows the trigger and resizes.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />
      <p>
        Parts render no styles. Size the popup with <code>--popup-width</code> and
        <code>--popup-height</code> so it can animate between contents, slide contents with
        <code>data-activation-direction</code>, and turn off positioner transitions while it has
        <code>data-instant</code>, which is set on a fresh open.
      </p>
      <CodeBlock :snippet="snippets.styling!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample
        id="vertical"
        title="Vertical and controlled"
        :snippet="navigationMenuVertical"
      >
        <template #caption>
          With <code class="inline-code">orientation="vertical"</code>, the up and down arrows move
          between items and the right arrow opens one. Give items a
          <code class="inline-code">value</code> and bind
          <code class="inline-code">v-model</code> to read or set the open item;
          <code class="inline-code">value-change</code> says why it changed.
        </template>
        <NavigationMenuVertical />
      </ComponentExample>

      <ComponentExample id="nested" title="Nested submenus" :snippet="navigationMenuNested">
        <template #caption>
          A <code class="inline-code">Root</code> placed inside a
          <code class="inline-code">Content</code> becomes a submenu with its own popup. Clicking a
          link with <code class="inline-code">close-on-click</code> closes the submenu and every
          menu above it.
        </template>
        <NavigationMenuNested />
      </ComponentExample>

      <ComponentExample
        id="nested-inline"
        title="Nested inline submenus"
        :snippet="navigationMenuInline"
      >
        <template #caption>
          To keep the second level in the same panel, leave out the nested
          <code class="inline-code">Portal</code> and render its
          <code class="inline-code">Viewport</code> next to the list. A
          <code class="inline-code">default-value</code> shows the first section right away.
        </template>
        <NavigationMenuInline />
      </ComponentExample>

      <ComponentExample id="custom-links" title="Custom links" :snippet="navigationMenuCustomLinks">
        <template #caption>
          Render your router's link with <code class="inline-code">as-child</code> for client-side
          navigation, and set <code class="inline-code">active</code> on the link for the current
          page, which adds <code class="inline-code">aria-current="page"</code>.
        </template>
        <NavigationMenuCustomLinks />
      </ComponentExample>

      <ComponentExample id="large-menus" title="Large menus" :snippet="navigationMenuLarge">
        <template #caption>
          Cap the content at <code class="inline-code">--available-height</code> and scroll it in a
          Scroll Area, whose scrollbars stay hidden while contents slide in and out.
        </template>
        <NavigationMenuLarge />
      </ComponentExample>

      <ComponentExample id="dialog" title="Inside a dialog" :snippet="navigationMenuInDialog">
        <template #caption>
          The popup is portaled out of the dialog but stays part of its layer: Escape closes the
          menu first and the dialog on the next press, and clicking elsewhere in the dialog only
          closes the menu.
        </template>
        <NavigationMenuInDialog />
      </ComponentExample>

      <ComponentExample
        id="closing-animations"
        title="Closing animations"
        :snippet="navigationMenuAnimated"
      >
        <template #caption>
          To animate the close with JavaScript, call
          <code class="inline-code">details.preventUnmountOnClose()</code> when the value becomes
          <code class="inline-code">null</code>, then <code class="inline-code">unmount()</code>
          through a template ref on the root once the animation ends. Close it from code with
          <code class="inline-code">close()</code> rather than setting the value to
          <code class="inline-code">null</code>.
        </template>
        <NavigationMenuAnimated />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="NavigationMenu" :parts="navigationMenuApi" />
    </section>
  </DocPage>
</template>
