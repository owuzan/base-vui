<script setup lang="ts">
import { ScrollArea, Tabs } from 'base-vui-core'

const build = [
  'Cloning github.com/acme/marketing-site (main, 4f2c9e1)',
  'Restoring build cache from the previous deployment',
  'Running "pnpm install --frozen-lockfile"',
  'Lockfile is up to date, resolution step is skipped',
  'Packages: +812',
  'Progress: resolved 812, reused 806, downloaded 6, added 812',
  'Done in 6.4s',
  'Running "pnpm build"',
  'vite v7.1.4 building for production...',
  'transforming (1204) src/components/PricingTable.vue',
  '1311 modules transformed.',
  'dist/index.html                   1.92 kB',
  'dist/assets/index-BfE3k2.css     38.40 kB',
  'dist/assets/vendor-Dq8xP1.js    142.77 kB',
  'dist/assets/index-C7mN0a.js      61.05 kB',
  'built in 8.92s',
  'Prerendering 24 routes',
  'Generated sitemap.xml',
  'Uploading 96 files (2.1 MB)',
  'Upload complete',
  'Assigning domains',
  'marketing-site.example.dev',
  'Build completed in 31s',
  'Deployment is ready',
]
const runtime = Array.from({ length: 24 }, (_, i) => {
  const routes = ['/', '/pricing', '/api/session', '/blog', '/api/subscribe', '/docs']
  const status = i === 9 ? 404 : i === 17 ? 500 : 200
  return `12:04:${String(i * 2).padStart(2, '0')}  GET ${routes[i % 6]}  ${status}  ${40 + ((i * 37) % 160)}ms`
})

const logs = [
  { value: 'build', label: 'Build logs', lines: build },
  { value: 'runtime', label: 'Runtime logs', lines: runtime },
]
</script>

<template>
  <Tabs.Root default-value="build" class="tabs-card">
    <Tabs.List class="tabs-list" data-variant="underline" aria-label="Deployment logs">
      <Tabs.Tab v-for="log in logs" :key="log.value" :value="log.value" class="tab">
        {{ log.label }}
      </Tabs.Tab>
      <Tabs.Indicator class="tabs-indicator" />
    </Tabs.List>
    <Tabs.Panel
      v-for="log in logs"
      :key="log.value"
      :value="log.value"
      keep-mounted
      class="tabs-log-panel"
    >
      <ScrollArea.Root class="scroll-area">
        <ScrollArea.Viewport class="scroll-area-viewport tabs-log-viewport" :aria-label="log.label">
          <ol class="tabs-log">
            <li v-for="(line, i) in log.lines" :key="i">{{ line }}</li>
          </ol>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
          <ScrollArea.Thumb class="scrollbar-thumb" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </Tabs.Panel>
  </Tabs.Root>
</template>
