<script setup lang="ts">
import { computed } from 'vue'
import type { ApiRow, ApiTableKind } from '~/types/api'

const props = withDefaults(
  defineProps<{
    rows: ApiRow[]
    caption: string
    kind?: ApiTableKind
    /** Appended as a `returns` row, for function parameters. */
    returns?: { type: string; description: string }
  }>(),
  { kind: 'prop', returns: undefined },
)

const LABELS: Record<ApiTableKind, [name: string, type?: string]> = {
  prop: ['Prop', 'Type'],
  event: ['Event', 'Payload'],
  member: ['Member', 'Type'],
  parameter: ['Parameter', 'Type'],
  type: ['Type'],
}

const labels = computed(() => LABELS[props.kind])
const allRows = computed<ApiRow[]>(() =>
  props.returns ? [...props.rows, { name: 'returns', ...props.returns }] : props.rows,
)
const showDefault = computed(
  () => props.kind === 'prop' || (props.kind === 'parameter' && props.rows.some((r) => r.default)),
)
</script>

<template>
  <div class="props-table">
    <table>
      <caption class="sr-only" data-pagefind-ignore>
        {{
          caption
        }}
      </caption>
      <thead data-pagefind-ignore>
        <tr>
          <th scope="col" data-col="name">{{ labels[0] }}</th>
          <th v-if="labels[1]" scope="col" data-col="type">{{ labels[1] }}</th>
          <th v-if="showDefault" scope="col" data-col="default">Default</th>
          <th scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in allRows" :key="row.name">
          <td>
            <code class="props-name">{{ row.name }}</code>
          </td>
          <td v-if="labels[1]">
            <code class="props-type">{{ row.type }}</code>
          </td>
          <td v-if="showDefault">
            <code v-if="row.default" class="props-default">{{ row.default }}</code>
            <span v-else class="props-empty" aria-label="No default">-</span>
          </td>
          <td class="props-description"><InlineMarkdown :text="row.description" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
