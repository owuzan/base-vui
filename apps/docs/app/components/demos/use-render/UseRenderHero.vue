<script lang="ts">
import { mergeProps, useRender, type UseRenderComponentProps } from 'base-vui-core'
import { defineComponent, ref, type PropType, type SlotsType } from 'vue'

interface CounterState {
  count: number
  odd: boolean
}

const Counter = defineComponent({
  inheritAttrs: false,
  props: {
    render: [Object, Function] as PropType<UseRenderComponentProps<CounterState>['render']>,
  },
  slots: Object as SlotsType<{ default: CounterState }>,
  setup(props, { attrs, slots }) {
    const count = ref(0)
    return useRender<CounterState>(() => ({
      defaultTagName: 'button',
      render: props.render,
      state: { count: count.value, odd: count.value % 2 === 1 },
      slots,
      props: mergeProps({ type: 'button', onClick: () => count.value++ }, attrs),
    }))
  },
})
</script>

<script setup lang="ts">
import { PhHandTap } from '@phosphor-icons/vue'
</script>

<template>
  <Counter v-slot="{ count, odd }" class="button use-render-counter">
    <PhHandTap :size="16" />
    Count {{ count }}
    <span class="use-render-counter-parity">{{ odd ? 'Odd' : 'Even' }}</span>
  </Counter>
</template>
