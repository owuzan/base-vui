export const TabsIndicatorCssVariables = {
  activeTabLeft: '--active-tab-left',
  activeTabRight: '--active-tab-right',
  activeTabTop: '--active-tab-top',
  activeTabBottom: '--active-tab-bottom',
  activeTabWidth: '--active-tab-width',
  activeTabHeight: '--active-tab-height',
} as const

export const TabsIndicatorDataAttributes = {
  activationDirection: 'data-activation-direction',
  orientation: 'data-orientation',
} as const

export const TabsListDataAttributes = {
  activationDirection: 'data-activation-direction',
  orientation: 'data-orientation',
} as const

export const TabsPanelDataAttributes = {
  index: 'data-index',
  activationDirection: 'data-activation-direction',
  orientation: 'data-orientation',
  hidden: 'data-hidden',
  startingStyle: 'data-starting-style',
  endingStyle: 'data-ending-style',
} as const

export const TabsRootDataAttributes = {
  activationDirection: 'data-activation-direction',
  orientation: 'data-orientation',
} as const

export const TabsTabDataAttributes = {
  activationDirection: 'data-activation-direction',
  orientation: 'data-orientation',
  disabled: 'data-disabled',
  active: 'data-active',
} as const
