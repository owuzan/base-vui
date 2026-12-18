import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-vue'
import { defineComponent, h } from 'vue'
import { createContext, withNamespace } from '.'

const ThingContext = createContext<{ label: string }>('Thing')

const Part = defineComponent(() => {
  const context = ThingContext.use('Part')
  return () => h('span', { 'data-testid': 'part' }, context.label)
})

const Root = defineComponent((_, { slots }) => {
  ThingContext.provide({ label: 'provided' })
  return () => slots.default?.()
})

describe('createContext', () => {
  it('provides the value to descendants', async () => {
    const screen = await render({ components: { Root, Part }, template: '<Root><Part /></Root>' })
    await expect.element(screen.getByTestId('part')).toHaveTextContent('provided')
  })

  it('throws a consistent error outside the provider', async () => {
    await expect(render(Part)).rejects.toThrow(
      '[vue-base] <Thing.Part> must be used within <Thing.Root>.',
    )
  })

  it('returns null from useOptional outside the provider', async () => {
    let value: unknown = 'unset'
    await render(defineComponent(() => ((value = ThingContext.useOptional()), () => null)))
    expect(value).toBeNull()
  })

  it('names the namespace a part was re-exported under', async () => {
    await expect(render(withNamespace(Part, 'Other'))).rejects.toThrow(
      '<Other.Part> must be used within <Other.Root>.',
    )
  })
})
