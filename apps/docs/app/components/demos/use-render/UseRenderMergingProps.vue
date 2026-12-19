<script lang="ts">
import { mergeProps, useRender } from 'base-vui-core'
import { defineComponent, ref, type SlotsType } from 'vue'

interface LikeButtonState {
  liked: boolean
}

const LikeButton = defineComponent({
  inheritAttrs: false,
  slots: Object as SlotsType<{ default: LikeButtonState }>,
  setup(_, { attrs, slots }) {
    const liked = ref(false)
    return useRender<LikeButtonState>(() => ({
      defaultTagName: 'button',
      state: { liked: liked.value },
      slots,
      props: mergeProps(
        {
          type: 'button',
          'aria-pressed': liked.value,
          onClick: () => (liked.value = !liked.value),
        },
        attrs,
      ),
    }))
  },
})
</script>

<script setup lang="ts">
import { PhHeart } from '@phosphor-icons/vue'

const clicks = ref(0)
</script>

<template>
  <div class="use-render-stack">
    <LikeButton v-slot="{ liked }" class="button use-render-like" @click="clicks++">
      <PhHeart :size="16" :weight="liked ? 'fill' : 'regular'" />
      {{ liked ? 'Liked' : 'Like' }}
    </LikeButton>
    <p class="demo-readout">
      Clicks seen by your handler: <output data-testid="like-clicks">{{ clicks }}</output>
    </p>
  </div>
</template>
