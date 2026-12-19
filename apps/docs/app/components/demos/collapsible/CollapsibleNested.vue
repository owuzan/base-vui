<script setup lang="ts">
import { Collapsible } from 'base-vui-core'
import { PhCaretRight, PhFileTs, PhFileVue, PhFolder, PhFolderOpen } from '@phosphor-icons/vue'

const folders = [
  { name: 'components', files: ['AppHeader.vue', 'AppSidebar.vue', 'UserMenu.vue'] },
  { name: 'composables', files: ['useAuth.ts', 'useProjects.ts'] },
  { name: 'pages', files: ['index.vue', 'settings.vue'] },
]
</script>

<template>
  <div class="collapsible-tree">
    <Collapsible.Root v-slot="{ open }" default-open>
      <Collapsible.Trigger class="collapsible-tree-item">
        <PhCaretRight class="collapsible-trigger-icon" :size="12" weight="bold" />
        <PhFolderOpen v-if="open" class="collapsible-tree-icon" :size="16" />
        <PhFolder v-else class="collapsible-tree-icon" :size="16" />
        src
      </Collapsible.Trigger>
      <Collapsible.Panel keep-mounted class="collapsible-panel collapsible-tree-children">
        <Collapsible.Root
          v-for="folder in folders"
          :key="folder.name"
          v-slot="{ open: folderOpen }"
          :default-open="folder.name === 'components'"
        >
          <Collapsible.Trigger class="collapsible-tree-item">
            <PhCaretRight class="collapsible-trigger-icon" :size="12" weight="bold" />
            <PhFolderOpen v-if="folderOpen" class="collapsible-tree-icon" :size="16" />
            <PhFolder v-else class="collapsible-tree-icon" :size="16" />
            {{ folder.name }}
          </Collapsible.Trigger>
          <Collapsible.Panel class="collapsible-panel collapsible-tree-children">
            <span v-for="file in folder.files" :key="file" class="collapsible-tree-file">
              <PhFileVue v-if="file.endsWith('.vue')" :size="16" />
              <PhFileTs v-else :size="16" />
              {{ file }}
            </span>
          </Collapsible.Panel>
        </Collapsible.Root>
        <span class="collapsible-tree-file"><PhFileTs :size="16" /> main.ts</span>
      </Collapsible.Panel>
    </Collapsible.Root>
    <span class="collapsible-tree-file collapsible-tree-root-file">
      <PhFileTs :size="16" /> nuxt.config.ts
    </span>
  </div>
</template>
