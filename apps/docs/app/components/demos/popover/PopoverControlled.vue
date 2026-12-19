<script setup lang="ts">
import { Popover } from 'base-vui'
import { PhChatCircleText } from '@phosphor-icons/vue'
import { ref } from 'vue'

const open = ref(false)
const message = ref('')
const lastSent = ref('')

function send() {
  lastSent.value = message.value.trim()
  message.value = ''
  open.value = false
}
</script>

<template>
  <Popover.Root v-model:open="open">
    <Popover.Trigger class="button popover-trigger">
      <PhChatCircleText :size="16" />
      Feedback
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner class="positioner" :side-offset="8">
        <Popover.Popup class="popup popover-popup">
          <Popover.Title class="popover-title">Send feedback</Popover.Title>
          <Popover.Description class="popover-description">
            What could we do better on this page?
          </Popover.Description>
          <form class="popover-form" @submit.prevent="send">
            <textarea
              v-model="message"
              class="input popover-textarea"
              aria-label="Feedback"
              placeholder="The examples could show…"
            />
            <div class="popover-footer">
              <Popover.Close class="button">Cancel</Popover.Close>
              <button
                type="submit"
                class="button"
                data-variant="primary"
                :disabled="!message.trim()"
              >
                Send
              </button>
            </div>
          </form>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
  <p class="demo-readout">
    Popover is <output data-testid="feedback-open">{{ open ? 'open' : 'closed' }}</output>. Last
    feedback: <output data-testid="feedback-sent">{{ lastSent || 'none yet' }}</output>
  </p>
</template>
