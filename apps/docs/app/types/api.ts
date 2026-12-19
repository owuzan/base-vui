export interface ApiProp {
  name: string
  type: string
  default?: string
  description: string
}

export interface ApiEvent {
  name: string
  type: string
  description: string
}

/** A row of a hand-written API table: a member, a function parameter or a type. */
export interface ApiRow {
  name: string
  type?: string
  default?: string
  description: string
}

/** What a `PropsTable` lists, which sets its column labels. */
export type ApiTableKind = 'prop' | 'event' | 'member' | 'parameter' | 'type'

export interface ApiPart {
  id: string
  name: string
  description: string
  props: ApiProp[]
  events: ApiEvent[]
  dataAttributes: string[]
  cssVariables: string[]
}
