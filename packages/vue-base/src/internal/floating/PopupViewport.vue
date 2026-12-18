<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { usePopupViewport, type PopupViewportSource } from './usePopupViewport'

export interface PopupViewportProps extends PrimitiveProps {
  instant?: string
  /** Enables content transitions between triggers. Without it the content is never swapped. */
  source?: PopupViewportSource
}

export interface PopupViewportState {
  activationDirection: string | undefined
  transitioning: boolean
  instant: string | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PopupViewportProps>(), {
  as: 'div',
  instant: undefined,
  source: undefined,
})
defineSlots<{ default?: (state: PopupViewportState) => unknown }>()

const idle: PopupViewportSource = {
  open: () => false,
  mounted: () => false,
  activeTrigger: () => null,
  popupEl: () => null,
  positionerEl: () => null,
}
const source = props.source
const viewport = usePopupViewport(source ?? idle)

const attrs = useAttrs()
const state = computed<PopupViewportState>(() => ({
  activationDirection: viewport.activationDirection.value,
  transitioning: viewport.transitioning.value,
  instant: props.instant,
}))
const rootProps = computed(() =>
  mergeProps(
    dataAttrs({
      instant: props.instant,
      activationDirection: state.value.activationDirection,
      transitioning: state.value.transitioning,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <div
      v-if="viewport.transitioning.value"
      key="previous"
      :ref="(el) => (viewport.previousEl.value = el as HTMLElement | null)"
      data-previous
      inert
      :data-ending-style="viewport.startingStyle.value ? undefined : ''"
      :style="viewport.previousStyle.value"
    />
    <div
      :key="`current-${viewport.contentKey.value}`"
      :ref="(el) => (viewport.currentEl.value = el as HTMLElement | null)"
      data-current
      :data-starting-style="
        viewport.transitioning.value && viewport.startingStyle.value ? '' : undefined
      "
    >
      <slot v-bind="state" />
    </div>
  </Primitive>
</template>
