export interface ParityNote {
  /** `n/a`: the Base UI feature has no meaning in Vue. `deviation`: a deliberate difference. */
  kind: 'n/a' | 'deviation'
  item: string
  reason: string
}

/** Rows of one `packages/vue-base/docs/parity/<slug>.md` file, counted by status. */
export interface ParityReport {
  slug: string
  rows: number
  done: number
  implemented: number
  notApplicable: number
  notes: ParityNote[]
}

export interface ParityData {
  version: string
  peerDependencies: Record<string, string>
  dependencies: Record<string, string>
  reports: ParityReport[]
}
