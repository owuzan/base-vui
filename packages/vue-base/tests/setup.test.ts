import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-vue'

const staleContainers = () =>
  document.body.querySelectorAll(':scope > div[data-testid^="__vitest_"]').length

describe('test setup', () => {
  it('renders multi-root templates into containers appended to body', async () => {
    await render({ template: '<p>first</p><p>second</p>' })
    await render({ template: '<Teleport to="body"><p>teleported</p></Teleport>' })
    expect(staleContainers()).toBe(2)
  })

  it('starts each test without previous render containers or the pointer anchor', () => {
    expect(staleContainers()).toBe(0)
    expect(document.querySelector('[data-testid="vitest-pointer-anchor"]')).toBeNull()
  })
})
