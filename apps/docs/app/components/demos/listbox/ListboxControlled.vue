<script setup lang="ts">
import { Listbox } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const methods = [
  { id: 'standard', name: 'Standard', eta: '4–6 business days', price: 'Free' },
  { id: 'express', name: 'Express', eta: '2–3 business days', price: '$9.90' },
  { id: 'overnight', name: 'Overnight', eta: 'Next business day', price: '$24.00' },
]
const shipping = ref<string | null>('standard')
</script>

<template>
  <Listbox.Root v-model="shipping">
    <div class="listbox">
      <Listbox.Label class="listbox-label">Shipping method</Listbox.Label>
      <Listbox.List class="listbox-list">
        <Listbox.Item
          v-for="method in methods"
          :key="method.id"
          :value="method.id"
          :label="method.name"
          class="listbox-item"
        >
          <span class="listbox-item-text">
            <span class="listbox-item-title">{{ method.name }}</span>
            <span class="listbox-item-meta">{{ method.eta }}</span>
          </span>
          <span class="listbox-item-trailing">{{ method.price }}</span>
          <Listbox.ItemIndicator class="listbox-item-indicator">
            <PhCheck :size="16" />
          </Listbox.ItemIndicator>
        </Listbox.Item>
      </Listbox.List>
    </div>
  </Listbox.Root>
  <div class="listbox-actions">
    <button type="button" class="button" data-size="sm" @click="shipping = 'express'">
      Upgrade to Express
    </button>
    <button
      type="button"
      class="button"
      data-size="sm"
      data-variant="ghost"
      @click="shipping = null"
    >
      Clear
    </button>
  </div>
  <p class="demo-readout">
    Shipping: <output data-testid="shipping">{{ shipping ?? 'none' }}</output>
  </p>
</template>
