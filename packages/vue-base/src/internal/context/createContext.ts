import { getCurrentInstance, inject, provide, type Component, type InjectionKey } from 'vue'

const NAMESPACE = '__vueBaseNamespace'

/** Re-exports a part under another namespace (Dialog parts as AlertDialog parts) for errors. */
export function withNamespace<T extends Component>(component: T, namespace: string): T {
  return { ...component, [NAMESPACE]: namespace } as T
}

function currentNamespace(fallback: string): string {
  const type = getCurrentInstance()?.type as Record<string, unknown> | undefined
  const namespace = type?.[NAMESPACE]
  return typeof namespace === 'string' ? namespace : fallback
}

export function missingContextError(
  component: string,
  part: string,
  parent = 'Root',
  alternative?: string,
): Error {
  const name = currentNamespace(component)
  const or = alternative ? ` or ${alternative}` : ''
  return new Error(`[base-vui] <${name}.${part}> must be used within <${name}.${parent}>${or}.`)
}

export interface CreatedContext<T> {
  key: InjectionKey<T>
  provide: (value: T) => T
  /** Injects the context or throws an error naming `part` and the providing part. */
  use: (part: string) => T
  useOptional: () => T | null
}

export function createContext<T>(component: string, provider = 'Root'): CreatedContext<T> {
  const key: InjectionKey<T> = Symbol(`base-vui:${component}.${provider}`)
  return {
    key,
    provide: (value) => {
      provide(key, value)
      return value
    },
    use: (part) => {
      const context = inject(key, null)
      if (!context) throw missingContextError(component, part, provider)
      return context
    },
    useOptional: () => inject(key, null),
  }
}
