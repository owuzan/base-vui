import {
  effectScope,
  onScopeDispose,
  shallowReactive,
  toValue,
  watch,
  type MaybeRefOrGetter,
} from 'vue'
import { isClient } from '../../utils/ssr'
import { getExemptElements } from '../layer/exempt'

export interface HideOthersOptions {
  /** `'aria-hidden'` (default) hides outside content from assistive tech; `'inert'` also blocks interaction. */
  mode?: 'aria-hidden' | 'inert'
}

interface HideRequest {
  keep: () => Element[]
  mode: 'aria-hidden' | 'inert'
}

const requests = shallowReactive<HideRequest[]>([])
const touched = new Map<Element, { attribute: string; previous: string | null }>()
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'LINK', 'META', 'NOSCRIPT'])
let scope: ReturnType<typeof effectScope> | undefined

function restoreAll() {
  for (const [el, { attribute, previous }] of touched) {
    if (previous === null) el.removeAttribute(attribute)
    else el.setAttribute(attribute, previous)
    el.removeAttribute('data-base-ui-inert')
  }
  touched.clear()
}

function apply(request: HideRequest | undefined) {
  restoreAll()
  if (!request) return
  const keep = [...request.keep(), ...getExemptElements()].filter((el) => el.isConnected)
  if (keep.length === 0) return
  const keepSet = new Set(keep)
  const ancestors = new Set<Element>()
  for (const el of keep) {
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      ancestors.add(p)
    }
  }
  const attribute = request.mode === 'inert' ? 'inert' : 'aria-hidden'
  const walk = (parent: Element) => {
    for (const child of Array.from(parent.children)) {
      if (keepSet.has(child) || SKIP_TAGS.has(child.tagName)) continue
      if (ancestors.has(child)) {
        walk(child)
        continue
      }
      touched.set(child, { attribute, previous: child.getAttribute(attribute) })
      child.setAttribute(attribute, attribute === 'inert' ? '' : 'true')
      child.setAttribute('data-base-ui-inert', '')
    }
  }
  walk(document.body)
}

function ensureScope() {
  if (scope) return
  scope = effectScope(true)
  scope.run(() => {
    watch(
      () => {
        const top = requests[requests.length - 1]
        return top ? [top, ...top.keep()] : []
      },
      () => apply(requests[requests.length - 1]),
      { flush: 'post' },
    )
  })
}

/** Hides everything outside `keep()` from assistive tech; nested requests stack. */
export function useHideOthers(
  active: MaybeRefOrGetter<boolean>,
  keep: () => Element[],
  options: HideOthersOptions = {},
) {
  if (!isClient) return
  ensureScope()
  const request: HideRequest = { keep, mode: options.mode ?? 'aria-hidden' }
  const remove = () => {
    const index = requests.indexOf(request)
    if (index !== -1) requests.splice(index, 1)
  }
  watch(
    () => !!toValue(active),
    (value) => {
      if (value && !requests.includes(request)) requests.push(request)
      else if (!value) remove()
    },
    { immediate: true },
  )
  onScopeDispose(remove)
}
