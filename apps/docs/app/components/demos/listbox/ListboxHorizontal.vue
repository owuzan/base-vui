<script setup lang="ts">
import { Listbox } from 'base-vui-core'
import {
  PhTextAlignCenter,
  PhTextAlignJustify,
  PhTextAlignLeft,
  PhTextAlignRight,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const alignments = [
  { value: 'left', label: 'Align left', icon: PhTextAlignLeft },
  { value: 'center', label: 'Align center', icon: PhTextAlignCenter },
  { value: 'right', label: 'Align right', icon: PhTextAlignRight },
  { value: 'justify', label: 'Justify', icon: PhTextAlignJustify },
]
const alignment = ref('left')
</script>

<template>
  <Listbox.Root v-model="alignment" orientation="horizontal">
    <Listbox.List class="listbox-segmented" aria-label="Text alignment">
      <Listbox.Item
        v-for="option in alignments"
        :key="option.value"
        :value="option.value"
        :label="option.label"
        :aria-label="option.label"
        class="listbox-segment"
      >
        <component :is="option.icon" :size="18" />
      </Listbox.Item>
    </Listbox.List>
  </Listbox.Root>
  <p class="demo-readout">
    Alignment: <output data-testid="alignment">{{ alignment }}</output>
  </p>
</template>
