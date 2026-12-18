import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Avatar from '.'

const VALID_SRC =
  'data:image/svg+xml,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"></svg>')
const BROKEN_SRC = 'data:image/png;base64,broken'

const components = {
  AvatarRoot: Avatar.Root,
  AvatarImage: Avatar.Image,
  AvatarFallback: Avatar.Fallback,
}

describe('Avatar', () => {
  it('renders a span root and shows the image once loaded, hiding the fallback', async () => {
    const onStatus = vi.fn()
    await render({
      components,
      setup: () => ({ src: VALID_SRC, onStatus }),
      template: `
        <AvatarRoot data-testid="root" v-slot="{ imageLoadingStatus }">
          <AvatarImage :src="src" alt="User" @loading-status-change="onStatus" />
          <AvatarFallback>LT</AvatarFallback>
          <i data-testid="status">{{ imageLoadingStatus }}</i>
        </AvatarRoot>`,
    })
    expect(page.getByTestId('root').element().tagName).toBe('SPAN')
    const img = page.getByRole('img', { name: 'User' })
    await expect.element(img).toBeInTheDocument()
    await expect.element(img).toHaveAttribute('src', VALID_SRC)
    await expect.element(img).not.toHaveAttribute('data-loading')
    await expect.element(img).not.toHaveAttribute('data-starting-style')
    await expect.element(page.getByText('LT')).not.toBeInTheDocument()
    await expect.element(page.getByTestId('status')).toHaveTextContent('loaded')
    expect(onStatus.mock.calls.map((c) => c[0])).toEqual(['loading', 'loaded'])
  })

  it('shows the fallback when the image fails and reports the error', async () => {
    const onStatus = vi.fn()
    await render({
      components,
      setup: () => ({ src: BROKEN_SRC, onStatus }),
      template: `
        <AvatarRoot>
          <AvatarImage :src="src" alt="User" @loading-status-change="onStatus" />
          <AvatarFallback v-slot="{ imageLoadingStatus }">LT {{ imageLoadingStatus }}</AvatarFallback>
        </AvatarRoot>`,
    })
    await expect.element(page.getByText('LT error')).toBeInTheDocument()
    expect(page.getByRole('img').query()).toBeNull()
    expect(onStatus).toHaveBeenLastCalledWith('error')
  })

  it('treats a missing src as an error and shows the fallback', async () => {
    await render({
      components,
      template: `<AvatarRoot><AvatarImage alt="x" /><AvatarFallback>FB</AvatarFallback></AvatarRoot>`,
    })
    await expect.element(page.getByText('FB')).toBeInTheDocument()
  })

  it('keepMounted keeps an aria-hidden img with data-error and no hidden attribute', async () => {
    await render({
      components,
      setup: () => ({ src: BROKEN_SRC }),
      template: `<AvatarRoot><AvatarImage :src="src" keep-mounted data-testid="img" /></AvatarRoot>`,
    })
    const img = page.getByTestId('img')
    await expect.element(img).toHaveAttribute('data-error', '')
    await expect.element(img).not.toHaveAttribute('hidden')
    await expect.element(img).toHaveAttribute('aria-hidden', 'true')
    await expect.element(img).not.toHaveAttribute('data-loading')
  })

  it('delays the fallback', async () => {
    await render({
      components,
      template: `<AvatarRoot><AvatarFallback :delay="150">Later</AvatarFallback></AvatarRoot>`,
    })
    expect(page.getByText('Later').query()).toBeNull()
    await new Promise((r) => setTimeout(r, 60))
    expect(page.getByText('Later').query()).toBeNull()
    await expect.element(page.getByText('Later')).toBeInTheDocument()
  })

  it('reacts to src changes and animates the image out', async () => {
    const src = ref(VALID_SRC)
    await render({
      components,
      setup: () => ({ src }),
      template: `
        <AvatarRoot>
          <AvatarImage :src="src" alt="User" />
          <AvatarFallback>FB</AvatarFallback>
        </AvatarRoot>`,
    })
    await expect.element(page.getByRole('img')).toBeInTheDocument()
    src.value = BROKEN_SRC
    await expect.element(page.getByText('FB')).toBeInTheDocument()
    await expect.element(page.getByRole('img')).not.toBeInTheDocument()
    src.value = VALID_SRC
    await expect.element(page.getByRole('img')).toBeInTheDocument()
    await expect.element(page.getByText('FB')).not.toBeInTheDocument()
  })

  it('passes attributes and supports asChild', async () => {
    await render({
      components,
      setup: () => ({ src: VALID_SRC }),
      template: `
        <AvatarRoot as-child class="avatar"><div data-testid="root">
          <AvatarImage :src="src" alt="User" class="img" width="40" />
        </div></AvatarRoot>`,
    })
    const root = page.getByTestId('root')
    expect(root.element().tagName).toBe('DIV')
    await expect.element(root).toHaveClass('avatar')
    await expect.element(page.getByRole('img')).toHaveClass('img')
    await expect.element(page.getByRole('img')).toHaveAttribute('width', '40')
  })

  it('exposes Image state through the slot when rendering asChild', async () => {
    await render({
      components,
      setup: () => ({ src: VALID_SRC }),
      template: `
        <AvatarRoot>
          <AvatarImage :src="src" as-child keep-mounted v-slot="{ imageLoadingStatus, transitionStatus }">
            <img alt="User" :data-status="imageLoadingStatus" :data-transition="String(transitionStatus)" />
          </AvatarImage>
        </AvatarRoot>`,
    })
    const img = page.getByRole('img', { name: 'User' })
    await expect.element(img).toHaveAttribute('src', VALID_SRC)
    await expect.element(img).toHaveAttribute('data-status', 'loaded')
    await expect.element(img).not.toHaveAttribute('data-transition', 'undefined')
  })

  it('throws when parts are used outside Root', async () => {
    await expect(render(Avatar.Fallback)).rejects.toThrow(/Avatar.Root/)
  })
  it('keepMounted loads the img in place (no preloader) and supports loading="lazy"', async () => {
    const ImageSpy = vi.spyOn(window, 'Image')
    const onStatus = vi.fn()
    await render({
      components,
      setup: () => ({ src: VALID_SRC, onStatus }),
      template: `<AvatarRoot v-slot="{ imageLoadingStatus }">
        <AvatarImage :src="src" keep-mounted loading="lazy" alt="User" data-testid="img" @loading-status-change="onStatus" />
        <AvatarFallback>LT</AvatarFallback><i data-testid="status">{{ imageLoadingStatus }}</i>
      </AvatarRoot>`,
    })
    const img = page.getByTestId('img')
    await expect.element(img).toHaveAttribute('loading', 'lazy')
    await expect.element(page.getByTestId('status')).toHaveTextContent('loaded')
    await expect.element(img).not.toHaveAttribute('hidden')
    await expect.element(img).not.toHaveAttribute('aria-hidden')
    await expect.element(img).not.toHaveAttribute('data-loading')
    await expect.element(page.getByText('LT')).not.toBeInTheDocument()
    expect(onStatus.mock.calls.map((c) => c[0])).toEqual(['loading', 'loaded'])
    expect(ImageSpy).not.toHaveBeenCalled()
    ImageSpy.mockRestore()
  })

  it('keepMounted marks the in-place img with data-loading until it loads', async () => {
    const src = ref<string | undefined>(undefined)
    await render({
      components,
      setup: () => ({ src }),
      template: `<AvatarRoot><AvatarImage :src="src" keep-mounted data-testid="img" /></AvatarRoot>`,
    })
    const img = page.getByTestId('img')
    await expect.element(img).toHaveAttribute('data-error', '')
    src.value = VALID_SRC
    await expect.element(img).not.toHaveAttribute('data-error')
    await expect.element(img).not.toHaveAttribute('hidden')
    await expect.poll(() => img.element().hasAttribute('data-loading')).toBe(false)
    await expect.element(img).not.toHaveAttribute('aria-hidden')
  })

  it('keepMounted never reports an exit transition when a loaded image changes source', async () => {
    const src = ref(VALID_SRC)
    const statuses: unknown[] = []
    await render({
      components,
      setup: () => ({ src, record: (s: unknown) => statuses.push(s) }),
      template: `<AvatarRoot>
        <AvatarImage :src="src" keep-mounted as-child v-slot="{ transitionStatus }">
          <img alt="User" data-testid="img" :data-record="record(transitionStatus)" />
        </AvatarImage>
      </AvatarRoot>`,
    })
    const img = page.getByTestId('img')
    await expect.element(img).not.toHaveAttribute('aria-hidden')
    const seen = new Set<string>()
    const observer = new MutationObserver((records) => {
      for (const r of records)
        if (r.attributeName && img.element().hasAttribute(r.attributeName))
          seen.add(r.attributeName)
    })
    observer.observe(img.element(), { attributes: true })
    statuses.length = 0
    src.value = BROKEN_SRC
    await expect.element(img).toHaveAttribute('data-error', '')
    await new Promise((resolve) => setTimeout(resolve, 50))
    observer.disconnect()
    expect(seen.has('data-ending-style')).toBe(false)
    expect(img.element().hasAttribute('data-ending-style')).toBe(false)
    expect(statuses).not.toContain('ending')
  })

  it('sets data-loading/data-error and aria-hidden only with keepMounted', async () => {
    const src = ref(VALID_SRC)
    await render({
      components,
      setup: () => ({ src }),
      template: `<AvatarRoot><AvatarImage :src="src" alt="User" data-testid="img" /></AvatarRoot>`,
    })
    const img = page.getByTestId('img')
    await expect.element(img).toBeInTheDocument()
    expect(img.element().hasAttribute('data-loading')).toBe(false)
    expect(img.element().hasAttribute('aria-hidden')).toBe(false)
  })

  it('exports the Base UI data attribute map', () => {
    expect(Avatar.AvatarImageDataAttributes.loading).toBe('data-loading')
  })
})
