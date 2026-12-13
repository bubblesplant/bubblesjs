import { defineConfig } from 'vite-plus'

export default defineConfig({
  staged: {
    '*.{js,cjs,mjs,jsx,ts,cts,mts,tsx,vue,json,json5,jsonc,yaml,yml,toml,md,htm,html,css,less,scss,pcss,postcss,gql,graphql}': 'eslint --fix --no-warn-ignored',
  },
})
