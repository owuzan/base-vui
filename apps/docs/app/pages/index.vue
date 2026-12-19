<script setup lang="ts">
import { definePageMeta, useHead } from '#imports'
import { Tabs } from '@owuzan/vue-base'
import DeployPanel from '~/components/demos/home/DeployPanel.vue'
import snippets from '~/snippets/home.md?highlight'
import { site } from '~/site'
import { componentNav } from '~/utils/navigation'

definePageMeta({ layout: 'home' })
useHead({ title: '', meta: [{ name: 'description', content: site.description }] })

const principles = [
  {
    title: "Base UI's API, in Vue",
    body: 'Same parts, data attributes and CSS variables as Base UI. Props become v-model, callbacks become events.',
  },
  {
    title: 'Renders on the server',
    body: 'Every part server-renders and hydrates without warnings. Ids match, popups mount after hydration.',
  },
  {
    title: 'Layers that cooperate',
    body: 'A select inside a dialog, a toast over a modal, nested drawers. Focus, Escape and outside clicks go to the right layer.',
  },
  {
    title: 'No styles to override',
    body: 'Nothing ships with a look. Style parts with classes and state attributes, in plain CSS or Tailwind.',
  },
]
</script>

<template>
  <div class="home">
    <section class="home-hero">
      <div class="home-hero-copy">
        <h1 class="home-title">Base UI, for Vue.</h1>
        <p class="home-lead">
          Unstyled, accessible components for Vue 3 and Nuxt. Every part, state attribute and
          behavior follows Base UI, so you bring the design and keep the details.
        </p>
        <div class="home-actions">
          <NuxtLink to="/guides/installation" class="button" data-variant="primary" data-size="lg">
            Get started
          </NuxtLink>
          <NuxtLink to="/components/select" class="button" data-size="lg">
            Browse components
          </NuxtLink>
        </div>
        <CodeBlock :snippet="snippets.install!" class="home-install" />
      </div>

      <div class="home-stage">
        <DeployPanel />
        <p class="home-stage-caption">
          A live panel built from {{ site.name }} parts. Open Deploy, change the branch in the
          select inside the dialog, then notify your team: the toast arrives while the dialog stays
          open.
        </p>
      </div>
    </section>

    <section class="home-principles" aria-label="Why vue-base">
      <div v-for="item in principles" :key="item.title" class="home-principle">
        <h2 class="home-principle-title">{{ item.title }}</h2>
        <p class="home-principle-body">{{ item.body }}</p>
      </div>
    </section>

    <section class="home-styling">
      <div class="home-styling-copy">
        <h2 class="home-heading">Style the state, not the component</h2>
        <p>
          Parts tell you what they are doing through attributes such as
          <code class="inline-code">data-highlighted</code> and
          <code class="inline-code">data-starting-style</code>, and where they are through variables
          such as <code class="inline-code">--anchor-width</code>. Write the CSS once; the behavior
          is already there.
        </p>
      </div>
      <Tabs.Root default-value="template" class="home-tabs">
        <Tabs.List class="tabs-list" data-variant="segmented" aria-label="Example source">
          <Tabs.Tab value="template" class="tab">Template</Tabs.Tab>
          <Tabs.Tab value="styles" class="tab">CSS</Tabs.Tab>
          <Tabs.Indicator class="tabs-indicator" />
        </Tabs.List>
        <Tabs.Panel value="template" class="home-tab-panel">
          <CodeBlock :snippet="snippets.usage!" />
        </Tabs.Panel>
        <Tabs.Panel value="styles" class="home-tab-panel">
          <CodeBlock :snippet="snippets.styles!" />
        </Tabs.Panel>
      </Tabs.Root>
    </section>

    <section class="home-components">
      <div class="home-components-header">
        <h2 class="home-heading">Components</h2>
        <p>{{ componentNav.length }} components, ported part for part.</p>
      </div>
      <ul class="home-component-grid">
        <li v-for="item in componentNav" :key="item.label">
          <NuxtLink v-if="item.to" :to="item.to" class="home-component">
            {{ item.label }}
          </NuxtLink>
          <span v-else class="home-component" role="link" aria-disabled="true" data-pending>
            {{ item.label }}
            <span class="badge-soon">Soon</span>
          </span>
        </li>
      </ul>
    </section>
  </div>
</template>
