<script setup lang="ts">
import { Toggle, ToggleGroup, Tooltip } from 'base-vui'
import { PhChatCircle, PhCursor, PhHand, PhPencilSimple } from '@phosphor-icons/vue'
import { ref } from 'vue'

const tools = [
  { value: 'select', label: 'Select', shortcut: 'V', icon: PhCursor },
  { value: 'hand', label: 'Hand', shortcut: 'H', icon: PhHand },
  { value: 'draw', label: 'Draw', shortcut: 'P', icon: PhPencilSimple },
  { value: 'comment', label: 'Comment', shortcut: 'C', icon: PhChatCircle },
]

const tool = ref(['select'])
</script>

<template>
  <div class="toggle-group-editor">
    <Tooltip.Provider>
      <ToggleGroup v-model="tool" orientation="vertical" class="toggle-group" aria-label="Tools">
        <Tooltip.Root v-for="item in tools" :key="item.value">
          <Tooltip.Trigger as-child>
            <Toggle
              :value="item.value"
              class="toggle-group-item"
              data-shape="square"
              :aria-label="item.label"
            >
              <component :is="item.icon" :size="18" />
            </Toggle>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner class="positioner" side="right" :side-offset="8">
              <Tooltip.Popup class="toggle-group-tooltip">
                {{ item.label }}
                <span class="toggle-group-tooltip-key">{{ item.shortcut }}</span>
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </ToggleGroup>
    </Tooltip.Provider>
    <div class="toggle-group-canvas">
      <p>
        Active tool: <output data-testid="tool">{{ tool[0] ?? 'none' }}</output>
      </p>
    </div>
  </div>
</template>
