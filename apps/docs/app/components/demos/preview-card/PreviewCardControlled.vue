<script setup lang="ts">
import { PreviewCard } from 'base-vui'
import { computed, ref } from 'vue'

interface Person {
  id: string
  handle: string
  initials: string
  name: string
  role: string
  location: string
}

const people: Person[] = [
  {
    id: 'mention-ada',
    handle: 'ada',
    initials: 'AL',
    name: 'Ada Lovelace',
    role: 'Engineering lead',
    location: 'London',
  },
  {
    id: 'mention-grace',
    handle: 'grace',
    initials: 'GH',
    name: 'Grace Hopper',
    role: 'Platform engineer',
    location: 'New York',
  },
  {
    id: 'mention-linus',
    handle: 'linus',
    initials: 'LT',
    name: 'Linus Torvalds',
    role: 'Release manager',
    location: 'Portland',
  },
]

const open = ref(false)
const triggerId = ref<string | null>(null)
const person = computed(() => people.find((item) => item.id === triggerId.value))

function showReviewer() {
  triggerId.value = 'mention-linus'
  open.value = true
}
</script>

<template>
  <div class="preview-card-stack">
    <PreviewCard.Root v-model:open="open" v-model:trigger-id="triggerId">
      <p class="preview-card-text">
        Approved by
        <template v-for="(reviewer, index) in people" :key="reviewer.id">
          <PreviewCard.Trigger
            :id="reviewer.id"
            class="preview-card-link"
            :href="`https://github.com/${reviewer.handle}`"
            >@{{ reviewer.handle }}</PreviewCard.Trigger
          >{{ index < people.length - 2 ? ', ' : index === people.length - 2 ? ' and ' : '.' }}
        </template>
      </p>
      <PreviewCard.Portal>
        <PreviewCard.Positioner class="positioner" :side-offset="8">
          <PreviewCard.Popup class="popup preview-card-popup" data-size="sm">
            <PreviewCard.Arrow class="preview-card-arrow" />
            <div v-if="person" class="preview-card-heading">
              <span class="preview-card-avatar" aria-hidden="true">
                {{ person.initials }}
              </span>
              <span class="preview-card-person">
                <span class="preview-card-title">{{ person.name }}</span>
                <span class="preview-card-subtle"> {{ person.role }} · {{ person.location }} </span>
              </span>
            </div>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
    <button type="button" class="button" data-size="sm" @click="showReviewer">
      Preview @linus
    </button>
    <p class="demo-readout">
      Card is <output data-testid="mention-open">{{ open ? 'open' : 'closed' }}</output> on
      <output data-testid="mention-trigger">{{ open ? triggerId : 'nothing' }}</output>
    </p>
  </div>
</template>
