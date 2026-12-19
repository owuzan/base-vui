<script setup lang="ts">
import type { HighlightedSnippet } from '~/types/snippet'
import { PhCheck, PhCopy } from '@phosphor-icons/vue'
import { ScrollArea } from 'base-vui-core'
import { onBeforeUnmount, ref } from 'vue'

defineProps<{ snippet: HighlightedSnippet }>()

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy(code: string) {
  try {
    await navigator.clipboard.writeText(code)
  } catch {
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1500)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="code-block" :data-lang="snippet.lang" data-pagefind-ignore>
    <ScrollArea.Root class="scroll-area code-block-scroll">
      <ScrollArea.Viewport class="scroll-area-viewport code-block-viewport">
        <ScrollArea.Content>
          <div v-html="snippet.html" />
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar orientation="horizontal" class="scrollbar">
        <ScrollArea.Thumb class="scrollbar-thumb" />
      </ScrollArea.Scrollbar>
      <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
        <ScrollArea.Thumb class="scrollbar-thumb" />
      </ScrollArea.Scrollbar>
      <ScrollArea.Corner />
    </ScrollArea.Root>
    <button
      type="button"
      class="code-block-copy"
      :data-copied="copied ? '' : undefined"
      :aria-label="copied ? 'Copied' : 'Copy code'"
      @click="copy(snippet.code)"
    >
      <PhCheck v-if="copied" :size="16" />
      <PhCopy v-else :size="16" />
    </button>
  </div>
</template>
