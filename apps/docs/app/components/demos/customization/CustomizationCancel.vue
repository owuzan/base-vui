<script setup lang="ts">
import { Popover, type PopoverOpenChangeDetails } from 'base-vui-core'
import { computed, ref } from 'vue'

const draft = ref('')
const canceled = ref<string[]>([])
const canceledText = computed(() => canceled.value.join(', ') || 'nothing yet')

function onOpenChange(open: boolean, details: PopoverOpenChangeDetails) {
  const leaving = details.reason === 'outside-press' || details.reason === 'focus-out'
  if (!open && leaving && draft.value.trim()) {
    details.cancel()
    if (!canceled.value.includes(details.reason)) canceled.value.push(details.reason)
  }
}
</script>

<template>
  <div class="customization-stack">
    <Popover.Root @open-change="onOpenChange">
      <Popover.Trigger class="button">Add feedback</Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner class="positioner" :side-offset="8">
          <Popover.Popup class="popup popover-popup">
            <Popover.Title class="popover-title">Feedback</Popover.Title>
            <Popover.Description class="popover-description">
              Clicking outside keeps this open while there is unsent text.
            </Popover.Description>
            <form class="popover-form" @submit.prevent="draft = ''">
              <textarea
                v-model="draft"
                class="input"
                rows="3"
                aria-label="Feedback"
                placeholder="What could be better?"
              />
              <div class="popover-footer">
                <Popover.Close class="button" @click="draft = ''">Discard</Popover.Close>
                <Popover.Close type="submit" class="button" data-variant="primary"
                  >Send</Popover.Close
                >
              </div>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
    <p class="demo-readout">
      Canceled <output data-testid="customization-canceled">{{ canceledText }}</output>
    </p>
  </div>
</template>
