<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { dataAttrs, mergeProps } from '../../utils'
import DialogBackdrop, {
  type DialogBackdropProps,
  type DialogBackdropState,
} from '../dialog/DialogBackdrop.vue'
import { useDrawerRootContext } from './context'

export type DrawerBackdropProps = DialogBackdropProps
export type DrawerBackdropState = DialogBackdropState

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DrawerBackdropProps>(), { as: 'div' })
defineSlots<{ default?: (state: DrawerBackdropState) => unknown }>()

const attrs = useAttrs()
const ctx = useDrawerRootContext('Backdrop')
const swipeProgress = computed(() => {
  const areaProgress = ctx.swipeAreaProgress.value
  if (areaProgress !== null) return 1 - areaProgress
  return ctx.dialog.open.value && !ctx.dialog.nested.value ? ctx.progress.value : 0
})
const showHeight = computed(() =>
  ctx.swipeAreaProgress.value !== null ? ctx.swipeAreaProgress.value > 0 : swipeProgress.value > 0,
)
const backdropProps = computed(() =>
  mergeProps(
    {
      style: {
        pointerEvents: ctx.dialog.open.value ? undefined : 'none',
        '--drawer-swipe-progress': `${swipeProgress.value}`,
        '--drawer-swipe-strength': `${ctx.strength.value}`,
        '--drawer-height':
          showHeight.value && ctx.frontmostHeight.value > 0
            ? `${ctx.frontmostHeight.value}px`
            : undefined,
      },
    },
    dataAttrs({
      swiping: ctx.swiping.value || ctx.swipeAreaProgress.value !== null,
      swipeDismiss: ctx.swipeDismissed.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <DialogBackdrop
    :as="props.as"
    :as-child="props.asChild"
    :force-render="props.forceRender"
    v-bind="backdropProps"
  >
    <template #default="state"><slot v-bind="state" /></template>
  </DialogBackdrop>
</template>
