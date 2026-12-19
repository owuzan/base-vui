<script setup lang="ts">
import { Radio, RadioGroup } from 'base-vui-core'
import { useId } from 'vue'

const labelId = useId()
</script>

<template>
  <div class="radio-group">
    <div :id="labelId" class="radio-caption">Best apple</div>
    <RadioGroup :aria-labelledby="labelId" default-value="fuji" class="radio-group">
      <label class="radio-label">
        <Radio.Root value="fuji" class="radio">
          <Radio.Indicator class="radio-indicator" />
        </Radio.Root>
        Fuji
      </label>
      <label class="radio-label">
        <Radio.Root value="gala" class="radio">
          <Radio.Indicator class="radio-indicator" />
        </Radio.Root>
        Gala
      </label>
      <label class="radio-label">
        <Radio.Root value="granny-smith" class="radio">
          <Radio.Indicator class="radio-indicator" />
        </Radio.Root>
        Granny Smith
      </label>
    </RadioGroup>
  </div>
</template>
