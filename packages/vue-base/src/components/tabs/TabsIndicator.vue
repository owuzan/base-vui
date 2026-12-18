<script setup lang="ts">
import { computed, h, onMounted, onScopeDispose, ref, shallowRef, useAttrs, watch } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useParentScopeId } from '../../utils'
import { useCSPContext } from '../csp-provider/context'
import {
  useTabsListContext,
  useTabsRootContext,
  type TabsIndicatorState,
  type TabsTabPosition,
  type TabsTabSize,
} from './context'

export interface TabsIndicatorProps extends PrimitiveProps {
  /**
   * Render the indicator before hydration together with an inline `<script>` (nonce from
   * `CSPProvider`) that positions it, so server-rendered pages show it without a layout shift.
   */
  renderBeforeHydration?: boolean
}

// Positions the indicator from the server-rendered DOM, mirroring `measure()` below.
const PRE_HYDRATION_SCRIPT =
  "(function(){var s=document.currentScript,i=s&&s.previousElementSibling;if(!i)return;var l=i.closest('[role=\"tablist\"]');var t=l&&l.querySelector('[role=\"tab\"][aria-selected=\"true\"]');if(!t)return;var a=l.getBoundingClientRect(),b=t.getBoundingClientRect(),x=b.left-a.left+l.scrollLeft-l.clientLeft,y=b.top-a.top+l.scrollTop-l.clientTop,w=t.offsetWidth,h=t.offsetHeight,v={left:x,top:y,right:l.scrollWidth-x-w,bottom:l.scrollHeight-y-h,width:w,height:h};for(var k in v)i.style.setProperty('--active-tab-'+k,v[k]+'px')})()"

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TabsIndicatorProps>(), { as: 'span' })

const PreHydrationScript = (scriptProps: { nonce?: string }) =>
  h('script', { nonce: scriptProps.nonce, innerHTML: PRE_HYDRATION_SCRIPT })

defineSlots<{ default?: (state: TabsIndicatorState) => unknown }>()

const attrs = useAttrs()
const scopeIdAttrs = useParentScopeId()
const root = useTabsRootContext('Indicator')
const csp = useCSPContext()
const isMounted = ref(false)
onMounted(() => (isMounted.value = true))
useTabsListContext('Indicator')

const activeTab = computed(
  () => root.tabs.items.value.find((item) => Object.is(item.data.value, root.value.value))?.element,
)
const rect = shallowRef<{ position: TabsTabPosition; size: TabsTabSize } | null>(null)

function measure() {
  const list = root.listElement.value
  const tab = activeTab.value
  if (!list || !tab) {
    rect.value = null
    return
  }
  const listRect = list.getBoundingClientRect()
  const tabRect = tab.getBoundingClientRect()
  const left = tabRect.left - listRect.left + list.scrollLeft - list.clientLeft
  const top = tabRect.top - listRect.top + list.scrollTop - list.clientTop
  const width = tab.offsetWidth
  const height = tab.offsetHeight
  rect.value = {
    position: {
      left,
      top,
      right: list.scrollWidth - left - width,
      bottom: list.scrollHeight - top - height,
    },
    size: { width, height },
  }
}

const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
onScopeDispose(() => observer?.disconnect())

watch(
  [() => root.listElement.value, activeTab, () => root.tabs.elements.value],
  ([list, tab]) => {
    observer?.disconnect()
    if (list) observer?.observe(list)
    if (tab) observer?.observe(tab)
    measure()
  },
  { immediate: true, flush: 'post' },
)

const state = computed<TabsIndicatorState>(() => ({
  activeTabPosition: rect.value?.position ?? null,
  activeTabSize: rect.value?.size ?? null,
  orientation: root.orientation.value,
  tabActivationDirection: root.activationDirection.value,
}))

const indicatorProps = computed(() => {
  const r = rect.value
  return mergeProps(
    scopeIdAttrs,
    {
      role: 'presentation',
      style: r
        ? {
            '--active-tab-left': `${r.position.left}px`,
            '--active-tab-right': `${r.position.right}px`,
            '--active-tab-top': `${r.position.top}px`,
            '--active-tab-bottom': `${r.position.bottom}px`,
            '--active-tab-width': `${r.size.width}px`,
            '--active-tab-height': `${r.size.height}px`,
          }
        : undefined,
    },
    dataAttrs({
      orientation: root.orientation.value,
      activationDirection: root.activationDirection.value,
    }),
    attrs,
  )
})
</script>

<template>
  <Primitive
    v-if="rect || (props.renderBeforeHydration && !isMounted)"
    :as="as"
    :as-child="asChild"
    v-bind="indicatorProps"
  >
    <slot v-bind="state" />
  </Primitive>
  <PreHydrationScript v-if="props.renderBeforeHydration" :nonce="csp.nonce()" />
</template>
