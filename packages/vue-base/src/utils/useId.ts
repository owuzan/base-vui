import {
  computed,
  getCurrentInstance,
  onScopeDispose,
  toValue,
  useId as vueUseId,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

let counter = 0

/** Stable, SSR-safe id: `idProp` when given, otherwise `${prefix}-${vueId}`. */
export function useId(
  idProp?: MaybeRefOrGetter<string | undefined | null>,
  prefix = 'base-ui',
): ComputedRef<string> {
  const generated = getCurrentInstance() ? vueUseId() : `id-${++counter}`
  return computed(() => toValue(idProp) || `${prefix}-${generated}`)
}

/** Writes a part's id (e.g. a Title's) into a ref of its Root while the part is mounted. */
export function useLabelId(target: Ref<string | undefined>, id: ComputedRef<string>) {
  watch(id, (value) => (target.value = value), { immediate: true })
  onScopeDispose(() => {
    if (target.value === id.value) target.value = undefined
  })
}
