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

export interface ApiPart {
  id: string
  name: string
  description: string
  props: ApiProp[]
  events: ApiEvent[]
  dataAttributes: string[]
  cssVariables: string[]
}
