<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox, CheckboxGroup, Field } from 'base-vui-core'

const fruits = ['fuji', 'gala', 'granny-smith']
const value = ref<string[]>(['gala'])
</script>

<template>
  <section class="demo-section">
    <h3>Parent checkbox (allValues)</h3>
    <CheckboxGroup v-model="value" :all-values="fruits" aria-label="Apples" class="group">
      <label class="item">
        <Checkbox.Root v-slot="{ indeterminate }" parent class="box">
          <Checkbox.Indicator class="indicator">{{ indeterminate ? '–' : '✓' }}</Checkbox.Indicator>
        </Checkbox.Root>
        Apples
      </label>
      <label v-for="fruit in fruits" :key="fruit" class="item child">
        <Checkbox.Root :value="fruit" class="box"
          ><Checkbox.Indicator class="indicator">✓</Checkbox.Indicator></Checkbox.Root
        >
        {{ fruit }}
      </label>
    </CheckboxGroup>
    <p>{{ value }}</p>
  </section>
  <section class="demo-section">
    <h3>Checkboxes identified by name (no value) with field state in the slot</h3>
    <Field.Root name="contact">
      <CheckboxGroup
        v-slot="{ dirty }"
        :default-value="['email']"
        aria-label="Contact"
        class="group"
      >
        <label v-for="channel in ['email', 'sms']" :key="channel" class="item"
          ><Checkbox.Root :name="channel" class="box"
            ><Checkbox.Indicator class="indicator">✓</Checkbox.Indicator></Checkbox.Root
          >{{ channel }}</label
        >
        <span>dirty: {{ dirty }}</span>
      </CheckboxGroup>
    </Field.Root>
  </section>
  <section class="demo-section">
    <h3>Disabled group</h3>
    <CheckboxGroup disabled :default-value="['a']" class="group">
      <label class="item"
        ><Checkbox.Root value="a" class="box"
          ><Checkbox.Indicator class="indicator">✓</Checkbox.Indicator></Checkbox.Root
        >A</label
      >
      <label class="item"><Checkbox.Root value="b" class="box" />B</label>
    </CheckboxGroup>
  </section>
</template>

<style scoped>
.group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.group[data-disabled] {
  opacity: 0.5;
}
.item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.child {
  padding-left: 24px;
}
.box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1px solid #a3a3a3;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
.box[data-checked],
.box[data-indeterminate] {
  border-color: #4f46e5;
  background: #4f46e5;
  color: #fff;
}
.box:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.indicator {
  font-size: 12px;
  line-height: 1;
}
</style>
