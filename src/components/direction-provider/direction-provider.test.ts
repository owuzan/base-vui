import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import { DirectionProvider, useDirection } from '.'

const Probe = defineComponent(() => {
  const direction = useDirection()
  return () => h('span', { 'data-testid': 'probe' }, direction.value)
})

describe('DirectionProvider', () => {
  it('defaults to ltr without a provider', async () => {
    await render(Probe)
    await expect.element(page.getByTestId('probe')).toHaveTextContent('ltr')
  })

  it('provides the direction to descendants and stays reactive', async () => {
    const direction = ref<'ltr' | 'rtl'>('rtl')
    await render({
      components: { DirectionProvider, Probe },
      setup: () => ({ direction }),
      template: `<DirectionProvider :direction="direction"><Probe /></DirectionProvider>`,
    })
    await expect.element(page.getByTestId('probe')).toHaveTextContent('rtl')
    direction.value = 'ltr'
    await nextTick()
    await expect.element(page.getByTestId('probe')).toHaveTextContent('ltr')
  })

  it('renders no element of its own', async () => {
    const screen = await render({
      components: { DirectionProvider },
      template: `<div data-testid="host"><DirectionProvider><b>child</b></DirectionProvider></div>`,
    })
    expect(screen.getByTestId('host').element().innerHTML).toBe('<b>child</b>')
  })
})
