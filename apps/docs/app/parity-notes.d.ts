declare module 'virtual:parity-notes' {
  import type { ParityNote } from '~/types/parity'

  /** Parity notes by slug; a slug without a parity file is missing. */
  const notes: Record<string, ParityNote[]>
  export default notes
}
