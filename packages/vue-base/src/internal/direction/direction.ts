import {
  computed,
  inject,
  provide,
  toValue,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue'

export type TextDirection = 'ltr' | 'rtl'

const DirectionKey: InjectionKey<ComputedRef<TextDirection>> = Symbol('base-vui:direction')

export function provideDirection(direction: MaybeRefOrGetter<TextDirection | undefined>) {
  const value = computed(() => toValue(direction) ?? 'ltr')
  provide(DirectionKey, value)
  return value
}

/** The text direction from the nearest `DirectionProvider`, `'ltr'` by default. */
export function useDirection(): ComputedRef<TextDirection> {
  return inject(
    DirectionKey,
    computed(() => 'ltr' as const),
  )
}
