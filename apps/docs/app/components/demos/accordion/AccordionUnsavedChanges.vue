<script setup lang="ts">
import { Accordion, type AccordionRootChangeEventDetails } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const saved = ref('Ada Lovelace')
const draft = ref(saved.value)
const blocked = ref(false)
const dirty = computed(() => draft.value.trim() !== saved.value)

function onValueChange(_value: unknown[], details: AccordionRootChangeEventDetails) {
  if (!dirty.value) return
  details.cancel()
  blocked.value = true
}

function save() {
  saved.value = draft.value.trim()
  blocked.value = false
}

function discard() {
  draft.value = saved.value
  blocked.value = false
}
</script>

<template>
  <Accordion.Root :default-value="['profile']" class="accordion" @value-change="onValueChange">
    <Accordion.Item value="profile" class="accordion-item">
      <Accordion.Header class="accordion-header">
        <Accordion.Trigger class="accordion-trigger">
          Profile
          <PhCaretDown class="accordion-trigger-icon" :size="16" />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel class="accordion-panel">
        <form class="accordion-content accordion-form" @submit.prevent="save">
          <label class="field">
            <span class="field-label">Display name</span>
            <input v-model="draft" class="input" autocomplete="name" />
          </label>
          <p v-if="blocked && dirty" class="field-error" role="alert">
            Save or discard your changes before leaving this section.
          </p>
          <div class="accordion-actions">
            <button type="button" class="button" data-size="sm" :disabled="!dirty" @click="discard">
              Discard
            </button>
            <button
              type="submit"
              class="button"
              data-size="sm"
              data-variant="primary"
              :disabled="!dirty"
            >
              Save
            </button>
          </div>
        </form>
      </Accordion.Panel>
    </Accordion.Item>
    <Accordion.Item value="email" class="accordion-item">
      <Accordion.Header class="accordion-header">
        <Accordion.Trigger class="accordion-trigger">
          Email
          <PhCaretDown class="accordion-trigger-icon" :size="16" />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel class="accordion-panel">
        <div class="accordion-content">ada@analytical.engine is verified and used for sign-in.</div>
      </Accordion.Panel>
    </Accordion.Item>
    <Accordion.Item value="password" class="accordion-item">
      <Accordion.Header class="accordion-header">
        <Accordion.Trigger class="accordion-trigger">
          Password
          <PhCaretDown class="accordion-trigger-icon" :size="16" />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel class="accordion-panel">
        <div class="accordion-content">Last changed 3 months ago.</div>
      </Accordion.Panel>
    </Accordion.Item>
  </Accordion.Root>
</template>
