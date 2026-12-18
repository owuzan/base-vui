import type { Component } from 'vue'

type Loader = () => Promise<{ default: Component }>

const demos = import.meta.glob<{ default: Component }>('../../playground/demos/*Demo.vue')
const local = import.meta.glob<{ default: Component }>('./fixtures/*.vue')

function byName(modules: Record<string, Loader>, pattern: RegExp) {
  return Object.fromEntries(
    Object.entries(modules).map(([path, load]) => [path.replace(pattern, '$1'), load]),
  )
}

/** Every playground demo plus the SSR-specific fixtures, keyed by name (`Dialog`, `OpenStates`). */
export const fixtures: Record<string, Loader> = {
  ...byName(demos, /^.*\/(.+)Demo\.vue$/),
  ...byName(local, /^.*\/(.+)\.vue$/),
}

export const fixtureNames = Object.keys(fixtures).sort()
