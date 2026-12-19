<script setup lang="ts">
import { Autocomplete, ScrollArea } from 'base-vui-core'
import { PhMagnifyingGlass, PhSpinnerGap, PhX } from '@phosphor-icons/vue'
import { computed, onWatcherCleanup, ref, shallowRef, watch } from 'vue'

interface Movie {
  id: number
  title: string
  year: number
}

const catalog: Movie[] = [
  { id: 1, title: 'The Shawshank Redemption', year: 1994 },
  { id: 2, title: 'The Godfather', year: 1972 },
  { id: 3, title: 'The Dark Knight', year: 2008 },
  { id: 4, title: 'Pulp Fiction', year: 1994 },
  { id: 5, title: 'Forrest Gump', year: 1994 },
  { id: 6, title: 'Inception', year: 2010 },
  { id: 7, title: 'Fight Club', year: 1999 },
  { id: 8, title: 'The Matrix', year: 1999 },
  { id: 9, title: 'Goodfellas', year: 1990 },
  { id: 10, title: 'Interstellar', year: 2014 },
  { id: 11, title: 'Spirited Away', year: 2001 },
  { id: 12, title: 'Parasite', year: 2019 },
  { id: 13, title: 'Whiplash', year: 2014 },
  { id: 14, title: 'The Prestige', year: 2006 },
  { id: 15, title: 'The Lion King', year: 1994 },
]

async function searchMovies(query: string, signal: AbortSignal): Promise<Movie[]> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  if (signal.aborted) return []
  const text = query.toLowerCase()
  return catalog.filter((movie) => movie.title.toLowerCase().includes(text))
}

const query = ref('')
const results = shallowRef<Movie[]>([])
const loading = ref(false)

watch(query, async (value) => {
  const controller = new AbortController()
  onWatcherCleanup(() => controller.abort())
  if (!value.trim()) {
    results.value = []
    loading.value = false
    return
  }
  loading.value = true
  const movies = await searchMovies(value, controller.signal)
  if (controller.signal.aborted) return
  results.value = movies
  loading.value = false
})

const status = computed(() => {
  if (loading.value) return 'Searching…'
  if (!query.value.trim()) return 'Start typing to search movies.'
  if (!results.value.length) return `No movies match “${query.value}”.`
  return `${results.value.length} ${results.value.length === 1 ? 'result' : 'results'}`
})
</script>

<template>
  <Autocomplete.Root
    v-model="query"
    :items="results"
    :filter="null"
    :item-to-string-value="(movie: Movie) => movie.title"
  >
    <Autocomplete.InputGroup class="input-group autocomplete-input-group">
      <PhMagnifyingGlass :size="16" class="input-group-icon" />
      <Autocomplete.Input
        class="input-group-control"
        placeholder="Search movies"
        aria-label="Search movies"
      />
      <Autocomplete.Clear class="input-group-action autocomplete-clear" aria-label="Clear search">
        <PhX :size="14" />
      </Autocomplete.Clear>
    </Autocomplete.InputGroup>
    <Autocomplete.Portal>
      <Autocomplete.Positioner class="positioner" :side-offset="6">
        <Autocomplete.Popup class="popup autocomplete-popup" :aria-busy="loading || undefined">
          <Autocomplete.Status class="autocomplete-status">
            <PhSpinnerGap v-if="loading" :size="14" class="autocomplete-spinner" />
            {{ status }}
          </Autocomplete.Status>
          <ScrollArea.Root class="scroll-area autocomplete-scroll">
            <ScrollArea.Viewport class="scroll-area-viewport autocomplete-viewport">
              <Autocomplete.List v-slot="{ item }" class="autocomplete-list">
                <Autocomplete.Item :value="item" class="popup-item">
                  {{ item.title }}
                  <span class="autocomplete-item-meta">{{ item.year }}</span>
                </Autocomplete.Item>
              </Autocomplete.List>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Autocomplete.Popup>
      </Autocomplete.Positioner>
    </Autocomplete.Portal>
  </Autocomplete.Root>
  <p class="demo-readout">
    Query: <output data-testid="movie-query">{{ query || 'empty' }}</output>
  </p>
</template>
