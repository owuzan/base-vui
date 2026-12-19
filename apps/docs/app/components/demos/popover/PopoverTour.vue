<script setup lang="ts">
import { Popover } from 'base-vui-core'
import { PhGearSix, PhRocketLaunch, PhTerminalWindow } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const steps = [
  {
    id: 'tour-deploy',
    label: 'Deploy',
    icon: PhRocketLaunch,
    tip: 'Ship the current branch to a preview URL. Production deploys need a review.',
  },
  {
    id: 'tour-logs',
    label: 'Logs',
    icon: PhTerminalWindow,
    tip: 'Stream build and runtime logs. Filter by level or search for a request id.',
  },
  {
    id: 'tour-settings',
    label: 'Settings',
    icon: PhGearSix,
    tip: 'Domains, environment variables and team access live here.',
  },
]

const open = ref(false)
const triggerId = ref<string | null>(null)
const index = computed(() => steps.findIndex((step) => step.id === triggerId.value))
const step = computed(() => steps[index.value])

function show(next: number) {
  triggerId.value = steps[next]!.id
  open.value = true
}
</script>

<template>
  <div class="popover-tour">
    <Popover.Root v-model:open="open" v-model:trigger-id="triggerId">
      <div class="popover-toolbar">
        <Popover.Trigger
          v-for="item in steps"
          :id="item.id"
          :key="item.id"
          class="button popover-trigger"
          data-variant="ghost"
        >
          <component :is="item.icon" :size="16" />
          {{ item.label }}
        </Popover.Trigger>
      </div>
      <Popover.Portal>
        <Popover.Positioner class="positioner" :side-offset="10">
          <Popover.Popup class="popup popover-popup">
            <Popover.Arrow class="popup-arrow" />
            <Popover.Title class="popover-title">{{ step?.label }}</Popover.Title>
            <Popover.Description class="popover-description">{{ step?.tip }}</Popover.Description>
            <div class="popover-footer">
              <span class="popover-footer-start">{{ index + 1 }} of {{ steps.length }}</span>
              <Popover.Close class="button" data-size="sm">Done</Popover.Close>
              <button
                v-if="index < steps.length - 1"
                type="button"
                class="button"
                data-size="sm"
                data-variant="primary"
                @click="show(index + 1)"
              >
                Next
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
    <button type="button" class="button" data-variant="primary" @click="show(0)">
      Take the tour
    </button>
    <p class="demo-readout">
      Anchored to <output data-testid="tour-trigger">{{ open ? triggerId : 'nothing' }}</output>
    </p>
  </div>
</template>
