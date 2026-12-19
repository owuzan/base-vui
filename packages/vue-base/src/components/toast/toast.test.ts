import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref, type PropType } from 'vue'
import TestPopup from '../../../tests/fixtures/TestPopup.vue'
import * as Toast from '.'
import type {
  ToastManager,
  ToastManagerPositionerProps,
  ToastPositionerOptions,
  ToastSwipeDirection,
  ToastTransitionStatus,
  UseToastManagerReturn,
  UseToastManagerReturnValue,
} from '.'

let manager: UseToastManagerReturn

const Capture = defineComponent({
  setup() {
    manager = Toast.useToastManager()
    return () => null
  },
})

const TypedList = defineComponent({
  setup() {
    const { toasts } = Toast.useToastManager<{ progress: number }>()
    return () =>
      toasts.value.map((toast) =>
        h(Toast.Root, { key: toast.id, toast }, () =>
          h('span', { 'data-testid': 'typed-progress' }, String(toast.data?.progress)),
        ),
      )
  },
})

const List = defineComponent({
  components: {
    ToastRoot: Toast.Root,
    ToastContent: Toast.Content,
    ToastTitle: Toast.Title,
    ToastDescription: Toast.Description,
    ToastAction: Toast.Action,
    ToastClose: Toast.Close,
  },
  props: {
    swipeDirection: {
      type: [String, Array] as PropType<ToastSwipeDirection | ToastSwipeDirection[]>,
      default: undefined,
    },
  },
  setup() {
    const { toasts } = Toast.useToastManager()
    return { toasts }
  },
  template: `
    <ToastRoot
      v-for="toast in toasts"
      :key="toast.id"
      :toast="toast"
      :swipe-direction="swipeDirection"
      :data-testid="'toast-' + toast.id"
    >
      <ToastContent :data-testid="'content-' + toast.id">
        <ToastTitle :data-testid="'title-' + toast.id" />
        <ToastDescription :data-testid="'description-' + toast.id" />
        <ToastAction :data-testid="'action-' + toast.id" />
        <ToastClose :data-testid="'close-' + toast.id" aria-label="Close">x</ToastClose>
      </ToastContent>
    </ToastRoot>`,
})

interface SetupOptions {
  provider?: Record<string, unknown>
  list?: Record<string, unknown>
  before?: string
  after?: string
  setup?: () => Record<string, unknown>
}

async function setup(options: SetupOptions = {}) {
  const screen = await render({
    components: {
      ToastProvider: Toast.Provider,
      ToastPortal: Toast.Portal,
      ToastViewport: Toast.Viewport,
      Capture,
      List,
      TestPopup,
    },
    setup: () => ({
      providerProps: options.provider ?? {},
      listProps: options.list ?? {},
      ...options.setup?.(),
    }),
    template: `
      ${options.before ?? ''}
      <ToastProvider v-bind="providerProps">
        <Capture />
        <ToastPortal data-testid="portal">
          <ToastViewport data-testid="viewport"><List v-bind="listProps" /></ToastViewport>
        </ToastPortal>
        ${options.after ?? ''}
      </ToastProvider>
      <div data-testid="away" style="position: fixed; right: 0; bottom: 0; width: 4px; height: 4px" />`,
  })
  // Keep the real mouse away from where toasts render so hover never pauses timers by accident.
  await userEvent.hover(page.getByTestId('away'))
  return screen
}

async function add(options: Parameters<UseToastManagerReturn['add']>[0]) {
  const id = manager.add(options)
  await nextTick()
  return id
}

const toastEl = (id: string) => page.getByTestId(`toast-${id}`)
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function pointer(el: Element, type: string, x: number, y: number) {
  el.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      button: 0,
      pointerId: 7,
      pointerType: 'mouse',
    }),
  )
}

async function swipe(el: Element, dx: number, dy: number) {
  pointer(el, 'pointerdown', 100, 100)
  // The first move only re-bases the gesture, like Base UI.
  pointer(el, 'pointermove', 100, 100)
  pointer(el, 'pointermove', 100 + dx / 2, 100 + dy / 2)
  pointer(el, 'pointermove', 100 + dx, 100 + dy)
  await nextTick()
  pointer(el, 'pointerup', 100 + dx, 100 + dy)
  await nextTick()
}

afterEach(() => {
  document.querySelectorAll('style[data-toast-test]').forEach((el) => el.remove())
})

