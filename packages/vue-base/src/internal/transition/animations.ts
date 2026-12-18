/** Resolves once all running CSS transitions/animations on `element` have finished. */
export async function waitForAnimations(element: Element | null | undefined): Promise<void> {
  if (!element || typeof element.getAnimations !== 'function') return
  // Start-of-frame wait so newly applied styles (e.g. data-ending-style) have started animating.
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  const animations = element.getAnimations()
  if (animations.length === 0) return
  await Promise.allSettled(animations.map((animation) => animation.finished))
  // A transition can restart while waiting (e.g. styles changed again); wait for those too.
  if (element.getAnimations().some((a) => a.playState === 'running')) {
    return waitForAnimations(element)
  }
}
