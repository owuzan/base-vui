<script setup lang="ts">
import { PhHeart, PhLock, PhLockOpen } from '@phosphor-icons/vue'
import { mergeProps, Toggle, type BaseUIEvent } from 'base-vui-core'
import { defineComponent, h, ref } from 'vue'

const locked = ref(true)
const favorite = ref(true)

const LockableButton = defineComponent({
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(
        'button',
        mergeProps(attrs, {
          onClick(event: BaseUIEvent<MouseEvent>) {
            if (locked.value) event.preventBaseUIHandler()
          },
        }),
        slots.default?.(),
      )
  },
})
</script>

<template>
  <div class="merge-props-row">
    <Toggle
      v-model:pressed="favorite"
      :as="LockableButton"
      class="toggle toggle-favorite"
      data-shape="square"
      aria-label="Favorite"
    >
      <PhHeart :size="20" :weight="favorite ? 'fill' : 'regular'" />
    </Toggle>
    <span class="merge-props-label">
      Favorite <output data-testid="favorite-lock">{{ locked ? '(locked)' : '(unlocked)' }}</output>
    </span>
    <button type="button" class="button" data-size="sm" @click="locked = !locked">
      <PhLockOpen v-if="locked" :size="14" />
      <PhLock v-else :size="14" />
      {{ locked ? 'Unlock' : 'Lock' }}
    </button>
  </div>
</template>
