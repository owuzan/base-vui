<script setup lang="ts">
import { useRoute } from '#imports'
import { navigation } from '~/utils/navigation'

const route = useRoute()
</script>

<template>
  <nav class="site-nav" aria-label="Documentation">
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
          <span v-else class="site-nav-link" data-pending>
            {{ item.label }}
          </span>
        </li>
      </ul>
    </div>
  </nav>
</template>
