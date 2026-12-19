<script setup lang="ts">
import { mergeProps, Switch, type BaseUIEvent } from 'base-vui-core'
import { computed, ref } from 'vue'

const log = ref<string[]>([])
const stopInternal = ref(false)

const buttonProps = computed(() =>
  mergeProps(
    { type: 'button', onClick: () => log.value.push('component') },
    { onClick: () => log.value.push('wrapper') },
    {
      onClick(event: BaseUIEvent<MouseEvent>) {
        log.value = ['user']
        if (stopInternal.value) event.preventBaseUIHandler()
      },
    },
  ),
)
</script>

<template>
  <div class="demo-form">
    <button class="button" v-bind="buttonProps">Run handlers</button>
    <label class="switch-label">
      <Switch.Root v-model:checked="stopInternal" class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      Call preventBaseUIHandler()
    </label>
    <p class="demo-readout">
      Ran: <output data-testid="handler-log">{{ log.join(' → ') || 'nothing yet' }}</output>
    </p>
  </div>
</template>
