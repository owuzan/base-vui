<script setup lang="ts">
import { Collapsible } from 'base-vui-core'
import { PhChartBar, PhGear, PhHouse, PhSidebarSimple, PhUsers } from '@phosphor-icons/vue'

const links = [
  { label: 'Overview', icon: PhHouse, current: true },
  { label: 'Analytics', icon: PhChartBar, current: false },
  { label: 'Members', icon: PhUsers, current: false },
  { label: 'Settings', icon: PhGear, current: false },
]
</script>

<template>
  <Collapsible.Root default-open class="collapsible-frame">
    <Collapsible.Panel as="nav" class="collapsible-sidebar" aria-label="Workspace">
      <div class="collapsible-sidebar-content">
        <a
          v-for="link in links"
          :key="link.label"
          href="#"
          class="collapsible-sidebar-link"
          :aria-current="link.current ? 'page' : undefined"
          @click.prevent
        >
          <component :is="link.icon" :size="16" />
          {{ link.label }}
        </a>
      </div>
    </Collapsible.Panel>
    <div class="collapsible-main">
      <div class="collapsible-main-header">
        <Collapsible.Trigger
          v-slot="{ open }"
          class="button"
          data-variant="ghost"
          data-shape="square"
          data-size="sm"
        >
          <PhSidebarSimple :size="16" />
          <span class="sr-only">{{ open ? 'Hide sidebar' : 'Show sidebar' }}</span>
        </Collapsible.Trigger>
        <span class="collapsible-main-title">Overview</span>
      </div>
      <p class="collapsible-main-text">
        3 deployments today. The last one finished 12 minutes ago without errors.
      </p>
    </div>
  </Collapsible.Root>
</template>
