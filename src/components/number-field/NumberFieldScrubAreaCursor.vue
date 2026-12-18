<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { Portal } from '../../internal/portal'
import { mergeProps } from '../../utils'
import {
  useNumberFieldRootContext,
  useNumberFieldScrubAreaContext,
  type NumberFieldScrubAreaCursorState,
} from './context'
import { platform } from '../../internal/platform'

export interface NumberFieldScrubAreaCursorProps extends PrimitiveProps {
  /** Element to render the cursor into. Defaults to `document.body`. */
  container?: string | HTMLElement | null
}

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<NumberFieldScrubAreaCursorProps>(), { as: 'span', container: undefined })

defineSlots<{ default?: (state: NumberFieldScrubAreaCursorState) => unknown }>()

const attrs = useAttrs()
const ctx = useNumberFieldRootContext('ScrubAreaCursor')
const scrub = useNumberFieldScrubAreaContext('ScrubAreaCursor')

const visible = computed(
  () =>
    scrub.scrubbing.value &&
    !scrub.isTouchInput.value &&
    !scrub.isPointerLockDenied.value &&
    !platform.webkit,
)

const cursorProps = computed(() =>
  mergeProps(
    {
      role: 'presentation',
      style: {
        position: 'fixed',
        top: '0',
        left: '0',
        pointerEvents: 'none',
        transform: `translate3d(${scrub.cursorPosition.value.x}px, ${scrub.cursorPosition.value.y}px, 0)`,
      },
    },
    ctx.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Portal v-if="visible" :container="container">
    <Primitive :as="as" :as-child="asChild" v-bind="cursorProps">
      <slot v-bind="ctx.state.value" />
    </Primitive>
  </Portal>
</template>
