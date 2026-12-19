<script setup lang="ts">
import { useHead } from '#imports'
import { PhBookOpenText, PhGithubLogo } from '@phosphor-icons/vue'
import DirectionProviderHero from '~/components/demos/direction-provider/DirectionProviderHero.vue'
import directionProviderHero from '~/components/demos/direction-provider/DirectionProviderHero.vue?highlight'
import DirectionProviderMenu from '~/components/demos/direction-provider/DirectionProviderMenu.vue'
import directionProviderMenu from '~/components/demos/direction-provider/DirectionProviderMenu.vue?highlight'
import DirectionProviderSwitch from '~/components/demos/direction-provider/DirectionProviderSwitch.vue'
import directionProviderSwitch from '~/components/demos/direction-provider/DirectionProviderSwitch.vue?highlight'
import snippets from '~/snippets/direction-provider.md?highlight'
import install from '~/snippets/install.md?highlight'
import { site } from '~/site'
import directionProviderApi from 'virtual:component-api/direction-provider'

const description = 'Enables right-to-left behavior for the components inside it.'

useHead({ title: 'Direction Provider', meta: [{ name: 'description', content: description }] })

const toc = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'reading-the-direction', label: 'Reading the direction', depth: 3 as const },
  { id: 'examples', label: 'Examples' },
  { id: 'switching-direction', label: 'Switching direction', depth: 3 as const },
  { id: 'portaled-popups', label: 'Portaled popups', depth: 3 as const },
  { id: 'api-reference', label: 'API reference' },
]
</script>

<template>
  <DocPage title="Direction Provider" :description="description" :toc="toc">
    <template #links>
      <a
        :href="`${site.sourceBase}/direction-provider`"
        class="doc-link"
        target="_blank"
        rel="noopener noreferrer"
        title="View source on GitHub"
        aria-label="View source on GitHub"
      >
        <PhGithubLogo :size="22" weight="fill" />
      </a>
      <a
        href="https://base-ui.com/react/utils/direction-provider"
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
      <ComponentExample :snippet="directionProviderHero">
        <DirectionProviderHero />
      </ComponentExample>
    </section>

    <section class="prose">
      <DocHeading id="installation">Installation</DocHeading>
      <p>
        Direction Provider ships in the main package. Import the component, and the composable if
        you need to read the direction.
      </p>
      <CodeBlock :snippet="install.pnpm!" />
      <CodeBlock :snippet="snippets.import!" />
    </section>

    <section class="prose">
      <DocHeading id="usage">Usage</DocHeading>
      <p>
        Wrap your app, or the part of it that reads right to left, in a
        <code>DirectionProvider</code>. Components inside it then flip their keyboard navigation and
        positioning: arrow keys follow the visual order in sliders, tabs, toolbars, menus and radio
        groups, and submenus open toward the inline end.
      </p>
      <p>
        The provider renders no element and does not set the <code>dir</code> attribute, so text
        layout is still up to you. Set <code>dir="rtl"</code> on <code>&lt;html&gt;</code> or on a
        container next to the provider.
      </p>
      <CodeBlock :snippet="snippets.anatomy!" />

      <DocHeading id="reading-the-direction" :level="3">Reading the direction</DocHeading>
      <p>
        <code>useDirection()</code> returns the direction of the nearest provider as a computed ref,
        <code>'ltr'</code> when there is none. Use it in your own wrappers, for example to set
        <code>dir</code> on popups that are portaled out of the container that carries it.
      </p>
      <CodeBlock :snippet="snippets['use-direction']!" />
    </section>

    <section>
      <div class="prose">
        <DocHeading id="examples">Examples</DocHeading>
      </div>

      <ComponentExample
        id="switching-direction"
        title="Switching direction"
        :snippet="directionProviderSwitch"
      >
        <template #caption>
          Bind <code class="inline-code">direction</code> and <code class="inline-code">dir</code>
          to the same value to switch at runtime. In right to left, ArrowLeft moves to the next tab
          and raises the slider.
        </template>
        <DirectionProviderSwitch />
      </ComponentExample>

      <ComponentExample
        id="portaled-popups"
        title="Portaled popups"
        :snippet="directionProviderMenu"
      >
        <template #caption>
          The provider makes the submenu open to the left, but the popups are portaled to the body,
          outside the <code class="inline-code">dir="rtl"</code> container. Set
          <code class="inline-code">dir</code> on each positioner so their text lays out right to
          left too.
        </template>
        <DirectionProviderMenu />
      </ComponentExample>
    </section>

    <section>
      <div class="prose">
        <DocHeading id="api-reference">API reference</DocHeading>
      </div>
      <ApiReference namespace="DirectionProvider" :parts="directionProviderApi" />

      <section class="api-part" aria-labelledby="api-use-direction">
        <DocHeading id="api-use-direction" :level="3">useDirection</DocHeading>
        <p class="api-part-description">
          Returns the text direction of the nearest
          <code class="inline-code">DirectionProvider</code>. Takes no arguments.
        </p>
        <div class="props-table">
          <table>
            <caption class="sr-only">
              useDirection return value
            </caption>
            <thead>
              <tr>
                <th scope="col" data-col="name">Returns</th>
                <th scope="col" data-col="type">Type</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="props-name">direction</code></td>
                <td><code class="props-type">ComputedRef&lt;'ltr' | 'rtl'&gt;</code></td>
                <td class="props-description">
                  The direction from the nearest provider, <code>'ltr'</code> without one. Updates
                  when the provider's <code>direction</code> changes.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>
  </DocPage>
</template>
