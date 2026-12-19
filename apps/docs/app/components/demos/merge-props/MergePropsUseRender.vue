<script setup lang="ts">
import { PhLockSimple, PhX } from '@phosphor-icons/vue'
import { mergeProps, useRender, type BaseUIEvent } from 'base-vui-core'
import { defineComponent, ref } from 'vue'

const RemovableTag = defineComponent({
  inheritAttrs: false,
  emits: ['remove'],
  setup(_, { attrs, slots, emit }) {
    return useRender(() => ({
      defaultTagName: 'button',
      slots,
      props: mergeProps({ type: 'button', onClick: () => emit('remove') }, attrs),
    }))
  },
})

const initialTags = [
  { name: 'production', pinned: true },
  { name: 'frontend', pinned: false },
  { name: 'eu-west', pinned: false },
  { name: 'billing', pinned: false },
]
const tags = ref(initialTags.map((tag) => ({ ...tag })))

function keepPinned(pinned: boolean, event: BaseUIEvent<MouseEvent>) {
  if (pinned) event.preventBaseUIHandler()
}

function remove(name: string) {
  tags.value = tags.value.filter((tag) => tag.name !== name)
}

function reset() {
  tags.value = initialTags.map((tag) => ({ ...tag }))
}
</script>

<template>
  <div class="demo-form">
    <div class="merge-props-tags" role="group" aria-label="Project tags">
      <RemovableTag
        v-for="tag in tags"
        :key="tag.name"
        class="merge-props-tag"
        :aria-label="tag.pinned ? `${tag.name} (pinned)` : `Remove ${tag.name}`"
        @click="keepPinned(tag.pinned, $event)"
        @remove="remove(tag.name)"
      >
        {{ tag.name }}
        <PhLockSimple v-if="tag.pinned" :size="12" />
        <PhX v-else :size="12" />
      </RemovableTag>
    </div>
    <button type="button" class="button" data-size="sm" @click="reset">Reset tags</button>
    <p class="demo-readout">
      Tags: <output data-testid="tag-count">{{ tags.length }}</output>
    </p>
  </div>
</template>
