<script setup lang="ts">
import { Toggle } from 'base-vui-core'
import { PhHeart } from '@phosphor-icons/vue'
</script>

<template>
  <Toggle
    v-slot="{ pressed }"
    class="toggle toggle-favorite"
    data-shape="square"
    aria-label="Favorite"
  >
    <PhHeart :size="20" :weight="pressed ? 'fill' : 'regular'" />
  </Toggle>
</template>
