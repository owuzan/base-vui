import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, ref, shallowRef } from 'vue'
import DirectionProvider from '../../components/direction-provider/DirectionProvider.vue'
import { usePositioner, type UsePositionerOptions } from './usePositioner'

type Options = Omit<UsePositionerOptions, 'open' | 'anchor' | 'floating' | 'arrow'>

function renderPositioner(
  options: () => Options,
  anchorStyle = 'position:absolute; left:200px; top:200px',
  floatingWidth = '80px',
) {
  const Comp = defineComponent({
    setup() {
      const anchor = shallowRef<HTMLElement | null>(null)
      const floating = shallowRef<HTMLElement | null>(null)
      const arrow = shallowRef<HTMLElement | null>(null)
      const api = usePositioner(() => ({ ...options(), open: true, anchor, floating, arrow }))
      return () => [
        h('button', {
          ref: anchor,
          style: `${anchorStyle}; width:100px; height:40px`,
          'data-testid': 'anchor',
        }),
        h(
          'div',
          {
            ref: floating,
            'data-testid': 'positioner',
            style: { ...api.floatingStyles.value, width: floatingWidth, height: '50px' },
            ...api.positionerAttrs.value,
          },
          [
            h('span', {
              ref: arrow,
              'data-testid': 'arrow',
              style: { ...api.arrowStyles.value, width: '10px', height: '10px' },
            }),
          ],
        ),
      ]
    },
  })
  return render(
    defineComponent({
      setup: () => () =>
        h('div', { style: 'position:relative; width:800px; height:600px' }, [h(Comp)]),
    }),
  )
}

const positioner = () => page.getByTestId('positioner').element() as HTMLElement
const rect = (id: string) => page.getByTestId(id).element().getBoundingClientRect()

describe('usePositioner', () => {
  it('places on the requested side with offset and sets data attributes and CSS vars', async () => {
    await renderPositioner(() => ({ side: 'bottom', align: 'start', sideOffset: 8 }))
    await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'bottom')
    await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-align', 'start')
    await expect.poll(() => rect('positioner').top - rect('anchor').bottom).toBeCloseTo(8, 0)
    expect(rect('positioner').left).toBeCloseTo(rect('anchor').left, 0)
    const style = positioner().style
    expect(style.getPropertyValue('--anchor-width')).toBe('100px')
    expect(style.getPropertyValue('--anchor-height')).toBe('40px')
    expect(parseFloat(style.getPropertyValue('--available-height'))).toBeGreaterThan(0)
    expect(parseFloat(style.getPropertyValue('--available-width'))).toBeGreaterThan(0)
    expect(style.getPropertyValue('--transform-origin')).toMatch(/px -8px$/)
    expect(style.getPropertyValue('--positioner-width')).toBe('80px')
    expect(style.getPropertyValue('--positioner-height')).toBe('50px')
  })

  it('leaves measured CSS vars unset until positioned, so var() sizing does not collapse to 0', async () => {
    const Comp = defineComponent({
      setup() {
        const floating = shallowRef<HTMLElement | null>(null)
        const api = usePositioner(() => ({ open: false, anchor: null, floating }))
        return () =>
          h('div', { ref: floating, 'data-testid': 'positioner', style: api.floatingStyles.value })
      },
    })
    await render(Comp)
    const style = positioner().style
    expect(style.getPropertyValue('--positioner-width')).toBe('')
    expect(style.getPropertyValue('--positioner-height')).toBe('')
    expect(style.getPropertyValue('--anchor-width')).toBe('')
    expect(style.getPropertyValue('--available-width')).toBe('100vw')
    expect(style.getPropertyValue('--available-height')).toBe('100vh')
  })

  it('supports offset functions and alignOffset', async () => {
    await renderPositioner(() => ({
      side: 'right',
      align: 'start',
      sideOffset: ({ anchor }) => anchor.width / 10,
      alignOffset: 4,
    }))
    await expect.poll(() => rect('positioner').left - rect('anchor').right).toBeCloseTo(10, 0)
    expect(rect('positioner').top - rect('anchor').top).toBeCloseTo(4, 0)
  })

  it('flips to the opposite side on collision', async () => {
    await renderPositioner(() => ({ side: 'top' }), 'position:fixed; left:200px; top:2px')
    await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'bottom')
  })

  it('shifts before flipping the alignment when collisionAvoidance.side is shift', async () => {
    await renderPositioner(
      () => ({ side: 'bottom', align: 'start', collisionAvoidance: { side: 'shift' } }),
      'position:fixed; right:2px; top:200px',
      '300px',
    )
    await expect.poll(() => rect('positioner').top).toBeCloseTo(rect('anchor').bottom, 0)
    expect(rect('positioner').right).toBeLessThanOrEqual(window.innerWidth - 4.5)
    expect(positioner().dataset.align).toBe('start')
    expect(positioner().dataset.side).toBe('bottom')
  })

  it('does not flip when collisionAvoidance.side is none', async () => {
    await renderPositioner(
      () => ({ side: 'top', collisionAvoidance: { side: 'none', align: 'none' } }),
      'position:fixed; left:200px; top:2px',
    )
    await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'top')
  })

  it('keeps the side when only collisionAvoidance.side is none and the alignment overflows', async () => {
    await renderPositioner(
      () => ({ side: 'top', collisionAvoidance: { side: 'none' } }),
      'position:fixed; left:20px; top:300px',
      '300px',
    )
    await expect.poll(() => rect('positioner').bottom).toBe(rect('anchor').top)
    expect(positioner().dataset.side).toBe('top')
  })

  it('maps logical sides with the direction and reports them back', async () => {
    const dir = ref<'ltr' | 'rtl'>('rtl')
    const Inner = defineComponent({
      setup() {
        const anchor = shallowRef<HTMLElement | null>(null)
        const floating = shallowRef<HTMLElement | null>(null)
        const api = usePositioner(() => ({ side: 'inline-end', open: true, anchor, floating }))
        return () => [
          h('button', {
            ref: anchor,
            'data-testid': 'anchor',
            style: 'position:fixed; left:300px; top:200px; width:50px; height:20px',
          }),
          h('div', {
            ref: floating,
            'data-testid': 'positioner',
            style: { ...api.floatingStyles.value, width: '40px', height: '20px' },
            ...api.positionerAttrs.value,
          }),
        ]
      },
    })
    await render({
      setup: () => () => h(DirectionProvider, { direction: dir.value }, () => h(Inner)),
    })
    await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'inline-end')
    await expect.poll(() => rect('positioner').right).toBeLessThanOrEqual(rect('anchor').left + 0.5)
  })

  it('positions the arrow', async () => {
    await renderPositioner(() => ({ side: 'bottom' }))
    await expect
      .poll(() => (page.getByTestId('arrow').element() as HTMLElement).style.left)
      .not.toBe('')
    const arrowCenter = rect('arrow').left + 5
    expect(arrowCenter).toBeCloseTo(rect('anchor').left + 50, 0)
  })

  it('supports positionMethod fixed', async () => {
    await renderPositioner(() => ({ positionMethod: 'fixed' }))
    await expect.poll(() => positioner().style.position).toBe('fixed')
  })
})
