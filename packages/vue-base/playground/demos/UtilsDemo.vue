<script lang="ts">
import { defineComponent, h, ref, type PropType } from 'vue'
import { mergeProps, useRender, type BaseUIEvent, type UseRenderRenderProp } from 'base-vui-core'

interface CounterState {
  odd: boolean
}

const Text = defineComponent({
  name: 'DemoText',
  inheritAttrs: false,
  props: {
    as: { type: String },
    asChild: Boolean,
    render: { type: [Object, Function] as PropType<UseRenderRenderProp> },
  },
  setup(props, { attrs, slots }) {
    return useRender(() => ({
      defaultTagName: 'p',
      as: props.as,
      asChild: props.asChild,
      render: props.render,
      slots,
      props: mergeProps({ class: 'text' }, attrs),
    }))
  },
})

const Counter = defineComponent({
  name: 'DemoCounter',
  inheritAttrs: false,
  props: {
    render: { type: [Object, Function] as PropType<UseRenderRenderProp<CounterState>> },
  },
  setup(props, { attrs, slots }) {
    const count = ref(0)
    return useRender<CounterState>(() => ({
      defaultTagName: 'button',
      render: props.render,
      state: { odd: count.value % 2 === 1 },
      slots: {
        default: () => [
          'Counter: ',
          h('span', { class: 'count', 'data-testid': 'count' }, count.value),
          slots.default?.({ odd: count.value % 2 === 1 }),
        ],
      },
      props: mergeProps(
        {
          class: 'button',
          type: 'button',
          'aria-label': `Count is ${count.value}, click to increase.`,
          onClick: () => count.value++,
        },
        attrs,
      ),
    }))
  },
})
</script>

<script setup lang="ts">
const locked = ref(true)

function guard(event: BaseUIEvent<MouseEvent>) {
  if (locked.value) event.preventBaseUIHandler()
}

const renderWithSuffix: UseRenderRenderProp<CounterState> = (props, state, children) =>
  h('button', props, [children, h('span', { class: 'suffix' }, state.odd ? 'odd' : 'even')])
</script>

<template>
  <section class="demo-section">
    <h3>useRender: Text</h3>
    <Text data-testid="text-p">Text rendered as a paragraph</Text>
    <Text as="strong" data-testid="text-strong">Text rendered as strong via as</Text>
    <Text as-child>
      <a href="#utils" data-testid="text-link">Text merged onto a link via asChild</a>
    </Text>
  </section>
  <section class="demo-section">
    <h3>useRender: state and render function</h3>
    <div class="demo-row">
      <Counter data-testid="counter" />
      <Counter :render="renderWithSuffix" data-testid="counter-fn" />
    </div>
  </section>
  <section class="demo-section">
    <h3>mergeProps: preventBaseUIHandler</h3>
    <div class="demo-row">
      <Counter data-testid="counter-locked" @click="guard" />
      <button type="button" class="button" @click="locked = !locked">
        {{ locked ? 'Unlock' : 'Lock' }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.demo-section :deep(.text) {
  margin: 0;
  font-size: 0.875rem;
}
.demo-section :deep(.button) {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  height: 2rem;
  padding: 0 0.75rem;
  border: 1px solid #171717;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
.demo-section :deep(.button[data-odd]) {
  background: #eef2ff;
}
.demo-section :deep(.count) {
  display: inline-block;
  min-width: 2ch;
  text-align: end;
  font-variant-numeric: tabular-nums;
}
.demo-section :deep(.suffix) {
  margin-left: 0.5rem;
  padding-left: 0.5rem;
  border-left: 1px solid currentColor;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}
</style>
