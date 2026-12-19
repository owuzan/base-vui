<script setup lang="ts">
import { Toggle, Tooltip } from 'base-vui-core'
import { PhArrowUDownLeft, PhListNumbers, PhParagraph } from '@phosphor-icons/vue'
import { computed, reactive } from 'vue'

const options = reactive({ lineNumbers: true, wrap: false, whitespace: false })

const controls = [
  { key: 'lineNumbers', label: 'Line numbers', shortcut: 'Alt L', icon: PhListNumbers },
  { key: 'wrap', label: 'Word wrap', shortcut: 'Alt Z', icon: PhArrowUDownLeft },
  { key: 'whitespace', label: 'Show whitespace', shortcut: 'Alt W', icon: PhParagraph },
] as const

const source = [
  'export function formatPrice(amount: number, currency = "USD") {',
  '  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount)',
  '}',
]

const lines = computed(() =>
  options.whitespace ? source.map((line) => line.replace(/ /g, '·')) : source,
)
</script>

<template>
  <div class="toggle-editor">
    <Tooltip.Provider>
      <div class="toggle-editor-bar" role="group" aria-label="View options">
        <Tooltip.Root v-for="control in controls" :key="control.key">
          <Tooltip.Trigger as-child>
            <Toggle
              v-model:pressed="options[control.key]"
              class="toggle"
              data-size="sm"
              data-shape="square"
              :aria-label="control.label"
            >
              <component :is="control.icon" :size="16" />
            </Toggle>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner class="positioner" :side-offset="6">
              <Tooltip.Popup class="tooltip-popup">
                {{ control.label }}
                <span class="tooltip-shortcut">{{ control.shortcut }}</span>
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    </Tooltip.Provider>
    <div
      class="toggle-editor-code"
      :data-wrap="options.wrap ? '' : undefined"
      role="region"
      tabindex="0"
      aria-label="format-price.ts"
    >
      <div v-for="(line, index) in lines" :key="index" class="toggle-editor-line">
        <span v-if="options.lineNumbers" class="toggle-editor-number" aria-hidden="true">
          {{ index + 1 }}
        </span>
        <code class="toggle-editor-text">{{ line }}</code>
      </div>
    </div>
  </div>
</template>
