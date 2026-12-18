import { checkableDataAttributes, transitionDataAttributes } from '../checkbox/dataAttributes'

export const RadioRootDataAttributes = checkableDataAttributes
export const RadioIndicatorDataAttributes = {
  ...checkableDataAttributes,
  ...transitionDataAttributes,
} as const
