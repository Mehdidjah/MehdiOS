import { type ComponentType, lazy } from 'react'

/** Splits apps into chunks of their own, which `preload` fetches ahead of use. */
export const createLazyApps = () => {
  const loaders: (() => Promise<unknown>)[] = []

  return {
    lazyApp: (load: () => Promise<ComponentType>) => {
      const loadModule = async () => ({ default: await load() })
      const LazyApp = lazy(loadModule)

      loaders.push(loadModule)
      return <LazyApp />
    },
    preload: () => {
      for (const load of loaders) void load()
    },
  }
}
