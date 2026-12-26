import { createCache, provideStyleContext } from '@antdv-next/cssinjs'
import { shallowRef } from 'vue'

export default defineNuxtPlugin((nuxtApp) => {
  const event = nuxtApp.ssrContext?.event
  if (!event)
    return

  const cache = createCache()
  provideStyleContext(nuxtApp.vueApp, shallowRef({ cache, defaultCache: false }))
  event.context.antdvStyleCache = cache
})
