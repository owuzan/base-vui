import { beforeEach } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { cleanup } from 'vitest-browser-vue/pure'

const POINTER_ANCHOR = 'vitest-pointer-anchor'

// Tests share one page and Chromium fires pointer events when content renders under the pointer.
// The previous test is unmounted first so its layers cannot react to the move.
beforeEach(async () => {
  cleanup()
  // vitest-browser-vue's cleanup() unmounts but leaves each render container in <body>.
  for (const el of document.body.querySelectorAll(':scope > div[data-testid^="__vitest_"]')) {
    if (el.childElementCount === 0) el.remove()
  }
  const anchor = document.createElement('div')
  anchor.setAttribute('data-testid', POINTER_ANCHOR)
  anchor.style.cssText = 'position: fixed; right: 0; top: 50%; width: 10px; height: 10px'
  document.body.appendChild(anchor)
  await userEvent.hover(page.getByTestId(POINTER_ANCHOR), { force: true })
  anchor.remove()
})
