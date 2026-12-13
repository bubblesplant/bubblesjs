import { extractStyle } from '@antdv-next/cssinjs'

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('render:html', (html, { event }) => {
    const cache: Parameters<typeof extractStyle>[0] | undefined = event.context.antdvStyleCache
    if (cache)
      html.head.unshift(extractStyle(cache))
  })
})
