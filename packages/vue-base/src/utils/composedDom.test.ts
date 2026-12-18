import { afterEach, describe, expect, it } from 'vitest'
import {
  closestComposed,
  containsComposed,
  findScrollableTouchTarget,
  getElementAtPoint,
  getEventTarget,
  getParentNode,
  isHTMLElement,
  isScrollable,
} from './composedDom'

const mounted: Element[] = []

function mount(html: string) {
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  mounted.push(container)
  return container
}

function shadowHost(html: string, slotted = '') {
  const host = mount(`<div data-host>${slotted}</div>`).querySelector<HTMLElement>('[data-host]')!
  const shadow = host.attachShadow({ mode: 'open' })
  shadow.innerHTML = html
  return { host, shadow }
}

afterEach(() => {
  mounted.splice(0).forEach((el) => el.remove())
})

describe('isHTMLElement', () => {
  it('accepts elements of this and other windows only', () => {
    const iframe = mount('<iframe></iframe>').querySelector('iframe')!
    const foreign = iframe.contentDocument!.createElement('div')
    expect(foreign instanceof HTMLElement).toBe(false)
    expect(isHTMLElement(foreign)).toBe(true)
    expect(isHTMLElement(document.createElement('span'))).toBe(true)
    expect(isHTMLElement(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))).toBe(false)
    expect(isHTMLElement(document.createTextNode('x'))).toBe(false)
    expect(isHTMLElement(null)).toBe(false)
  })
})

describe('getEventTarget', () => {
  it('returns the innermost target inside a shadow root', () => {
    const { host, shadow } = shadowHost('<button>inner</button>')
    const inner = shadow.querySelector('button')!
    let fromDocument: EventTarget | null = null
    let retargeted: EventTarget | null = null
    const listener = (event: Event) => {
      fromDocument = getEventTarget(event)
      retargeted = event.target
    }
    document.addEventListener('click', listener)
    inner.click()
    document.removeEventListener('click', listener)
    expect(retargeted).toBe(host)
    expect(fromDocument).toBe(inner)
  })

  it('falls back to event.target outside dispatch', () => {
    const event = new Event('custom')
    expect(getEventTarget(event)).toBe(null)
  })
})

describe('containsComposed', () => {
  it('crosses shadow boundaries and handles empty input', () => {
    const { host, shadow } = shadowHost('<span><b>deep</b></span>')
    const deep = shadow.querySelector('b')!
    const outer = host.parentElement!
    expect(containsComposed(outer, deep)).toBe(true)
    expect(containsComposed(host, deep)).toBe(true)
    expect(containsComposed(host, host)).toBe(true)
    expect(outer.contains(deep)).toBe(false)
    expect(containsComposed(deep as unknown as Element, host)).toBe(false)
    expect(containsComposed(null, deep)).toBe(false)
    expect(containsComposed(host, null)).toBe(false)
  })
})

describe('closestComposed', () => {
  it('continues the search through shadow hosts', () => {
    const container = mount('<label data-label><div data-host></div></label>')
    const host = container.querySelector<HTMLElement>('[data-host]')!
    const shadow = host.attachShadow({ mode: 'open' })
    shadow.innerHTML = '<section><i>x</i></section>'
    const inner = shadow.querySelector('i')!
    expect(closestComposed(inner, 'section')).toBe(shadow.querySelector('section'))
    expect(closestComposed(inner, 'label')).toBe(container.querySelector('[data-label]'))
    expect(closestComposed(inner, 'table')).toBe(null)
    expect(closestComposed(null, 'label')).toBe(null)
  })
})

