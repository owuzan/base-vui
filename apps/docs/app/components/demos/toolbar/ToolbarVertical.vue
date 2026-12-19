<script setup lang="ts">
import { Toggle, ToggleGroup, Toolbar } from 'base-vui-core'
import {
  PhArrowCounterClockwise,
  PhCursor,
  PhHand,
  PhPen,
  PhSquare,
  PhTextT,
} from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const tools = [
  { value: 'select', label: 'Select', icon: PhCursor },
  { value: 'hand', label: 'Hand', icon: PhHand },
  { value: 'pen', label: 'Pen', icon: PhPen },
  { value: 'rectangle', label: 'Rectangle', icon: PhSquare },
  { value: 'text', label: 'Text', icon: PhTextT },
]
const tool = ref(['select'])
const current = computed(() => tools.find((t) => t.value === tool.value[0]))
</script>

<template>
  <div class="toolbar-canvas">
    <Toolbar.Root orientation="vertical" :loop-focus="false" class="toolbar" aria-label="Tools">
      <ToggleGroup v-model="tool" orientation="vertical" class="toolbar-group" aria-label="Tool">
        <Toolbar.Button v-for="item in tools" :key="item.value" as-child>
          <Toggle
            :value="item.value"
            class="toolbar-button"
            data-shape="square"
            :aria-label="item.label"
          >
            <component :is="item.icon" :size="16" />
          </Toggle>
        </Toolbar.Button>
      </ToggleGroup>
      <Toolbar.Separator class="toolbar-separator" />
      <Toolbar.Button
        class="toolbar-button"
        data-shape="square"
        aria-label="Reset tool"
        @click="tool = ['select']"
      >
        <PhArrowCounterClockwise :size="16" />
      </Toolbar.Button>
    </Toolbar.Root>

    <div class="toolbar-canvas-stage">
      <component :is="current?.icon ?? PhCursor" :size="32" />
      <p>
        Tool: <output data-testid="canvas-tool">{{ current?.label ?? 'None' }}</output>
      </p>
    </div>
  </div>
</template>