describe('Toast', () => {
  describe('rendering & ARIA', () => {
    it('renders the viewport as an exempt region landmark in a portal', async () => {
      await setup()
      const viewport = page.getByTestId('viewport')
      await expect.element(viewport).toHaveAttribute('role', 'region')
      await expect.element(viewport).toHaveAttribute('data-base-ui-toast-viewport', '')
      await expect.element(viewport).toHaveAttribute('tabindex', '-1')
      await expect.element(viewport).toHaveAttribute('aria-label', 'Notifications')
      await expect.element(viewport).toHaveAttribute('aria-live', 'polite')
      await expect.element(viewport).toHaveAttribute('aria-atomic', 'false')
      await expect.element(viewport).toHaveAttribute('aria-relevant', 'additions text')
      expect(page.getByTestId('portal').element().parentElement).toBe(document.body)
    })

    it('renders title, description and dialog semantics', async () => {
      await setup()
      const id = await add({ title: 'Saved', description: 'Your file was saved' })
      const root = toastEl(id)
      await expect.element(root).toHaveAttribute('role', 'dialog')
      await expect.element(root).toHaveAttribute('aria-modal', 'false')
      await expect.element(root).toHaveAttribute('tabindex', '0')
      const title = page.getByTestId(`title-${id}`)
      const description = page.getByTestId(`description-${id}`)
      expect(title.element().tagName).toBe('H2')
      expect(description.element().tagName).toBe('P')
      await expect.element(title).toHaveTextContent('Saved')
      await expect.element(description).toHaveTextContent('Your file was saved')
      await expect.element(root).toHaveAttribute('aria-labelledby', title.element().id)
      await expect.element(root).toHaveAttribute('aria-describedby', description.element().id)
      await expect.element(page.getByRole('dialog', { name: 'Saved' })).toBeVisible()
    })

    it('omits title/description when there is no content', async () => {
      await setup()
      const id = await add({ description: 'Only description' })
      await expect.element(page.getByTestId(`description-${id}`)).toBeInTheDocument()
      expect(document.querySelector(`[data-testid="title-${id}"]`)).toBeNull()
      await expect.element(toastEl(id)).not.toHaveAttribute('aria-labelledby')
    })

    it('announces low priority politely and high priority through an alert region', async () => {
      await setup()
      const viewport = page.getByTestId('viewport').element()
      const id = await add({ title: 'Polite', description: 'hello' })
      expect(viewport.querySelector('[role="alert"]')).toBeNull()
      await expect.element(toastEl(id)).not.toHaveAttribute('aria-hidden')
      const urgent = await add({ title: 'Urgent', description: 'now', priority: 'high' })
      await expect
        .poll(() => viewport.querySelector('[role="alert"]')?.textContent)
        .toBe('Urgentnow')
      expect(viewport.querySelector('[role="alert"]')!.getAttribute('aria-atomic')).toBe('true')
      await expect.element(toastEl(urgent)).toHaveAttribute('role', 'alertdialog')
      await expect.element(toastEl(urgent)).toHaveAttribute('aria-hidden', 'true')
      await expect.element(toastEl(id)).toHaveAttribute('role', 'dialog')
      await userEvent.keyboard('{F6}')
      await userEvent.tab()
      await expect.element(toastEl(urgent)).not.toHaveAttribute('aria-hidden')
      await expect.poll(() => viewport.querySelector('[role="alert"]')).toBeNull()
    })

    it('exposes data-type on root and text parts', async () => {
      await setup()
      const id = await add({ title: 'Oops', type: 'error' })
      await expect.element(toastEl(id)).toHaveAttribute('data-type', 'error')
      await expect.element(page.getByTestId(`title-${id}`)).toHaveAttribute('data-type', 'error')
      await expect.element(page.getByTestId(`close-${id}`)).toHaveAttribute('data-type', 'error')
    })

    it('supports custom slot content and asChild on Root', async () => {
      const AsChildList = defineComponent({
        setup() {
          const { toasts } = Toast.useToastManager()
          return () =>
            toasts.value.map((toast) =>
              h(
                Toast.Root,
                { key: toast.id, toast, asChild: true },
                {
                  default: () =>
                    h('li', { 'data-testid': 'li-toast', class: 'mine' }, [
                      h(Toast.Title, null, { default: () => `Custom ${toast.title}` }),
                    ]),
                },
              ),
            )
        },
      })
      await render({
        components: {
          ToastProvider: Toast.Provider,
          ToastViewport: Toast.Viewport,
          AsChildList,
          Capture,
        },
        template: `<ToastProvider><Capture /><ToastViewport as="ol"><AsChildList /></ToastViewport></ToastProvider>`,
      })
      await add({ title: 'x' })
      const li = page.getByTestId('li-toast')
      await expect.element(li).toHaveAttribute('role', 'dialog')
      await expect.element(li).toHaveClass('mine')
      await expect.element(li).toHaveTextContent('Custom x')
    })

    it('throws when parts are used outside the Provider', async () => {
      const Bad = defineComponent({
        setup() {
          Toast.useToastManager()
          return () => null
        },
      })
      let error: unknown
      try {
        await render(Bad)
      } catch (err) {
        error = err
      }
      expect(String(error)).toMatch(/Toast.Provider/)
    })
  })

  describe('manager: add / update / close / promise', () => {
    it('adds newest first, returns ids and updates when the id already exists', async () => {
      await setup()
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B' })
      expect(typeof a).toBe('string')
      await expect.element(toastEl(b)).toBeVisible()
      expect(manager.toasts.value.map((t) => t.title)).toEqual(['B', 'A'])
      await add({ id: a, title: 'A2' })
      await expect.element(page.getByTestId(`title-${a}`)).toHaveTextContent('A2')
      expect(manager.toasts.value).toHaveLength(2)
    })

    it('update accepts an object or a function and replaces data', async () => {
      await setup()
      const id = await add({ title: 'Upload', data: { progress: 1 } })
      manager.update(id, { description: '50%', data: { done: false } })
      await expect.element(page.getByTestId(`description-${id}`)).toHaveTextContent('50%')
      expect(manager.toasts.value[0].data).toEqual({ done: false })
      manager.update(id, (prev) => ({ title: `${prev.title}ed`, type: 'success' }))
      await expect.element(page.getByTestId(`title-${id}`)).toHaveTextContent('Uploaded')
      await expect.element(toastEl(id)).toHaveAttribute('data-type', 'success')
    })

    it('close(id) and close() remove toasts and call onClose/onRemove', async () => {
      await setup()
      const onClose = vi.fn()
      const onRemove = vi.fn()
      const a = await add({ title: 'A', onClose, onRemove })
      const b = await add({ title: 'B' })
      const c = await add({ title: 'C' })
      await expect.element(toastEl(a)).toBeInTheDocument()
      manager.close(a)
      expect(onClose).toHaveBeenCalledTimes(1)
      await expect.element(toastEl(a)).not.toBeInTheDocument()
      expect(onRemove).toHaveBeenCalledTimes(1)
      manager.close()
      await expect.element(toastEl(b)).not.toBeInTheDocument()
      await expect.element(toastEl(c)).not.toBeInTheDocument()
      expect(manager.toasts.value).toEqual([])
    })

    it('promise shows loading then success', async () => {
      await setup()
      let resolve!: (value: string) => void
      const promise = new Promise<string>((r) => (resolve = r))
      const returned = manager.promise(promise, {
        loading: 'Loading…',
        success: (value) => ({ title: 'Done', description: value }),
        error: 'Failed',
      })
      const id = manager.toasts.value[0].id
      await expect.element(toastEl(id)).toHaveAttribute('data-type', 'loading')
      await expect.element(page.getByTestId(`description-${id}`)).toHaveTextContent('Loading…')
      resolve('42 rows')
      await expect.element(toastEl(id)).toHaveAttribute('data-type', 'success')
      await expect.element(page.getByTestId(`description-${id}`)).toHaveTextContent('42 rows')
      await expect(returned).resolves.toBe('42 rows')
    })

    it('promise shows error on rejection', async () => {
      await setup()
      let reject!: (reason: Error) => void
      const promise = new Promise<string>((_, r) => (reject = r))
      manager
        .promise(promise, {
          loading: 'Loading…',
          success: 'ok',
          error: (err) => `Error: ${(err as Error).message}`,
        })
        .catch(() => {})
      const id = manager.toasts.value[0].id
      reject(new Error('boom'))
      await expect.element(toastEl(id)).toHaveAttribute('data-type', 'error')
      await expect.element(page.getByTestId(`description-${id}`)).toHaveTextContent('Error: boom')
    })

    it('createToastManager drives a Provider from outside components', async () => {
      const global: ToastManager = Toast.createToastManager()
      await setup({ provider: { toastManager: global } })
      const id = global.add({ title: 'Global' })
      await expect.element(page.getByTestId(`title-${id}`)).toHaveTextContent('Global')
      global.update(id, { title: 'Global 2' })
      await expect.element(page.getByTestId(`title-${id}`)).toHaveTextContent('Global 2')
      global.close(id)
      await expect.element(toastEl(id)).not.toBeInTheDocument()
      const p = Promise.resolve('x')
      await global.promise(p, { loading: 'l', success: 's', error: 'e' })
      await expect.poll(() => manager.toasts.value[0]?.type).toBe('success')
    })
  })

  it('accepts a manager typed with its own toast data', async () => {
    const typed = Toast.createToastManager<{ progress: number }>()
    await render(() =>
      h(Toast.Provider, { toastManager: typed }, () =>
        h(Toast.Portal, () => h(Toast.Viewport, () => h(TypedList))),
      ),
    )
    typed.add({ title: 'Upload', data: { progress: 40 } })
    await expect.element(page.getByTestId('typed-progress')).toHaveTextContent('40')
  })

  describe('timers', () => {
    it('auto-dismisses after the Provider timeout and per-toast timeout', async () => {
      await setup({ provider: { timeout: 150 } })
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B', timeout: 0 })
      await expect.element(toastEl(a)).toBeInTheDocument()
      await expect.element(toastEl(a)).not.toBeInTheDocument()
      await sleep(250)
      await expect.element(toastEl(b)).toBeInTheDocument()
    })

    it('defaults the timeout to 5000ms', async () => {
      await setup()
      const timeouts = vi.spyOn(window, 'setTimeout')
      await add({ title: 'A' })
      expect(timeouts.mock.calls.some(([, delay]) => delay === 5000)).toBe(true)
      timeouts.mockRestore()
    })

    it('loading toasts never auto-dismiss', async () => {
      await setup({ provider: { timeout: 100 } })
      manager.promise(new Promise(() => {}), { loading: 'wait', success: 's', error: 'e' })
      await sleep(250)
      expect(manager.toasts.value).toHaveLength(1)
    })

    it('pauses while hovering the viewport', async () => {
      await setup({ provider: { timeout: 200 } })
      const id = await add({ title: 'Hover me' })
      await userEvent.hover(toastEl(id))
      await sleep(400)
      await expect.element(toastEl(id)).toBeInTheDocument()
      await userEvent.unhover(toastEl(id))
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })

    it('pauses while focus is inside the viewport', async () => {
      await setup({ provider: { timeout: 200 }, before: '<button>outside</button>' })
      const id = await add({ title: 'Focus me' })
      ;(page.getByTestId(`close-${id}`).element() as HTMLElement).focus()
      await sleep(400)
      await expect.element(toastEl(id)).toBeInTheDocument()
      ;(page.getByRole('button', { name: 'outside' }).element() as HTMLElement).focus()
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })

    it('pauses while the window is blurred', async () => {
      await setup({ provider: { timeout: 200 } })
      window.dispatchEvent(new FocusEvent('blur'))
      const id = await add({ title: 'Blur' })
      await sleep(400)
      await expect.element(toastEl(id)).toBeInTheDocument()
      window.dispatchEvent(new FocusEvent('focus'))
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })
  })

  describe('limit, stacking and data attributes', () => {
    it('marks toasts beyond the limit with data-limited', async () => {
      await setup({ provider: { limit: 2 } })
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B' })
      const c = await add({ title: 'C' })
      await expect.element(toastEl(a)).toHaveAttribute('data-limited', '')
      await expect.element(toastEl(b)).not.toHaveAttribute('data-limited')
      expect(manager.toasts.value.find((t) => t.id === a)?.limited).toBe(true)
      manager.close(c)
      await expect.element(toastEl(a)).not.toHaveAttribute('data-limited')
    })

    it('defaults the limit to 3', async () => {
      await setup()
      const first = await add({ title: '1' })
      await add({ title: '2' })
      await add({ title: '3' })
      await expect.element(toastEl(first)).not.toHaveAttribute('data-limited')
      await add({ title: '4' })
      await expect.element(toastEl(first)).toHaveAttribute('data-limited', '')
    })

    it('sets --toast-index, --toast-offset-y and --toast-height', async () => {
      await setup()
      const style = document.createElement('style')
      style.dataset.toastTest = ''
      style.textContent =
        '[data-testid^="toast-"] { display: block; height: 10px; overflow: hidden; } [data-testid^="toast-"] * { margin: 0; } [data-testid^="content-"] { height: 40px; }'
      document.head.append(style)
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B' })
      const css = (id: string, name: string) =>
        (toastEl(id).element() as HTMLElement).style.getPropertyValue(name)
      await expect.poll(() => css(b, '--toast-index')).toBe('0')
      await expect.poll(() => css(a, '--toast-index')).toBe('1')
      await expect.poll(() => css(b, '--toast-height')).toBe('40px')
      await expect.poll(() => css(b, '--toast-offset-y')).toBe('0px')
      await expect.poll(() => css(a, '--toast-offset-y')).toBe('40px')
      await expect
        .poll(() =>
          (page.getByTestId('viewport').element() as HTMLElement).style.getPropertyValue(
            '--toast-frontmost-height',
          ),
        )
        .toBe('40px')
      manager.close(b)
      await expect.poll(() => css(a, '--toast-index')).toBe('0')
      await expect.poll(() => css(a, '--toast-offset-y')).toBe('0px')
    })

    it('sets data-expanded on hover and data-behind on toasts behind the front one', async () => {
      await setup()
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B' })
      const viewport = page.getByTestId('viewport')
      await expect.element(page.getByTestId(`content-${a}`)).toHaveAttribute('data-behind', '')
      await expect.element(page.getByTestId(`content-${b}`)).not.toHaveAttribute('data-behind')
      await expect.element(viewport).not.toHaveAttribute('data-expanded')
      await userEvent.hover(toastEl(b))
      await expect.element(viewport).toHaveAttribute('data-expanded', '')
      await expect.element(toastEl(a)).toHaveAttribute('data-expanded', '')
      await expect.element(page.getByTestId(`content-${a}`)).toHaveAttribute('data-expanded', '')
      await userEvent.unhover(toastEl(b))
      await expect.element(viewport).not.toHaveAttribute('data-expanded')
    })

    it('applies starting and ending transition styles', async () => {
      const style = document.createElement('style')
      style.dataset.toastTest = ''
      style.textContent = `
        [data-testid^="toast-"] { transition: opacity 150ms; }
        [data-testid^="toast-"][data-ending-style] { opacity: 0; }`
      document.head.append(style)
      await setup()
      const id = await add({ title: 'A' })
      const el = await toastEl(id).element()
      await expect.element(toastEl(id)).not.toHaveAttribute('data-starting-style')
      manager.close(id)
      await expect.element(toastEl(id)).toHaveAttribute('data-ending-style', '')
      expect(el.isConnected).toBe(true)
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })
  })

  describe('pointer & parts', () => {
    it('Close button dismisses the toast', async () => {
      await setup()
      const id = await add({ title: 'A' })
      await userEvent.click(page.getByTestId(`close-${id}`))
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })

    it('disabled Close button does not dismiss', async () => {
      const Custom = defineComponent({
        components: { ToastRoot: Toast.Root, ToastClose: Toast.Close },
        setup: () => ({ toasts: Toast.useToastManager().toasts }),
        template: `<ToastRoot v-for="t in toasts" :key="t.id" :toast="t" data-testid="r"><ToastClose disabled>x</ToastClose></ToastRoot>`,
      })
      await render({
        components: {
          ToastProvider: Toast.Provider,
          ToastViewport: Toast.Viewport,
          Capture,
          Custom,
        },
        template: `<ToastProvider><Capture /><ToastViewport><Custom /></ToastViewport></ToastProvider>`,
      })
      await add({ title: 'A' })
      const close = page.getByText('x')
      await expect.element(close).toBeDisabled()
      await userEvent.click(close, { force: true })
      await sleep(50)
      await expect.element(page.getByTestId('r')).toBeInTheDocument()
    })

    it('Action renders actionProps and only when provided', async () => {
      await setup()
      const onClick = vi.fn()
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B', actionProps: { children: 'Undo', onClick } })
      await expect.element(page.getByTestId(`action-${b}`)).toHaveTextContent('Undo')
      expect(page.getByTestId(`action-${b}`).element().tagName).toBe('BUTTON')
      expect(document.querySelector(`[data-testid="action-${a}"]`)).toBeNull()
      await userEvent.click(page.getByRole('button', { name: 'Undo' }))
      expect(onClick).toHaveBeenCalledTimes(1)
      await expect.element(toastEl(b)).toBeInTheDocument()
    })
  })

  describe('swipe to dismiss', () => {
    it('dismisses when swiped past the threshold in an allowed direction', async () => {
      await setup()
      const id = await add({ title: 'Swipe' })
      const el = await toastEl(id).element()
      pointer(el, 'pointerdown', 100, 100)
      await expect.element(toastEl(id)).toHaveAttribute('data-swiping', '')
      pointer(el, 'pointermove', 100, 100)
      pointer(el, 'pointermove', 130, 100)
      await expect.element(toastEl(id)).toHaveAttribute('data-swipe-direction', 'right')
      await expect
        .poll(() => (el as HTMLElement).style.getPropertyValue('--toast-swipe-movement-x'))
        .toBe('30px')
      pointer(el, 'pointermove', 160, 100)
      pointer(el, 'pointerup', 160, 100)
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })

    it('exposes data-swipe-direction while closing', async () => {
      const style = document.createElement('style')
      style.dataset.toastTest = ''
      style.textContent = `[data-testid^="toast-"] { transition: opacity 150ms; }
        [data-testid^="toast-"][data-ending-style] { opacity: 0; }`
      document.head.append(style)
      await setup()
      const id = await add({ title: 'Swipe' })
      await swipe(await toastEl(id).element(), 0, 80)
      await expect.element(toastEl(id)).toHaveAttribute('data-swipe-direction', 'down')
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })

    it('snaps back when below the threshold and resists disallowed directions', async () => {
      await setup()
      const id = await add({ title: 'Swipe' })
      const el = (await toastEl(id).element()) as HTMLElement
      await swipe(el, 20, 0)
      await expect.element(toastEl(id)).not.toHaveAttribute('data-swiping')
      expect(el.style.getPropertyValue('--toast-swipe-movement-x')).toBe('0px')
      pointer(el, 'pointerdown', 100, 100)
      pointer(el, 'pointermove', 100, 100)
      pointer(el, 'pointermove', 100, 0)
      await expect.poll(() => el.style.getPropertyValue('--toast-swipe-movement-y')).toBe('-10px')
      pointer(el, 'pointerup', 100, 0)
      await sleep(50)
      await expect.element(toastEl(id)).toBeInTheDocument()
    })

    it('respects swipeDirection and ignores interactive elements', async () => {
      await setup({ list: { swipeDirection: 'up' } })
      const id = await add({ title: 'Swipe', actionProps: { children: 'Act' } })
      const el = await toastEl(id).element()
      await swipe(el, 80, 0)
      await sleep(50)
      await expect.element(toastEl(id)).toBeInTheDocument()
      await swipe(page.getByTestId(`action-${id}`).element(), 0, -80)
      await sleep(50)
      await expect.element(toastEl(id)).toBeInTheDocument()
      await swipe(el, 0, -80)
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })

    it('pauses timers while swiping', async () => {
      await setup({ provider: { timeout: 150 } })
      const id = await add({ title: 'Swipe' })
      const el = await toastEl(id).element()
      pointer(el, 'pointerdown', 100, 100)
      pointer(el, 'pointermove', 100, 100)
      pointer(el, 'pointermove', 120, 100)
      await sleep(300)
      await expect.element(toastEl(id)).toBeInTheDocument()
      pointer(el, 'pointerup', 120, 100)
      // A swipe press counts as hovering; it ends once the pointer is seen outside the viewport.
      await expect.element(page.getByTestId('viewport')).toHaveAttribute('data-expanded', '')
      document.body.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })
  })

  describe('keyboard', () => {
    it('F6 moves focus to the viewport and back', async () => {
      await setup({ before: '<button>start</button>' })
      await add({ title: 'A' })
      const start = page.getByRole('button', { name: 'start' })
      await userEvent.click(start)
      await userEvent.keyboard('{F6}')
      expect(document.activeElement).toBe(page.getByTestId('viewport').element())
      await userEvent.keyboard('{F6}')
      expect(document.activeElement).toBe(start.element())
    })

    it('F6 does nothing without toasts', async () => {
      await setup({ before: '<button>start</button>' })
      const start = page.getByRole('button', { name: 'start' })
      await userEvent.click(start)
      await userEvent.keyboard('{F6}')
      expect(document.activeElement).toBe(start.element())
    })

    it('Escape closes the focused toast and moves keyboard focus to the next toast', async () => {
      await setup()
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B' })
      await userEvent.keyboard('{F6}')
      await userEvent.tab()
      expect(document.activeElement).toBe(toastEl(b).element())
      await userEvent.keyboard('{Escape}')
      await expect.element(toastEl(b)).not.toBeInTheDocument()
      expect(document.activeElement).toBe(toastEl(a).element())
    })

    it('Close activates with Enter and returns focus to the F6 origin when empty', async () => {
      await setup({ before: '<button>start</button>' })
      const id = await add({ title: 'A' })
      await userEvent.click(page.getByRole('button', { name: 'start' }))
      await userEvent.keyboard('{F6}')
      await userEvent.tab()
      await userEvent.tab()
      expect(document.activeElement).toBe(page.getByTestId(`close-${id}`).element())
      await userEvent.keyboard('{Enter}')
      await expect.element(toastEl(id)).not.toBeInTheDocument()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'start' }).element())
    })
  })

  describe('positioner', () => {
    it('anchors a toast with Positioner and Arrow', async () => {
      const AnchoredList = defineComponent({
        components: {
          ToastPositioner: Toast.Positioner,
          ToastRoot: Toast.Root,
          ToastArrow: Toast.Arrow,
          ToastTitle: Toast.Title,
        },
        setup: () => ({ toasts: Toast.useToastManager().toasts }),
        template: `
          <ToastPositioner v-for="t in toasts" :key="t.id" :toast="t" :side-offset="8" data-testid="positioner">
            <ToastRoot :toast="t"><ToastTitle /><ToastArrow data-testid="arrow" /></ToastRoot>
          </ToastPositioner>`,
      })
      const anchor = ref<HTMLElement>()
      await render({
        components: {
          ToastProvider: Toast.Provider,
          ToastViewport: Toast.Viewport,
          Capture,
          AnchoredList,
        },
        setup: () => ({ anchor }),
        template: `
          <div style="padding: 200px"><button ref="anchor">Copy</button></div>
          <ToastProvider><Capture /><ToastViewport><AnchoredList /></ToastViewport></ToastProvider>`,
      })
      await add({ title: 'Copied', positionerProps: { anchor: anchor.value } })
      const positioner = page.getByTestId('positioner')
      await expect.element(positioner).toHaveAttribute('data-side', 'top')
      await expect.element(positioner).toHaveAttribute('data-align', 'center')
      await expect.element(positioner).toHaveAttribute('role', 'presentation')
      await expect.element(page.getByTestId('arrow')).toHaveAttribute('data-side', 'top')
      await expect
        .poll(() => {
          const p = positioner.element().getBoundingClientRect()
          const a = anchor.value!.getBoundingClientRect()
          return Math.round(a.top - p.bottom)
        })
        .toBe(8)
    })
  })

  describe('layering with a modal layer', () => {
    it('toasts stay visible and interactive while a modal is open', async () => {
      const onAction = vi.fn()
      await setup({
        before: '<button data-testid="outside">outside</button>',
        after: '<TestPopup name="modal" default-open modal><button>in modal</button></TestPopup>',
      })
      await expect.element(page.getByTestId('modal-popup')).toBeVisible()
      await expect
        .poll(() => page.getByTestId('outside').element().closest('[aria-hidden="true"]'))
        .not.toBeNull()
      const id = await add({
        title: 'While modal',
        actionProps: { children: 'Undo', onClick: onAction },
      })
      const root = toastEl(id)
      await expect.element(root).toBeVisible()
      expect(root.element().closest('[aria-hidden="true"]')).toBeNull()
      expect(root.element().closest('[inert]')).toBeNull()
      await expect.element(page.getByRole('dialog', { name: 'While modal' })).toBeVisible()

      await userEvent.click(page.getByRole('button', { name: 'Undo' }))
      expect(onAction).toHaveBeenCalledTimes(1)
      expect(document.activeElement).toBe(page.getByTestId(`action-${id}`).element())
      await expect.element(page.getByTestId('modal-popup')).toBeInTheDocument()

      await userEvent.keyboard('{Escape}')
      await expect.element(root).not.toBeInTheDocument()
      await expect.element(page.getByTestId('modal-popup')).toBeInTheDocument()

      const second = await add({ title: 'Second' })
      await userEvent.click(page.getByTestId(`close-${second}`))
      await expect.element(toastEl(second)).not.toBeInTheDocument()
      await expect.element(page.getByTestId('modal-popup')).toBeInTheDocument()

      await userEvent.click(page.getByTestId('outside'), { force: true })
      await expect.element(page.getByTestId('modal-popup')).not.toBeInTheDocument()
    })

    it('a toast added before the modal opens stays exempt', async () => {
      const open = ref(false)
      await setup({
        after:
          '<TestPopup name="modal" v-model:open="open" modal><button>in modal</button></TestPopup>',
        setup: () => ({ open }),
      })
      const id = await add({ title: 'Early' })
      await expect.element(toastEl(id)).toBeVisible()
      open.value = true
      await expect.element(page.getByTestId('modal-popup')).toBeVisible()
      await nextTick()
      expect(toastEl(id).element().closest('[aria-hidden="true"]')).toBeNull()
      await userEvent.click(page.getByTestId(`close-${id}`))
      await expect.element(toastEl(id)).not.toBeInTheDocument()
      await expect.element(page.getByTestId('modal-popup')).toBeInTheDocument()
    })
  })

  describe('Base UI parity', () => {
    const addFadeStyle = () => {
      const style = document.createElement('style')
      style.dataset.toastTest = ''
      style.textContent = `[data-testid^="toast-"] { transition: opacity 200ms; }
        [data-testid^="toast-"][data-ending-style] { opacity: 0; }`
      document.head.append(style)
    }

    it('counts updates and upserts with updateKey and exposes the root element as ref', async () => {
      await setup()
      const id = await add({ title: 'A' })
      const toast = () => manager.toasts.value.find((t) => t.id === id)!
      expect(toast().updateKey).toBe(0)
      manager.update(id, { title: 'B' })
      expect(toast().updateKey).toBe(1)
      await add({ id, title: 'C' })
      expect(toast().updateKey).toBe(2)
      await expect.element(toastEl(id)).toBeInTheDocument()
      expect(toast().ref?.current).toBe(toastEl(id).element())
      expect(toast().transitionStatus).toBeUndefined()
    })

    it('re-adding an id that is animating out revives it without calling onRemove', async () => {
      addFadeStyle()
      await setup()
      const onRemove = vi.fn()
      const id = await add({ id: 'same', title: 'First', onRemove })
      manager.close(id)
      await expect.element(toastEl(id)).toHaveAttribute('data-ending-style', '')
      await add({ id: 'same', title: 'Again' })
      await expect.element(page.getByTestId(`title-${id}`)).toHaveTextContent('Again')
      await sleep(300)
      await expect.element(toastEl(id)).toBeInTheDocument()
      await expect.element(toastEl(id)).not.toHaveAttribute('data-ending-style')
      expect(onRemove).not.toHaveBeenCalled()
    })

    it('upserting an existing id refreshes its auto-dismiss timer', async () => {
      await setup({ provider: { timeout: 300 } })
      const id = await add({ id: 'up', title: 'A' })
      await sleep(200)
      await add({ id: 'up', title: 'B' })
      await sleep(200)
      await expect.element(toastEl(id)).toBeInTheDocument()
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })

    it('makes limited toasts inert and updates when the limit changes', async () => {
      const limit = ref(1)
      await render({
        components: { ToastProvider: Toast.Provider, ToastViewport: Toast.Viewport, Capture, List },
        setup: () => ({ limit }),
        template: `<ToastProvider :limit="limit"><Capture /><ToastViewport><List /></ToastViewport></ToastProvider>`,
      })
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B' })
      await expect.poll(() => (toastEl(a).element() as HTMLElement).inert).toBe(true)
      expect((toastEl(b).element() as HTMLElement).inert).toBe(false)
      limit.value = 2
      await expect.poll(() => (toastEl(a).element() as HTMLElement).inert).toBe(false)
      await expect.element(toastEl(a)).not.toHaveAttribute('data-limited')
    })

    it('keeps the dom index in --toast-index while a toast animates out', async () => {
      addFadeStyle()
      await setup()
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B' })
      await add({ title: 'C' })
      const css = (id: string) =>
        (toastEl(id).element() as HTMLElement).style.getPropertyValue('--toast-index')
      manager.close(b)
      await expect.element(toastEl(b)).toHaveAttribute('data-ending-style', '')
      expect(css(b)).toBe('1')
      expect(css(a)).toBe('1')
    })

    it('Close is hidden from assistive tech while collapsed unless focused', async () => {
      await setup()
      const id = await add({ title: 'A' })
      const close = page.getByTestId(`close-${id}`)
      await expect.element(close).toHaveAttribute('aria-hidden', 'true')
      ;(close.element() as HTMLElement).focus()
      await expect.element(close).not.toHaveAttribute('aria-hidden')
      ;(close.element() as HTMLElement).blur()
      await expect.element(close).toHaveAttribute('aria-hidden', 'true')
      await userEvent.hover(toastEl(id))
      await expect.element(close).not.toHaveAttribute('aria-hidden')
    })

    it('Action prefers actionProps.children over its slot', async () => {
      const Custom = defineComponent({
        components: { ToastRoot: Toast.Root, ToastAction: Toast.Action },
        setup: () => ({ toasts: Toast.useToastManager().toasts }),
        template: `<ToastRoot v-for="t in toasts" :key="t.id" :toast="t"><ToastAction data-testid="act">Slot</ToastAction></ToastRoot>`,
      })
      await render({
        components: {
          ToastProvider: Toast.Provider,
          ToastViewport: Toast.Viewport,
          Capture,
          Custom,
        },
        template: `<ToastProvider><Capture /><ToastViewport><Custom /></ToastViewport></ToastProvider>`,
      })
      const id = await add({ title: 'A' })
      await expect.element(page.getByTestId('act')).toHaveTextContent('Slot')
      manager.update(id, { actionProps: { children: 'From props' } })
      await expect.element(page.getByTestId('act')).toHaveTextContent('From props')
    })

    it('title, description and action label accept VNodes and render functions', async () => {
      await setup()
      const id = await add({
        title: h('strong', { 'data-testid': 'rich-title' }, 'Rich'),
        description: () => h('em', 'described'),
        actionProps: { children: () => h('span', 'Act') },
      })
      await expect.element(page.getByTestId('rich-title')).toHaveTextContent('Rich')
      await expect.element(page.getByTestId(`description-${id}`)).toHaveTextContent('described')
      await expect.element(page.getByTestId(`action-${id}`)).toHaveTextContent('Act')
      await expect.element(toastEl(id)).toHaveAttribute('aria-labelledby')
    })

    it('Content re-measures the height when its text changes', async () => {
      const style = document.createElement('style')
      style.dataset.toastTest = ''
      style.textContent =
        '[data-testid^="toast-"] { height: 10px; overflow: hidden; } [data-testid^="toast-"] * { margin: 0; line-height: 20px; }'
      document.head.append(style)
      await setup()
      const id = await add({ title: 'A' })
      const height = () =>
        parseFloat((toastEl(id).element() as HTMLElement).style.getPropertyValue('--toast-height'))
      await expect.poll(height).toBeGreaterThan(0)
      const before = height()
      manager.update(id, { description: 'Second line' })
      await expect.poll(height).toBe(before + 20)
    })

    it('promise accepts add options for loading and returns the handled promise', async () => {
      await setup()
      let reject!: (reason: Error) => void
      const promise = new Promise<string>((_, r) => (reject = r))
      const returned = manager.promise(promise, {
        loading: { id: 'job', title: 'Working' },
        success: 'ok',
        error: { title: 'Failed', timeout: 0 },
      })
      await expect.element(page.getByTestId('title-job')).toHaveTextContent('Working')
      expect(manager.toasts.value[0].type).toBe('loading')
      reject(new Error('nope'))
      await expect(returned).rejects.toThrow('nope')
      await expect.element(toastEl('job')).toHaveAttribute('data-type', 'error')
      await expect.element(page.getByTestId('title-job')).toHaveTextContent('Failed')
    })

    it('createToastManager emits events to subscribers and hands back the handled promise', async () => {
      const global = Toast.createToastManager()
      const events: Toast.ToastManagerEvent[] = []
      const unsubscribe = global[' subscribe']((event) => events.push(event))
      const id = global.add({ title: 'x' })
      global.update(id, { title: 'y' })
      global.close(id)
      expect(events.map((e) => e.action)).toEqual(['add', 'update', 'close'])
      expect(events[0].options).toMatchObject({ id, title: 'x' })
      unsubscribe()

      await setup({ provider: { toastManager: global } })
      const value = await global.promise(Promise.resolve(7), {
        loading: 'l',
        success: (v) => `got ${v}`,
        error: 'e',
      })
      expect(value).toBe(7)
      await expect.poll(() => manager.toasts.value[0]?.description).toBe('got 7')
    })

    it('anchored toasts cannot be swiped', async () => {
      await setup()
      const anchor = document.createElement('button')
      document.body.append(anchor)
      const id = await add({ title: 'Anchored', positionerProps: { anchor } })
      const el = toastEl(id).element()
      pointer(el, 'pointerdown', 100, 100)
      await sleep(20)
      await expect.element(toastEl(id)).not.toHaveAttribute('data-swiping')
      await swipe(el, 80, 0)
      await sleep(50)
      await expect.element(toastEl(id)).toBeInTheDocument()
      anchor.remove()
    })

    it('freezes the transform while swiping and cancels when the swipe reverses', async () => {
      await setup()
      const id = await add({ title: 'Swipe' })
      const el = toastEl(id).element() as HTMLElement
      pointer(el, 'pointerdown', 100, 100)
      pointer(el, 'pointermove', 100, 100)
      pointer(el, 'pointermove', 160, 100)
      await expect.poll(() => el.style.transform).toBe('translateX(60px) translateY(0px) scale(1)')
      expect(el.style.transition).toBe('none')
      el.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: 145,
          clientY: 100,
          movementX: -15,
          pointerId: 7,
        }),
      )
      pointer(el, 'pointerup', 145, 100)
      await sleep(50)
      await expect.element(toastEl(id)).toBeInTheDocument()
      await expect.element(toastEl(id)).not.toHaveAttribute('data-swipe-direction')
      expect(el.style.transform).toBe('')
    })

    it('honours data-swipe-ignore and data-base-ui-swipe-ignore', async () => {
      const Custom = defineComponent({
        components: { ToastRoot: Toast.Root },
        setup: () => ({ toasts: Toast.useToastManager().toasts }),
        template: `<ToastRoot v-for="t in toasts" :key="t.id" :toast="t" data-testid="r">
          <div data-testid="legacy" data-swipe-ignore>a</div><div data-testid="ignored" data-base-ui-swipe-ignore>b</div></ToastRoot>`,
      })
      await render({
        components: {
          ToastProvider: Toast.Provider,
          ToastViewport: Toast.Viewport,
          Capture,
          Custom,
        },
        template: `<ToastProvider><Capture /><ToastViewport><Custom /></ToastViewport></ToastProvider>`,
      })
      await add({ title: 'A' })
      await swipe(page.getByTestId('legacy').element(), 80, 0)
      await swipe(page.getByTestId('ignored').element(), 80, 0)
      await sleep(50)
      await expect.element(page.getByTestId('r')).toBeInTheDocument()
    })

    it('a touch press on a toast pauses timers until a touch lands outside the viewport', async () => {
      await setup({ provider: { timeout: 150 } })
      const id = await add({ title: 'Touch', actionProps: { children: 'Act' } })
      // Vue drops events stamped in the same millisecond its parent listener was attached.
      await sleep(2)
      page
        .getByTestId(`action-${id}`)
        .element()
        .dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'touch' }),
        )
      await sleep(300)
      await expect.element(toastEl(id)).toBeInTheDocument()
      document.body.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'touch' }),
      )
      await expect.element(toastEl(id)).not.toBeInTheDocument()
    })

    it('keeps the stack expanded until closing toasts finish after the pointer leaves', async () => {
      addFadeStyle()
      await setup()
      const a = await add({ title: 'A' })
      await add({ title: 'B' })
      const viewport = page.getByTestId('viewport')
      await userEvent.hover(toastEl(a))
      await expect.element(viewport).toHaveAttribute('data-expanded', '')
      manager.close(a)
      await userEvent.hover(page.getByTestId('away'))
      await expect.element(viewport).toHaveAttribute('data-expanded', '')
      await expect.element(toastEl(a)).not.toBeInTheDocument()
      await expect.element(viewport).not.toHaveAttribute('data-expanded')
    })

    it('expands on keyboard focus and collapses when F6 returns focus', async () => {
      await setup({ before: '<button>start</button>' })
      await add({ title: 'A' })
      const viewport = page.getByTestId('viewport')
      await userEvent.click(page.getByRole('button', { name: 'start' }))
      await userEvent.hover(page.getByTestId('away'))
      await userEvent.keyboard('{F6}')
      await userEvent.tab()
      await expect.element(viewport).toHaveAttribute('data-expanded', '')
      await userEvent.keyboard('{F6}')
      await expect.element(viewport).not.toHaveAttribute('data-expanded')
    })

    it('focus guards move Tab into the first toast and back out to the F6 origin', async () => {
      await setup({ before: '<button>start</button><button>next</button>' })
      const a = await add({ title: 'A' })
      const b = await add({ title: 'B' })
      const start = page.getByRole('button', { name: 'start' })
      await userEvent.click(start)
      await userEvent.keyboard('{F6}')
      await userEvent.tab()
      expect(document.activeElement).toBe(toastEl(b).element())
      ;(toastEl(a).element() as HTMLElement).focus()
      await userEvent.tab()
      await userEvent.tab()
      expect(document.activeElement).toBe(start.element())

      await userEvent.keyboard('{F6}')
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      expect(document.activeElement).toBe(start.element())
    })

    it('closing a toast with the pointer returns focus to where it was before the press', async () => {
      await setup({ before: '<button>start</button>' })
      const id = await add({ title: 'A' })
      await userEvent.click(page.getByRole('button', { name: 'start' }))
      await userEvent.click(page.getByTestId(`close-${id}`))
      await expect.element(toastEl(id)).not.toBeInTheDocument()
      expect(document.activeElement).toBe(page.getByRole('button', { name: 'start' }).element())
    })

    it('Positioner and Arrow expose state, positionerProps class/style and --toast-index', async () => {
      const AnchoredList = defineComponent({
        components: {
          ToastPositioner: Toast.Positioner,
          ToastRoot: Toast.Root,
          ToastArrow: Toast.Arrow,
        },
        setup: () => ({ toasts: Toast.useToastManager().toasts }),
        template: `
          <ToastPositioner v-for="t in toasts" :key="t.id" :toast="t" data-testid="positioner" v-slot="p">
            <ToastRoot :toast="t"><span data-testid="pstate">{{ p.side }}-{{ p.align }}-{{ p.anchorHidden }}</span>
              <ToastArrow v-slot="a"><span data-testid="astate">{{ a.side }}-{{ a.uncentered }}</span></ToastArrow>
            </ToastRoot>
          </ToastPositioner>`,
      })
      const anchor = ref<HTMLElement>()
      await render({
        components: {
          ToastProvider: Toast.Provider,
          ToastViewport: Toast.Viewport,
          Capture,
          AnchoredList,
        },
        setup: () => ({ anchor }),
        template: `
          <div style="padding: 200px"><button ref="anchor">Copy</button></div>
          <ToastProvider><Capture /><ToastViewport><AnchoredList /></ToastViewport></ToastProvider>`,
      })
      await add({
        title: 'Copied',
        positionerProps: {
          anchor: anchor.value,
          side: 'bottom',
          class: 'from-props',
          style: { zIndex: 7 },
          collisionBoundary: { x: 0, y: 0, width: 2000, height: 2000 },
        },
      })
      const positioner = page.getByTestId('positioner')
      await expect.element(positioner).toHaveClass('from-props')
      await expect.element(positioner).toHaveStyle({ zIndex: '7' })
      await expect.element(positioner).toHaveAttribute('data-side', 'bottom')
      expect((positioner.element() as HTMLElement).style.getPropertyValue('--toast-index')).toBe(
        '0',
      )
      await expect.element(page.getByTestId('pstate')).toHaveTextContent('bottom-center-false')
      await expect.element(page.getByTestId('astate')).toHaveTextContent('bottom-false')
    })

    it('Positioner renders the positionerProps.as element unless the as prop is set', async () => {
      const AnchoredList = defineComponent({
        components: { ToastPositioner: Toast.Positioner, ToastRoot: Toast.Root },
        props: { tag: { type: String, default: undefined } },
        setup: () => ({ toasts: Toast.useToastManager().toasts }),
        template: `
          <ToastPositioner v-for="t in toasts" :key="t.id" :toast="t" :as="tag" data-testid="positioner">
            <ToastRoot :toast="t">x</ToastRoot>
          </ToastPositioner>`,
      })
      const tag = ref<string>()
      await render({
        components: {
          ToastProvider: Toast.Provider,
          ToastViewport: Toast.Viewport,
          Capture,
          AnchoredList,
        },
        setup: () => ({ tag }),
        template: `<ToastProvider><Capture /><ToastViewport><AnchoredList :tag="tag" /></ToastViewport></ToastProvider>`,
      })
      const positionerProps: ToastManagerPositionerProps = { anchor: document.body, as: 'section' }
      await add({ title: 'Anchored', positionerProps })
      const positioner = page.getByTestId('positioner')
      await expect.poll(() => positioner.element().tagName).toBe('SECTION')
      tag.value = 'aside'
      await expect.poll(() => positioner.element().tagName).toBe('ASIDE')
    })

    it('exports the Base UI type names', () => {
      const options: ToastPositionerOptions = {} satisfies ToastManagerPositionerProps
      const status: ToastTransitionStatus = 'ending'
      const close: UseToastManagerReturnValue['close'] =
        (() => {}) satisfies UseToastManagerReturn['close']
      expect([options, status, typeof close]).toEqual([{}, 'ending', 'function'])
    })

    it('Portal accepts a ShadowRoot or a ref as container', async () => {
      const host = document.createElement('div')
      document.body.append(host)
      const shadow = host.attachShadow({ mode: 'open' })
      const target = ref<HTMLElement | null>(null)
      await render({
        components: { ToastProvider: Toast.Provider, ToastPortal: Toast.Portal },
        setup: () => ({ shadow, target }),
        template: `
          <div ref="target" data-testid="target" />
          <ToastProvider>
            <ToastPortal :container="shadow" data-testid="shadow-portal" />
            <ToastPortal v-if="target" :container="target" data-testid="ref-portal" />
          </ToastProvider>`,
      })
      await expect.poll(() => shadow.querySelector('[data-testid="shadow-portal"]')).not.toBeNull()
      await expect
        .poll(() =>
          page.getByTestId('target').element().querySelector('[data-testid="ref-portal"]'),
        )
        .not.toBeNull()
      host.remove()
    })

    it('exports Base UI data attribute and CSS variable maps', () => {
      expect(Toast.ToastRootDataAttributes.swipeDirection).toBe('data-swipe-direction')
      expect(Toast.ToastRootCssVariables.offsetY).toBe('--toast-offset-y')
      expect(Toast.ToastViewportCssVariables.frontmostHeight).toBe('--toast-frontmost-height')
      expect(Toast.ToastContentDataAttributes.behind).toBe('data-behind')
      expect(Toast.ToastPositionerCssVariables.anchorWidth).toBe('--anchor-width')
      expect(Toast.ToastArrowDataAttributes.uncentered).toBe('data-uncentered')
      expect(Toast.ToastActionDataAttributes.type).toBe('data-type')
    })
  })
})
