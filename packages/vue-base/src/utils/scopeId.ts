import { getCurrentInstance } from 'vue'

/**
 * Vue only applies a parent's scoped-style attribute to a single root element. Components that
 * render their part next to hidden inputs spread this on the part so `<style scoped>` still matches.
 */
export function useParentScopeId(): Record<string, string> {
  const scopeId = getCurrentInstance()?.vnode.scopeId
  return scopeId ? { [scopeId]: '' } : {}
}
