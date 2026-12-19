<script setup lang="ts">
import { Collapsible } from 'base-vui-core'
import { PhCaretRight } from '@phosphor-icons/vue'
import { nextTick, ref, useTemplateRef } from 'vue'

const advancedOpen = ref(false)
const name = ref('')
const retention = ref('30')
const versioning = ref(true)
const nameError = ref('')
const retentionError = ref('')
const created = ref('')
const retentionInput = useTemplateRef<HTMLInputElement>('retentionInput')

async function submit() {
  const days = Number(retention.value)
  nameError.value = /^[a-z0-9-]{3,63}$/.test(name.value)
    ? ''
    : 'Use 3 to 63 lowercase letters, numbers or dashes.'
  retentionError.value =
    Number.isInteger(days) && days >= 1 && days <= 365 ? '' : 'Enter 1 to 365 days.'
  created.value = nameError.value || retentionError.value ? '' : name.value
  if (retentionError.value && !nameError.value) {
    advancedOpen.value = true
    await nextTick()
    retentionInput.value?.focus()
  }
}
</script>

<template>
  <form class="collapsible-form" novalidate @submit.prevent="submit">
    <label class="field">
      <span class="field-label">Bucket name</span>
      <input
        v-model="name"
        class="input"
        placeholder="product-images"
        autocomplete="off"
        :aria-invalid="nameError ? 'true' : undefined"
      />
      <span v-if="nameError" class="field-error">{{ nameError }}</span>
    </label>
    <Collapsible.Root v-model:open="advancedOpen" class="collapsible-section">
      <Collapsible.Trigger class="collapsible-trigger" data-size="sm">
        <PhCaretRight class="collapsible-trigger-icon" :size="12" weight="bold" />
        Advanced settings
      </Collapsible.Trigger>
      <Collapsible.Panel class="collapsible-panel">
        <div class="collapsible-fields">
          <label class="field">
            <span class="field-label">Retention (days)</span>
            <input
              ref="retentionInput"
              v-model="retention"
              class="input"
              inputmode="numeric"
              :aria-invalid="retentionError ? 'true' : undefined"
            />
            <span v-if="retentionError" class="field-error">{{ retentionError }}</span>
            <span v-else class="field-description">Deleted objects are kept this long.</span>
          </label>
          <label class="collapsible-checkbox">
            <input v-model="versioning" type="checkbox" />
            Keep previous versions of objects
          </label>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
    <button type="submit" class="button" data-variant="primary">Create bucket</button>
    <p class="demo-readout">
      Advanced settings:
      <output data-testid="advanced-open">{{ advancedOpen ? 'open' : 'closed' }}</output>
      <template v-if="created">
        · Created <output data-testid="created-bucket">{{ created }}</output>
      </template>
    </p>
  </form>
</template>
