import { type Ref } from 'vue'
import { createContext } from '../../internal/context'

export type ImageLoadingStatus = 'idle' | 'loading' | 'loaded' | 'error'

export interface AvatarRootContext {
  imageLoadingStatus: Ref<ImageLoadingStatus>
}

const RootContext = createContext<AvatarRootContext>('Avatar')
export const provideAvatarRootContext = RootContext.provide

export const useAvatarRootContext = RootContext.use
