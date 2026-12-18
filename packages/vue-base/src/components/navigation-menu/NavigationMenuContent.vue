<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { Portal } from '../../internal/portal'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import {
  listCollection,
  provideNavigationMenuListContext,
  useNavigationMenuItemContext,
  useNavigationMenuRootContext,
  type NavigationMenuActivationDirection,
} from './context'

export interface NavigationMenuContentProps extends PrimitiveProps {
  /** Keep the content in the DOM (hidden) while its item is closed. */
  keepMounted?: boolean
}

export interface NavigationMenuContentState {
  open: boolean
  transitionStatus: TransitionStatus
  activationDirection: NavigationMenuActivationDirection
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<NavigationMenuContentProps>(), { as: 'div' })
defineSlots<{ default?: (state: NavigationMenuContentState) => unknown }>()

const attrs = useAttrs()
const root = useNavigationMenuRootContext('Content')
const item = useNavigationMenuItemContext('Content')
const { forwardRef, element } = useForwardElement()

// Links inside the content must not join the enclosing List's arrow-key navigation.
listCollection.provideCollection()
provideNavigationMenuListContext(null)

const active = computed(
  () => root.activeValue.value !== null && Object.is(root.activeValue.value, item.value.value),
)
const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(active, element)
const inViewport = computed(() => !!root.viewportEl.value && mounted.value)
const rendered = computed(() => inViewport.value || props.keepMounted)

watch(
  [element, inViewport, item.value],
  ([el, inside, value], _, onCleanup) => {
    if (el && inside) onCleanup(root.registerContent(value, el))
  },
  { immediate: true },
)

const state = computed<NavigationMenuContentState>(() => ({
  open: active.value,
  transitionStatus: transitionStatus.value,
  activationDirection: root.activationDirection.value,
}))

const contentProps = computed(() =>
  mergeProps(
    {
      id: item.contentId.value,
      hidden: inViewport.value ? undefined : true,
      'data-activation-direction': root.activationDirection.value ?? undefined,
    },
    dataAttrs({ open: active.value, closed: !active.value }),
    transitionAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Portal v-if="rendered" :container="root.viewportEl.value" :disabled="!inViewport">
    <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="contentProps">
      <slot v-bind="state" />
    </Primitive>
  </Portal>
</template>
