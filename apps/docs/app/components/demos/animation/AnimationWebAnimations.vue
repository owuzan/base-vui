<script setup lang="ts">
import { Popover } from 'base-vui-core'
import { PhBell } from '@phosphor-icons/vue'
import { ref, useTemplateRef, watch, type ComponentPublicInstance } from 'vue'

const notifications = [
  { id: 1, title: 'Deploy finished', meta: 'acme-web · 2 min ago' },
  { id: 2, title: 'New comment on #142', meta: 'Ada Lovelace · 1 h ago' },
]

const open = ref(false)
const settled = ref('closed')
const popup = useTemplateRef<ComponentPublicInstance>('popup')

const hidden = { opacity: 0, transform: 'translateY(-8px) scale(0.96)' }
const shown = { opacity: 1, transform: 'none' }

watch(
  open,
  (isOpen) => {
    const element = popup.value?.$el as HTMLElement | undefined
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const animation of element.getAnimations()) animation.cancel()
    element.animate(isOpen ? [hidden, shown] : [shown, hidden], {
      duration: isOpen ? 260 : 180,
      easing: isOpen ? 'cubic-bezier(0.34, 1.56, 0.64, 1)' : 'ease-in',
      fill: 'forwards',
    })
  },
  { flush: 'post' },
)
</script>

<template>
  <Popover.Root
    v-model:open="open"
    @open-change-complete="(isOpen) => (settled = isOpen ? 'open' : 'closed')"
  >
    <Popover.Trigger class="button">
      <PhBell :size="16" />
      Notifications
    </Popover.Trigger>
    <Popover.Portal keep-mounted>
      <Popover.Positioner class="positioner" :side-offset="8">
        <Popover.Popup ref="popup" class="animation-popover">
          <Popover.Title class="animation-popover-title">Notifications</Popover.Title>
          <ul class="animation-popover-list">
            <li v-for="item in notifications" :key="item.id" class="animation-popover-item">
              <span class="animation-popover-item-title">{{ item.title }}</span>
              <span class="animation-popover-item-meta">{{ item.meta }}</span>
            </li>
          </ul>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
  <p class="demo-readout">
    Finished animating: <output data-testid="animation-popover-settled">{{ settled }}</output>
  </p>
</template>