describe('getParentNode', () => {
  it('walks the flat tree: slots, shadow hosts and parents', () => {
    const { host, shadow } = shadowHost(
      '<div data-wrapper><slot></slot></div>',
      '<p data-light>slotted</p>',
    )
    const light = host.querySelector('[data-light]')!
    const slot = shadow.querySelector('slot')!
    const wrapper = shadow.querySelector('[data-wrapper]')!
    expect(getParentNode(light)).toBe(slot)
    expect(getParentNode(wrapper)).toBe(host)
    expect(getParentNode(shadow)).toBe(host)
    expect(getParentNode(host)).toBe(host.parentElement)
    expect(getParentNode(document.documentElement)).toBe(null)
  })
})

describe('getElementAtPoint', () => {
  it('hit-tests documents and shadow roots, and returns null for other nodes', () => {
    const container = mount(
      '<div data-target style="position: fixed; left: 0; top: 0; width: 50px; height: 50px"></div>',
    )
    const target = container.querySelector('[data-target]')!
    expect(getElementAtPoint(document, 10, 10)).toBe(target)
    expect(getElementAtPoint(container, 10, 10)).toBe(null)

    const { shadow } = shadowHost(
      '<i style="position: fixed; left: 100px; top: 0; width: 50px; height: 50px"></i>',
    )
    expect(getElementAtPoint(shadow, 110, 10)).toBe(shadow.querySelector('i'))
  })
})

describe('isScrollable / findScrollableTouchTarget', () => {
  function scrollTree() {
    return mount(`
      <div data-root style="height: 200px; overflow-y: auto">
        <div data-outer style="height: 100px; overflow: auto">
          <div data-intent style="height: 50px; overflow-y: auto; overflow-x: hidden">
            <div data-leaf style="height: 10px"></div>
          </div>
          <div style="height: 300px; width: 400px"></div>
        </div>
      </div>`)
  }

  it('checks the overflow style and size on the requested axis', () => {
    const container = scrollTree()
    const outer = container.querySelector<HTMLElement>('[data-outer]')!
    const intent = container.querySelector<HTMLElement>('[data-intent]')!
    const root = container.querySelector<HTMLElement>('[data-root]')!
    outer.style.width = '100px'
    expect(isScrollable(outer)).toBe(true)
    expect(isScrollable(outer, { axis: 'x' })).toBe(true)
    expect(isScrollable(intent)).toBe(false)
    expect(isScrollable(intent, { allowOverflowIntent: true })).toBe(true)
    expect(isScrollable(intent, { axis: 'x', allowOverflowIntent: true })).toBe(false)
    expect(isScrollable(root)).toBe(false)
    expect(isScrollable(container)).toBe(false)
  })

  it('finds the nearest scrollable ancestor up to the root', () => {
    const container = scrollTree()
    const root = container.querySelector<HTMLElement>('[data-root]')!
    const outer = container.querySelector<HTMLElement>('[data-outer]')!
    const intent = container.querySelector<HTMLElement>('[data-intent]')!
    const leaf = container.querySelector<HTMLElement>('[data-leaf]')!
    expect(findScrollableTouchTarget(leaf, root)).toBe(outer)
    expect(findScrollableTouchTarget(leaf, root, { allowOverflowIntent: true })).toBe(intent)
    expect(findScrollableTouchTarget(leaf, outer)).toBe(outer)
    expect(findScrollableTouchTarget(leaf, intent)).toBe(null)
    expect(findScrollableTouchTarget(null, root, { allowOverflowIntent: true })).toBe(root)
  })

  it('crosses shadow roots and slots', () => {
    const container = mount('<div data-root style="height: 100px; overflow-y: auto"></div>')
    const root = container.querySelector<HTMLElement>('[data-root]')!
    root.innerHTML = '<div data-host><p data-light>slotted</p></div>'
    const host = root.querySelector<HTMLElement>('[data-host]')!
    const shadow = host.attachShadow({ mode: 'open' })
    shadow.innerHTML =
      '<div data-scroller style="height: 40px; overflow-y: scroll"><slot></slot><div style="height: 200px"></div></div>'
    const light = host.querySelector('[data-light]')!
    expect(findScrollableTouchTarget(light, root)).toBe(shadow.querySelector('[data-scroller]'))
  })
})
