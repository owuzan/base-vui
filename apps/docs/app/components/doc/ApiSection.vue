<script setup lang="ts">
import type { ApiRow, ApiTableKind } from '~/types/api'

/**
 * An API reference entry that is not a component part: Root actions, a handle, a manager or a
 * function. The default slot is the description.
 */
withDefaults(
  defineProps<{
    id: string
    title: string
    rows?: ApiRow[]
    kind?: ApiTableKind
    caption?: string
    returns?: { type: string; description: string }
  }>(),
  { rows: undefined, kind: 'member', caption: undefined, returns: undefined },
)
</script>

<template>
  <section class="api-part" :aria-labelledby="id">
    <DocHeading :id="id" :level="3">{{ title }}</DocHeading>
    <p v-if="$slots.default" class="api-part-description"><slot /></p>
    <PropsTable
      v-if="rows || returns"
      :rows="rows ?? []"
      :kind="kind"
      :returns="returns"
      :caption="caption ?? title"
    />
  </section>
</template>
