<script setup lang="ts">
import { Tooltip } from 'base-vui-core'
import { PhCheck, PhCopy } from '@phosphor-icons/vue'
import { ref } from 'vue'

const apiKey = 'sk_live_51HqLyjWDarjtT1zdp7dc'
const open = ref(false)
const status = ref<'idle' | 'copied' | 'failed'>('idle')

async function copy() {
  open.value = true
  try {
    await navigator.clipboard.writeText(apiKey)
    status.value = 'copied'
  } catch {
    status.value = 'failed'
  }
}

function onOpenChangeComplete(isOpen: boolean) {
  if (!isOpen) status.value = 'idle'
}
</script>

<template>
  <div class="tooltip-key">
    <span class="tooltip-key-value">{{ apiKey }}</span>
    <Tooltip.Root v-model:open="open" @open-change-complete="onOpenChangeComplete">
      <Tooltip.Trigger
        class="button"
        data-variant="ghost"
        data-shape="square"
        data-size="sm"
        aria-label="Copy API key"
        :close-on-click="false"
        @click="copy"
      >
        <PhCheck v-if="status === 'copied'" :size="16" />
        <PhCopy v-else :size="16" />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner class="positioner" :side-offset="8">
          <Tooltip.Popup class="tooltip-popup">
            <Tooltip.Arrow class="tooltip-arrow" />
            <template v-if="status === 'copied'">Copied</template>
            <template v-else-if="status === 'failed'">Press ⌘C to copy</template>
            <template v-else>Copy to clipboard</template>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  </div>
  <p class="demo-readout">
    Open: <output data-testid="copy-open">{{ open }}</output>
  </p>
</template>
