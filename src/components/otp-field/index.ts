export { default as Root } from './OTPFieldRoot.vue'
export { default as Input } from './OTPFieldInput.vue'
export { Separator } from '../separator'
export type { OTPFieldRootProps } from './OTPFieldRoot.vue'
export type { OTPFieldInputProps, OTPFieldInputState } from './OTPFieldInput.vue'
export type { SeparatorProps as OTPFieldSeparatorProps } from '../separator'
export type {
  OTPFieldChangeEventDetails,
  OTPFieldChangeReason,
  OTPFieldCompleteEventDetails,
  OTPFieldCompleteReason,
  OTPFieldInvalidEventDetails,
  OTPFieldInvalidReason,
  OTPFieldRootState,
  OTPFieldValidationType,
} from './context'
export type {
  OTPFieldChangeReason as OTPFieldRootChangeEventReason,
  OTPFieldChangeEventDetails as OTPFieldRootChangeEventDetails,
  OTPFieldCompleteReason as OTPFieldRootCompleteEventReason,
  OTPFieldCompleteEventDetails as OTPFieldRootCompleteEventDetails,
  OTPFieldInvalidReason as OTPFieldRootInvalidEventReason,
  OTPFieldInvalidEventDetails as OTPFieldRootInvalidEventDetails,
  OTPFieldValidationType as OTPFieldRootValidationType,
} from './context'
export type { SeparatorState as OTPFieldSeparatorState } from '../separator'
export {
  OTPFieldInputDataAttributes,
  OTPFieldRootDataAttributes,
  OTPFieldSeparatorDataAttributes,
} from './dataAttributes'
