<script setup lang="ts">
import type { ApiPart } from '~/types/api'

defineProps<{ namespace: string; parts: ApiPart[] }>()
</script>

<template>
  <div class="api">
    <section v-for="part in parts" :key="part.id" class="api-part" :aria-labelledby="part.id">
      <DocHeading :id="part.id" :level="3">{{ part.name }}</DocHeading>
      <p class="api-part-description">{{ part.description }}</p>
      <PropsTable
        v-if="part.props.length"
        :rows="part.props"
        :caption="`${namespace}.${part.name} props`"
      />
      <PropsTable
        v-if="part.events.length"
        :rows="part.events"
        :caption="`${namespace}.${part.name} events`"
        kind="event"
      />
      <dl
        v-if="part.dataAttributes.length || part.cssVariables.length"
        class="api-attributes"
        data-pagefind-ignore
      >
        <template v-if="part.dataAttributes.length">
          <dt>Data attributes</dt>
          <dd>
            <code v-for="name in part.dataAttributes" :key="name" class="inline-code">{{
              name
            }}</code>
          </dd>
        </template>
        <template v-if="part.cssVariables.length">
          <dt>CSS variables</dt>
          <dd>
            <code v-for="name in part.cssVariables" :key="name" class="inline-code">{{
              name
            }}</code>
          </dd>
        </template>
      </dl>
    </section>
  </div>
</template>
