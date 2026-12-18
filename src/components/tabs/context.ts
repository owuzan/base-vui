import { type ComputedRef, type Ref, type ShallowRef } from 'vue'
import { createCollection, type Collection } from '../../internal/composite'
import { createContext } from '../../internal/context'
import type { TransitionStatus } from '../../internal/transition'
import type { ChangeDetails } from '../../utils'

export type TabsValue = unknown
export type TabsOrientation = 'horizontal' | 'vertical'
export type TabsActivationDirection = 'left' | 'right' | 'up' | 'down' | 'none'
export type TabsChangeReason = 'none' | 'initial' | 'disabled' | 'missing'

export type TabsChangeEventDetails = ChangeDetails<TabsChangeReason> & {
  activationDirection: TabsActivationDirection
}

export interface TabsRootState {
  value: TabsValue
  orientation: TabsOrientation
  tabActivationDirection: TabsActivationDirection
}

export interface TabsTabState {
  active: boolean
  disabled: boolean
  orientation: TabsOrientation
  tabActivationDirection: TabsActivationDirection
}

export interface TabsPanelState {
  hidden: boolean
  transitionStatus: TransitionStatus
  index: number
  orientation: TabsOrientation
  tabActivationDirection: TabsActivationDirection
}

export interface TabsTabPosition {
  left: number
  right: number
  top: number
  bottom: number
}

export interface TabsTabSize {
  width: number
  height: number
}

export interface TabsIndicatorState {
  activeTabPosition: TabsTabPosition | null
  activeTabSize: TabsTabSize | null
  orientation: TabsOrientation
  tabActivationDirection: TabsActivationDirection
}

export type TabsListState = TabsRootState

export interface TabsTabMetadata {
  disabled: boolean
  id: string | undefined
  value: TabsValue | undefined
}

export interface TabsPanelMetadata {
  id?: string
  value: TabsValue
}

export interface TabData {
  value: TabsValue
  id: string
  disabled: boolean
}

export interface PanelData {
  value: TabsValue
  id: string
}

export const tabsTabCollection = createCollection<TabData>('tabs-tab')
export const tabsPanelCollection = createCollection<PanelData>('tabs-panel')

export interface TabsRootContext {
  value: ComputedRef<TabsValue>
  orientation: ComputedRef<TabsOrientation>
  activationDirection: Ref<TabsActivationDirection>
  tabs: Collection<TabData>
  panels: Collection<PanelData>
  listElement: ShallowRef<HTMLElement | null>
  select: (value: TabsValue, reason: TabsChangeReason, event?: Event) => void
}

export interface TabsListContext {
  activateOnFocus: ComputedRef<boolean>
  getTabIndex: (index: number) => 0 | -1
  highlight: (index: number, options?: { focus?: boolean }) => void
}

const RootContext = createContext<TabsRootContext>('Tabs')
const ListContext = createContext<TabsListContext>('Tabs', 'List')

export const provideTabsRootContext = RootContext.provide

export const useTabsRootContext = RootContext.use

export const provideTabsListContext = ListContext.provide

export const useTabsListContext = ListContext.use
