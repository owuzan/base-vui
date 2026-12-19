<script setup lang="ts">
import { Button, Tooltip } from 'base-vui-core'
import { ref } from 'vue'

const title = ref('')
</script>

<template>
  <div class="tooltip-publish">
    <label class="field tooltip-publish-field">
      <span class="field-label">Title</span>
      <input v-model="title" class="input" placeholder="Release notes" autocomplete="off" />
    </label>
    <Tooltip.Root :disabled="title.trim() !== ''">
      <Tooltip.Trigger as-child>
        <Button
          class="button"
          data-variant="primary"
          :disabled="title.trim() === ''"
          focusable-when-disabled
        >
          Publish
        </Button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner class="positioner" :side-offset="8">
          <Tooltip.Popup class="tooltip-popup">
            <Tooltip.Arrow class="tooltip-arrow" />
            Add a title before publishing
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  </div>
</template>
