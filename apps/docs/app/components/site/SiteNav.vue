<script setup lang="ts">
import { useRoute } from '#imports'
import { nextTick, onMounted, useTemplateRef, watch } from 'vue'
import { navigation } from '~/utils/navigation'

const route = useRoute()
const nav = useTemplateRef<HTMLElement>('nav')

// Scrolls only the nav's own scroll container, never the page.
function revealActive() {
  const link = nav.value?.querySelector<HTMLElement>('[aria-current="page"]')
  const scroller = nav.value?.parentElement
  if (!link || !scroller) return
  const top = link.getBoundingClientRect().top - scroller.getBoundingClientRect().top
  if (top < 0 || top + link.offsetHeight > scroller.clientHeight) {
    scroller.scrollTop += top - scroller.clientHeight / 2
  }
}

onMounted(revealActive)
watch(
  () => route.path,
  () => nextTick(revealActive),
)
</script>

<template>
  <nav ref="nav" class="site-nav" aria-label="Documentation">
    <div v-for="section in navigation" :key="section.title" class="site-nav-section">
      <p class="site-nav-title">{{ section.title }}</p>
      <ul>
        <li v-for="item in section.items" :key="item.label">
          <NuxtLink
            v-if="item.to"
            :to="item.to"
            class="site-nav-link"
            :aria-current="route.path === item.to ? 'page' : undefined"
          >
            {{ item.label }}
          </NuxtLink>
          <span v-else class="site-nav-link" role="link" aria-disabled="true" data-pending>
            {{ item.label }}
            <span class="badge-soon">Soon</span>
          </span>
        </li>
      </ul>
    </div>
  </nav>
</template>
