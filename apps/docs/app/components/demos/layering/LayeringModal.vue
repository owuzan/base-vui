<script setup lang="ts">
import { Popover, Switch } from 'base-vui-core'
import { PhFunnel, PhPlus } from '@phosphor-icons/vue'
import { ref } from 'vue'

const modal = ref(true)
const tasks = ref(0)
</script>

<template>
  <div class="layering-stack">
    <label class="layering-switch-label">
      <Switch.Root v-model:checked="modal" class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      Modal popover
    </label>
    <div class="layering-row">
      <Popover.Root :modal>
        <Popover.Trigger class="button">
          <PhFunnel :size="16" />
          Filters
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner class="positioner" :side-offset="8">
            <Popover.Popup class="popup layering-popover">
              <Popover.Title class="layering-popover-title">Filters</Popover.Title>
              <Popover.Description class="layering-popover-text">
                Show tasks assigned to you that are due this week.
              </Popover.Description>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      <button type="button" class="button" @click="tasks++">
        <PhPlus :size="16" />
        Add task
      </button>
    </div>
    <p class="demo-readout">
      Tasks added: <output data-testid="layering-tasks">{{ tasks }}</output>
    </p>
  </div>
</template>
