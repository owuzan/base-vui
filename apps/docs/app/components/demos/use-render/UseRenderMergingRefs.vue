<script lang="ts">
import { mergeProps, useRender } from 'base-vui-core'
import { defineComponent, shallowRef } from 'vue'

const AutoGrowTextarea = defineComponent({
  inheritAttrs: false,
  setup(_, { attrs }) {
    const element = shallowRef<HTMLTextAreaElement | null>(null)

    function resize() {
      if (!element.value) return
      element.value.style.height = 'auto'
      element.value.style.height = `${element.value.scrollHeight}px`
    }

    return useRender(() => ({
      defaultTagName: 'textarea',
      ref: element,
      props: mergeProps({ rows: 2, onInput: resize }, attrs),
    }))
  },
})
</script>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'

const note = useTemplateRef<InstanceType<typeof AutoGrowTextarea>>('note')
const length = ref(0)

function onInput(event: Event) {
  length.value = (event.target as HTMLTextAreaElement).value.length
}
</script>

<template>
  <div class="use-render-form">
    <AutoGrowTextarea
      ref="note"
      class="input use-render-textarea"
      aria-label="Release notes"
      placeholder="What changed in this release?"
      @input="onInput"
    />
    <div class="use-render-row">
      <button type="button" class="button" @click="note?.$el.focus()">Focus notes</button>
      <p class="demo-readout">
        <output data-testid="note-length">{{ length }}</output> characters
      </p>
    </div>
  </div>
</template>
