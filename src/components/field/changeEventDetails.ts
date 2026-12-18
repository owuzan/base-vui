import { createChangeDetails, type ChangeDetails } from '../../utils'

export type FieldControlChangeEventReason = 'none'
export type FieldControlChangeEventDetails = ChangeDetails<FieldControlChangeEventReason, Event>

export function createChangeEventDetails(event: Event): FieldControlChangeEventDetails {
  return createChangeDetails('none', event)
}
