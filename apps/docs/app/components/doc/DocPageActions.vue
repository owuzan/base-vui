<script setup lang="ts">
import {
  PhCaretDown,
  PhCheck,
  PhCopy,
  PhMarkdownLogo,
  PhOpenAiLogo,
  PhSparkle,
  PhWarningCircle,
} from '@phosphor-icons/vue'
import { Menu } from 'base-vui-core'
import { computed, onBeforeUnmount, ref } from 'vue'
import { useSiteUrl } from '~/composables/usePageSeo'

/** `path` is the page's route; its Markdown copy is written next to it at build time. */
const props = defineProps<{ path: string }>()

const markdownPath = computed(() => `${props.path}.md`)
const siteUrl = useSiteUrl()
const prompt = computed(() => `Read ${siteUrl(props.path)}.md so I can ask questions about it.`)
const assistants = computed(() => [
  {
    label: 'Open in ChatGPT',
    icon: PhOpenAiLogo,
    href: `https://chatgpt.com/?hints=search&q=${encodeURIComponent(prompt.value)}`,
  },
  {
    label: 'Open in Claude',
    icon: PhSparkle,
    href: `https://claude.ai/new?q=${encodeURIComponent(prompt.value)}`,
  },
])

const status = ref<'idle' | 'copied' | 'failed'>('idle')
const message = computed(
  () =>
    ({ idle: '', copied: 'Page copied as Markdown', failed: 'Could not copy the page' })[
      status.value
    ],
)
let timer: ReturnType<typeof setTimeout> | undefined

async function fetchMarkdown() {
  const response = await fetch(markdownPath.value)
  if (!response.ok) throw new Error(`${response.status} ${markdownPath.value}`)
  return response.text()
}

// The text is fetched after the click, so it is handed to the clipboard as a promise: Safari only
// allows writes that start inside the user gesture.
async function writeClipboard() {
  const text = fetchMarkdown()
  try {
    const blob = text.then((value) => new Blob([value], { type: 'text/plain' }))
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
  } catch {
    await navigator.clipboard.writeText(await text)
  }
}

async function copy() {
  clearTimeout(timer)
  try {
    await writeClipboard()
    status.value = 'copied'
  } catch {
    status.value = 'failed'
  }
  timer = setTimeout(() => (status.value = 'idle'), 2000)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="doc-actions" role="group" aria-label="Page actions" data-markdown-ignore>
    <button
      type="button"
      class="button doc-actions-copy"
      data-size="sm"
      :data-status="status === 'idle' ? undefined : status"
      @click="copy"
    >
      <PhCheck v-if="status === 'copied'" :size="14" aria-hidden="true" />
      <PhWarningCircle v-else-if="status === 'failed'" :size="14" aria-hidden="true" />
      <PhCopy v-else :size="14" aria-hidden="true" />
      {{ { idle: 'Copy page', copied: 'Copied', failed: 'Copy failed' }[status] }}
    </button>
    <Menu.Root :modal="false">
      <Menu.Trigger
        class="button doc-actions-more"
        data-size="sm"
        data-shape="square"
        aria-label="More page actions"
      >
        <PhCaretDown :size="12" weight="bold" aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" align="end" :side-offset="6">
          <Menu.Popup class="popup doc-actions-menu">
            <Menu.LinkItem
              :href="markdownPath"
              target="_blank"
              rel="noopener"
              class="popup-item"
              close-on-click
            >
              <PhMarkdownLogo class="popup-item-icon" :size="16" aria-hidden="true" />
              View as Markdown
            </Menu.LinkItem>
            <Menu.LinkItem
              v-for="item in assistants"
              :key="item.label"
              :href="item.href"
              target="_blank"
              rel="noopener noreferrer"
              class="popup-item"
              close-on-click
            >
              <component :is="item.icon" class="popup-item-icon" :size="16" aria-hidden="true" />
              {{ item.label }}
            </Menu.LinkItem>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
    <span class="sr-only" role="status">{{ message }}</span>
  </div>
</template>
