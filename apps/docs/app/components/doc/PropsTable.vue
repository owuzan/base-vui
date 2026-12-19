<script setup lang="ts">
import type { ApiEvent, ApiProp } from '~/types/api'

defineProps<{ rows: (ApiProp | ApiEvent)[]; caption: string; kind?: 'prop' | 'event' }>()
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
          <th scope="col" data-col="name">{{ kind === 'event' ? 'Event' : 'Prop' }}</th>
          <th scope="col" data-col="type">{{ kind === 'event' ? 'Payload' : 'Type' }}</th>
          <th v-if="kind !== 'event'" scope="col" data-col="default">Default</th>
          <th scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.name">
          <td>
            <code class="props-name">{{ row.name }}</code>
          </td>
          <td>
            <code class="props-type">{{ row.type }}</code>
          </td>
          <td v-if="kind !== 'event'">
            <code v-if="'default' in row && row.default" class="props-default">{{
              row.default
            }}</code>
            <span v-else class="props-empty" aria-label="No default">-</span>
          </td>
          <td class="props-description"><InlineMarkdown :text="row.description" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
