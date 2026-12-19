<script setup lang="ts">
import { definePageMeta, useHead } from '#imports'
import {
  PhCheck,
  PhCopy,
  PhGithubLogo,
  PhKeyboard,
  PhPaintBrush,
  PhArrowsLeftRight,
  PhHardDrives,
} from '@phosphor-icons/vue'
import { onBeforeUnmount, ref } from 'vue'
import HomeAlerts from '~/components/demos/home/HomeAlerts.vue'
import snippets from '~/snippets/home.md?highlight'
import { site } from '~/site'
import { componentNav } from '~/utils/navigation'

definePageMeta({ layout: 'home' })
useHead({ title: '', meta: [{ name: 'description', content: site.description }] })

const installCommand = `pnpm add ${site.packageName}`
const componentCount = componentNav.length
const firstComponent = componentNav.find((item) => item.to)?.to ?? '/guides/installation'

const points = [
  {
    icon: PhPaintBrush,
    title: 'No styles to override',
    body: 'Parts ship without a look. Style them with classes, state attributes and CSS variables, in plain CSS or Tailwind.',
  },
  {
    icon: PhKeyboard,
    title: 'Accessible by default',
    body: 'Roles, labels, focus management and keyboard support are built in and tested in real browsers.',
  },
  {
    icon: PhHardDrives,
    title: 'Ready for Nuxt and SSR',
    body: 'Every part renders on the server and hydrates without warnings. Popups mount after hydration.',
  },
  {
    icon: PhArrowsLeftRight,
    title: "Base UI's API, in Vue",
    body: 'Same parts, data attributes and CSS variables. Props become v-model, callbacks become events.',
  },
]

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copyInstall() {
  try {
    await navigator.clipboard.writeText(installCommand)
  } catch {
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1500)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="home">
    <section class="home-hero" aria-labelledby="home-title">
      <div class="home-hero-copy">
        <h1 id="home-title" class="home-title">Base UI, for Vue.</h1>
        <p class="home-lead">
          Unstyled, accessible Vue 3 components. An unofficial port of
          <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">Base UI</a>
          with the same parts, states and behavior. You bring the design.
        </p>
        <div class="home-actions">
          <NuxtLink to="/guides/installation" class="button" data-variant="primary" data-size="lg">
            Get started
          </NuxtLink>
          <a
            :href="site.github"
            class="button"
            data-size="lg"
            target="_blank"
            rel="noopener noreferrer"
          >
            <PhGithubLogo :size="18" />
            GitHub
          </a>
        </div>
        <div class="home-install">
          <code
            ><span class="home-install-prompt" aria-hidden="true">$</span>{{ installCommand }}</code
          >
          <button
            type="button"
            class="button"
            data-variant="ghost"
            data-shape="square"
            data-size="sm"
            :aria-label="copied ? 'Copied' : 'Copy install command'"
            @click="copyInstall"
          >
            <PhCheck v-if="copied" :size="16" />
            <PhCopy v-else :size="16" />
          </button>
        </div>
      </div>

      <div class="home-stage">
        <HomeAlerts />
      </div>
    </section>

    <section class="home-points" aria-labelledby="home-points-title">
      <h2 id="home-points-title" class="home-heading">Behavior included. Styling is yours.</h2>
      <ul class="home-point-list">
        <li v-for="point in points" :key="point.title" class="home-point">
          <span class="home-point-icon" aria-hidden="true"
            ><component :is="point.icon" :size="20"
          /></span>
          <h3 class="home-point-title">{{ point.title }}</h3>
          <p class="home-point-body">{{ point.body }}</p>
        </li>
      </ul>
    </section>

    <section class="home-parity" aria-labelledby="home-parity-title">
      <div class="home-parity-copy">
        <h2 id="home-parity-title" class="home-heading">The anatomy you know from Base UI</h2>
        <p>
          {{ site.name }} follows
          <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">Base UI</a> part
          for part: the same anatomy, the same data attributes, the same CSS variables. Its guides
          and styling recipes carry over to Vue. Base UI is built by the MUI team; this port is a
          community project and is not affiliated with them.
        </p>
        <NuxtLink to="/guides/styling" class="home-text-link">Read the styling guide</NuxtLink>
      </div>
      <div class="home-parity-code">
        <CodeBlock :snippet="snippets.usage!" />
        <CodeBlock :snippet="snippets.styles!" />
      </div>
    </section>

    <section class="home-cta" aria-labelledby="home-cta-title">
      <h2 id="home-cta-title" class="home-cta-title">Start with one component.</h2>
      <p class="home-cta-body">
        {{ componentCount }} components, ported part for part. Install the package, import a part
        and style it your way.
      </p>
      <div class="home-actions">
        <NuxtLink to="/guides/installation" class="button" data-variant="primary" data-size="lg">
          Get started
        </NuxtLink>
        <NuxtLink :to="firstComponent" class="button" data-size="lg">Browse components</NuxtLink>
      </div>
    </section>
  </div>
</template>
