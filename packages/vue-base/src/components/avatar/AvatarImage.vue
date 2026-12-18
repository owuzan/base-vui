<script setup lang="ts">
import { computed, onScopeDispose, useAttrs, watch } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { dataAttrs, isClient, mergeProps, useClientOnlyReady } from '../../utils'
import { useAvatarRootContext, type ImageLoadingStatus } from './context'

export interface AvatarImageProps extends PrimitiveProps {
  src?: string
  srcset?: string
  sizes?: string
  crossorigin?: '' | 'anonymous' | 'use-credentials'
  referrerpolicy?: HTMLImageElement['referrerPolicy']
  /**
   * Keep the `<img>` mounted and let it load in place instead of preloading it off-DOM, which
   * supports `loading="lazy"`. The img is `aria-hidden` until loaded; hide it yourself with
   * `data-loading` / `data-error` (prefer `visibility` over `display: none` to keep lazy loading).
   */
  keepMounted?: boolean
}

export interface AvatarImageState {
  imageLoadingStatus: ImageLoadingStatus
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<AvatarImageProps>(), {
  as: 'img',
  crossorigin: undefined,
  referrerpolicy: undefined,
})

const emit = defineEmits<{ loadingStatusChange: [status: ImageLoadingStatus] }>()
defineSlots<{ default?: (state: AvatarImageState) => unknown }>()

const attrs = useAttrs()
const root = useAvatarRootContext('Image')
const status = root.imageLoadingStatus
const { forwardRef, element } = useForwardElement()

let loader: HTMLImageElement | undefined

function setStatus(next: ImageLoadingStatus) {
  if (status.value === next) return
  status.value = next
  emit('loadingStatusChange', next)
}

function detach() {
  if (!loader) return
  loader.onload = null
  loader.onerror = null
  loader = undefined
}

const clientReady = useClientOnlyReady()

// Preload off-DOM so the <img> is only rendered once it can actually be shown.
watch(
  () => [props.src, props.srcset, props.sizes, props.crossorigin, props.referrerpolicy] as const,
  ([src, srcset, sizes, crossOrigin, referrerPolicy]) => {
    detach()
    if (!isClient) return
    if (!src && !srcset) {
      setStatus('error')
      return
    }
    if (props.keepMounted) {
      setStatus('loading')
      return
    }
    const image = new window.Image()
    loader = image
    setStatus('loading')
    image.onload = () => {
      if (loader === image) setStatus('loaded')
    }
    image.onerror = () => {
      if (loader === image) setStatus('error')
    }
    if (crossOrigin !== undefined) image.crossOrigin = crossOrigin
    if (referrerPolicy) image.referrerPolicy = referrerPolicy
    if (sizes) image.sizes = sizes
    if (srcset) image.srcset = srcset
    if (src) image.src = src
    if (clientReady.value && image.complete && image.naturalWidth > 0) setStatus('loaded')
  },
  { immediate: true },
)

onScopeDispose(() => {
  detach()
  status.value = 'idle'
})

function syncInPlaceStatus(img: HTMLImageElement | null) {
  if (!props.keepMounted || !img || !img.complete || status.value !== 'loading') return
  if (img.naturalWidth > 0) setStatus('loaded')
  else if (img.currentSrc) setStatus('error')
}
watch(element, (el) => syncInPlaceStatus(el as HTMLImageElement | null), { flush: 'post' })

const loaded = computed(() => status.value === 'loaded')
const transition = useTransitionStatus(loaded, element)
const mounted = transition.mounted
// A keepMounted img never unmounts, so an exit transition would play and then reverse.
const transitionStatus = computed<TransitionStatus>(() =>
  props.keepMounted && transition.transitionStatus.value === 'ending'
    ? undefined
    : transition.transitionStatus.value,
)

const state = computed<AvatarImageState>(() => ({
  imageLoadingStatus: status.value,
  transitionStatus: transitionStatus.value,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      src: props.src,
      srcset: props.srcset,
      sizes: props.sizes,
      crossorigin: props.crossorigin,
      referrerpolicy: props.referrerpolicy,
      hidden: props.keepMounted || mounted.value ? undefined : true,
    },
    props.keepMounted
      ? {
          ...dataAttrs({ loading: status.value === 'loading', error: status.value === 'error' }),
          'aria-hidden': status.value !== 'loaded' ? 'true' : undefined,
          onLoad: () => setStatus('loaded'),
          onError: () => setStatus('error'),
        }
      : undefined,
    dataAttrs({
      startingStyle: transitionStatus.value === 'starting',
      endingStyle: transitionStatus.value === 'ending',
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive
    v-if="mounted || keepMounted"
    :ref="forwardRef"
    :as="as"
    :as-child="asChild"
    v-bind="rootProps"
  >
    <slot v-bind="state" />
  </Primitive>
</template>
