import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, inject, provide, ref } from 'vue'
import Portal from './Portal.vue'
import { useLayer } from '../layer'

describe('Portal', () => {
  it('teleports to body by default and to a custom container', async () => {
    const container = document.createElement('div')
    container.id = 'custom-container'
    document.body.appendChild(container)
    await render({
      components: { Portal },
      setup: () => ({ container }),
      template: `
        <div data-testid="host">
          <Portal><span data-testid="in-body">body</span></Portal>
          <Portal :container="container"><span data-testid="in-custom">custom</span></Portal>
          <Portal disabled><span data-testid="in-place">inline</span></Portal>
        </div>`,
    })
    const host = page.getByTestId('host').element()
    expect(page.getByTestId('in-body').element().parentElement).toBe(document.body)
    expect(page.getByTestId('in-custom').element().parentElement).toBe(container)
    expect(host.contains(page.getByTestId('in-place').element())).toBe(true)
    container.remove()
  })

  it('teleports into a shadow root', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const shadow = host.attachShadow({ mode: 'open' })
    await render({
      components: { Portal },
      setup: () => ({ shadow }),
      template: `<Portal :container="shadow"><span data-testid="in-shadow">shadow</span></Portal>`,
    })
    expect(shadow.querySelector('[data-testid="in-shadow"]')?.parentNode).toBe(shadow)
    host.remove()
  })

  it('preserves provide/inject and the layer tree across the teleport', async () => {
    let parentLayer!: ReturnType<typeof useLayer>
    let childLayer!: ReturnType<typeof useLayer>
    const Child = defineComponent({
      setup() {
        childLayer = useLayer({ open: true, elements: [] })
        return () => h('span', { 'data-testid': 'value' }, inject<string>('token'))
      },
    })
    await render({
      setup() {
        provide('token', 'provided')
        parentLayer = useLayer({ open: ref(true), elements: [] })
        return () => h(Portal, null, () => h(Child))
      },
    })
    await expect.element(page.getByTestId('value')).toHaveTextContent('provided')
    expect(childLayer.parent).toBe(parentLayer.node)
    expect(parentLayer.hasOpenChildLayers.value).toBe(true)
  })
})
