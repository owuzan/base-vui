<script setup lang="ts">
import { navigateTo } from '#imports'
import { Autocomplete, Dialog } from '@owuzan/vue-base'
import { PhMagnifyingGlass } from '@phosphor-icons/vue'
import type { SearchResult } from './SearchResultItem.vue'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'

interface PagefindSubResult {
  title: string
  url: string
  excerpt: string
}

interface PagefindData {
  url: string
  excerpt: string
  meta: { title?: string }
  sub_results: PagefindSubResult[]
}

interface Pagefind {
  init: () => Promise<void>
  debouncedSearch: (
    query: string,
  ) => Promise<{ results: { data: () => Promise<PagefindData> }[] } | null>
}

const open = ref(false)
const query = ref('')
const results = shallowRef<SearchResult[]>([])
const status = ref<'idle' | 'loading' | 'ready' | 'unavailable'>('idle')
const shortcut = ref('⌘K')
let pagefind: Promise<Pagefind | null> | undefined

const cleanUrl = (url: string) => url.replace(/\/(index)?(\.html)?(?=$|#)/, '') || '/'

// The index only exists in the prerendered build (`pagefind` runs after `nuxt generate`).
function loadPagefind() {
  const url = '/pagefind/pagefind.js'
  if (import.meta.dev) pagefind ??= Promise.resolve(null)
  pagefind ??= import(/* @vite-ignore */ url)
    .then(async (module: Pagefind) => {
      await module.init()
      return module
    })
    .catch(() => null)
  return pagefind
}

async function search(text: string) {
  const engine = await loadPagefind()
  if (!engine) return void (status.value = 'unavailable')
  if (!text.trim()) {
    results.value = []
    status.value = 'idle'
    return
  }
  status.value = 'loading'
  const found = await engine.debouncedSearch(text)
  if (!found) return
  const pages = await Promise.all(found.results.slice(0, 6).map((result) => result.data()))
  if (text !== query.value) return
  results.value = pages.flatMap((page) => {
    const title = page.meta.title ?? cleanUrl(page.url)
    const sections = page.sub_results
      .filter((section) => section.url.includes('#'))
      .slice(0, 3)
      .map((section) => ({
        id: section.url,
        url: cleanUrl(section.url),
        title: section.title,
        page: title,
        excerpt: section.excerpt,
      }))
    return [{ id: page.url, url: cleanUrl(page.url), title, excerpt: page.excerpt }, ...sections]
  })
  status.value = 'ready'
}

watch(query, search)
watch(open, (value) => {
  if (value) void loadPagefind().then((engine) => !engine && (status.value = 'unavailable'))
  else query.value = ''
})

const highlighted = shallowRef<SearchResult>()

function go(result: SearchResult | undefined) {
  if (!result || !open.value) return
  open.value = false
  void navigateTo(result.url)
}

// Choosing a result navigates instead of filling the input: Enter here, clicks on the item.
function onValueChange(_: string, details: { reason: string; event?: Event; cancel: () => void }) {
  if (details.reason !== 'item-press') return
  details.cancel()
  if (details.event instanceof KeyboardEvent) go(highlighted.value)
}

const message = computed(() => {
  if (status.value === 'unavailable')
    return 'Search is available on the built site (pnpm docs:build).'
  if (!query.value.trim()) return 'Type to search the documentation.'
  if (status.value === 'ready' && !results.value.length) return `No results for “${query.value}”.`
  return ''
})

function onKeydown(event: KeyboardEvent) {
  if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey) {
    event.preventDefault()
    open.value = !open.value
  }
}

onMounted(() => {
  addEventListener('keydown', onKeydown)
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) shortcut.value = 'Ctrl K'
})

onBeforeUnmount(() => removeEventListener('keydown', onKeydown))
</script>

<template>
  <Dialog.Root v-model:open="open">
    <Dialog.Trigger class="site-search" aria-label="Search documentation">
      <PhMagnifyingGlass :size="16" />
      <span class="site-search-label">Search docs</span>
      <kbd class="kbd site-search-kbd">{{ shortcut }}</kbd>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup search-popup">
        <Dialog.Title class="sr-only">Search documentation</Dialog.Title>
        <Autocomplete.Root
          v-model="query"
          :items="results"
          :filter="null"
          :item-to-string-value="(item: unknown) => (item as SearchResult).title"
          inline
          auto-highlight
          @value-change="onValueChange"
          @item-highlighted="(item: unknown) => (highlighted = item as SearchResult | undefined)"
        >
          <div class="search-field">
            <PhMagnifyingGlass :size="18" class="search-field-icon" />
            <Autocomplete.Input
              class="search-input"
              placeholder="Search components and guides"
              aria-label="Search"
            />
            <kbd class="kbd">Esc</kbd>
          </div>
          <Autocomplete.Status class="sr-only">
            {{ message || `${results.length} results` }}
          </Autocomplete.Status>
          <p v-if="message" class="search-message">{{ message }}</p>
          <Autocomplete.List v-show="results.length" v-slot="{ item }" class="search-list">
            <SearchResultItem :result="item as SearchResult" @click="go(item as SearchResult)" />
          </Autocomplete.List>
        </Autocomplete.Root>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
