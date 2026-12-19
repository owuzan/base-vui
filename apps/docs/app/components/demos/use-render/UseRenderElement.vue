<script lang="ts">
import { useRender, type UseRenderComponentProps } from 'base-vui-core'
import { defineComponent, type PropType } from 'vue'

const Text = defineComponent({
  inheritAttrs: false,
  props: {
    as: [String, Object, Function] as PropType<UseRenderComponentProps['as']>,
    asChild: Boolean,
    render: [Object, Function] as PropType<UseRenderComponentProps['render']>,
  },
  setup(props, { attrs, slots }) {
    return useRender(() => ({
      defaultTagName: 'p',
      as: props.as,
      asChild: props.asChild,
      render: props.render,
      slots,
      props: attrs,
    }))
  },
})
</script>

<script setup lang="ts">
import { h } from 'vue'
</script>

<template>
  <div class="use-render-stack">
    <Text class="use-render-text">A paragraph, the default element.</Text>
    <Text as="strong" class="use-render-text">A strong element, set with as.</Text>
    <Text :render="h('em')" class="use-render-text">An em element, passed to render.</Text>
    <Text as-child class="use-render-text">
      <a href="#changing-the-element">Your own link, merged with as-child.</a>
    </Text>
  </div>
</template>
