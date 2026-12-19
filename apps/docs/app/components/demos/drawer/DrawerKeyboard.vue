<script setup lang="ts">
import { Drawer } from 'base-vui-core'
import { PhPaperPlaneRight } from '@phosphor-icons/vue'
import { ref } from 'vue'

const comments = ref([
  { author: 'Mert', text: 'Can we ship the new pricing page on Thursday?' },
  { author: 'Selin', text: 'Copy is final, waiting on the last screenshots.' },
])
const draft = ref('')

function send() {
  const text = draft.value.trim()
  if (!text) return
  comments.value.push({ author: 'You', text })
  draft.value = ''
}
</script>

<template>
  <Drawer.VirtualKeyboardProvider>
    <Drawer.Root>
      <Drawer.Trigger class="button">Comments</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop class="drawer-backdrop" />
        <Drawer.Viewport>
          <Drawer.Popup class="drawer-sheet">
            <div class="drawer-handle" />
            <Drawer.Content class="drawer-content">
              <Drawer.Title class="drawer-title">Comments</Drawer.Title>
              <Drawer.Description class="sr-only">
                Discussion about the pricing page launch.
              </Drawer.Description>
              <ul class="drawer-list">
                <li v-for="(comment, index) in comments" :key="index" class="drawer-list-item">
                  <span class="drawer-avatar" aria-hidden="true">{{ comment.author[0] }}</span>
                  {{ comment.text }}
                </li>
              </ul>
            </Drawer.Content>
            <form class="drawer-composer" @submit.prevent="send">
              <input
                v-model="draft"
                class="input"
                placeholder="Add a comment"
                aria-label="Comment"
                autocomplete="off"
              />
              <button
                type="submit"
                class="button"
                data-variant="primary"
                data-shape="square"
                aria-label="Send comment"
              >
                <PhPaperPlaneRight :size="16" />
              </button>
            </form>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  </Drawer.VirtualKeyboardProvider>
</template>
