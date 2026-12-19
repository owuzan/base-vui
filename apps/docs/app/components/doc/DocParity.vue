<script setup lang="ts">
import { PhArrowRight } from '@phosphor-icons/vue'
import parityNotes from 'virtual:parity-notes'
import { site } from '~/site'
import { findDocPage } from '~/utils/navigation'

const props = defineProps<{ slug: string; label: string }>()

const notes = parityNotes[props.slug] ?? []
const parityPage = findDocPage('/overview/parity')?.to

const mappings = [
  { react: ['render'], vue: ['as', 'as-child'] },
  { react: ['onValueChange', 'onOpenChange'], vue: ['@value-change', '@open-change', 'v-model'] },
  { react: ['className', 'style'], vue: ['class', 'style', 'data-*'] },
  { react: ['ref'], vue: ['template ref'] },
]
</script>

<template>
  <section class="prose doc-parity" aria-labelledby="base-ui-differences">
    <DocHeading id="base-ui-differences">Differences from Base UI</DocHeading>
    <template v-if="notes.length">
      <p>
        {{ label }} has every part, prop, data attribute and CSS variable of its Base UI
        counterpart, except for these:
      </p>
      <ul class="doc-parity-notes">
        <li v-for="note in notes" :key="note.item">
          <strong><InlineMarkdown :text="note.item" /></strong>
          <span v-if="note.kind === 'deviation'" class="badge">Deliberate difference</span>
          <br />
          <InlineMarkdown :text="note.reason" />
        </li>
      </ul>
    </template>
    <p v-else>
      The API matches Base UI: {{ label }} has every part, prop, data attribute and CSS variable of
      its Base UI counterpart.
    </p>
    <p>React patterns become their Vue equivalents:</p>
    <table class="doc-parity-map" data-pagefind-ignore>
      <thead>
        <tr>
          <th scope="col">Base UI (React)</th>
          <th scope="col" data-markdown-ignore><span class="sr-only">becomes</span></th>
          <th scope="col">{{ site.name }} (Vue)</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in mappings" :key="row.react[0]">
          <td>
            <template v-for="(name, i) in row.react" :key="name"
              >{{ i ? ' ' : '' }}<code class="inline-code">{{ name }}</code></template
            >
          </td>
          <td class="doc-parity-arrow" data-markdown-ignore>
            <PhArrowRight :size="14" aria-hidden="true" />
          </td>
          <td>
            <template v-for="(name, i) in row.vue" :key="name"
              >{{ i ? ' ' : '' }}<code class="inline-code">{{ name }}</code></template
            >
          </td>
        </tr>
      </tbody>
    </table>
    <p>
      Read the
      <a :href="`${site.baseUiDocs}/${slug}`" target="_blank" rel="noopener noreferrer"
        >Base UI {{ label }} documentation</a
      ><template v-if="parityPage">
        or the <NuxtLink :to="parityPage">parity status of every component</NuxtLink></template
      >.
    </p>
  </section>
</template>
