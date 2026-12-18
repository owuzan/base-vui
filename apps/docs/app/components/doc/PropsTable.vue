<script setup lang="ts">
export interface PropRow {
  name: string
  type: string
  default?: string
  description: string
}

defineProps<{ rows: PropRow[]; caption: string }>()
</script>

<template>
  <div class="props-table">
    <table>
      <caption class="sr-only">
        {{
          caption
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">Prop</th>
          <th scope="col">Type</th>
          <th scope="col">Default</th>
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
          <td>
            <code v-if="row.default" class="props-default">{{ row.default }}</code>
            <span v-else class="props-empty">-</span>
          </td>
          <td class="props-description">{{ row.description }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
