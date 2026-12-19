<script setup lang="ts">
import { Input, type InputChangeEventDetails } from 'base-vui-core'
import { ref } from 'vue'

const port = ref('3000')

function onValueChange(value: string, details: InputChangeEventDetails) {
  if (!/^\d{0,5}$/.test(value)) details.cancel()
}
</script>

<template>
  <div class="input-demo input-stack">
    <label class="field">
      <span class="field-label">Port</span>
      <Input
        v-model="port"
        inputmode="numeric"
        autocomplete="off"
        class="input input-mono"
        @value-change="onValueChange"
      />
    </label>
    <p class="demo-readout">
      Listening on <output data-testid="port">localhost:{{ port || '…' }}</output>
    </p>
  </div>
</template>
