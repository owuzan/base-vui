<script setup lang="ts">
import { Autocomplete } from '@owuzan/vue-base'
import { PhFileText, PhHash } from '@phosphor-icons/vue'

export interface SearchResult {
  id: string
  url: string
  title: string
  /** Title of the page a section result belongs to. */
  page?: string
  excerpt: string
}

defineProps<{ result: SearchResult }>()
</script>

<template>
  <Autocomplete.Item
    :value="result"
    class="search-item"
    :data-kind="result.page ? 'section' : 'page'"
  >
    <PhHash v-if="result.page" :size="16" class="search-item-icon" />
    <PhFileText v-else :size="16" class="search-item-icon" />
    <span class="search-item-text">
      <span class="search-item-title">
        {{ result.title }}
        <span v-if="result.page" class="search-item-page">{{ result.page }}</span>
      </span>
      <!-- eslint-disable-next-line vue/no-v-html -- Pagefind escapes the text and adds <mark> -->
      <span class="search-item-excerpt" v-html="result.excerpt" />
    </span>
  </Autocomplete.Item>
</template>
