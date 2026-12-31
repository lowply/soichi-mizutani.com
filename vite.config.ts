import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import ssrPlugin from 'vite-ssr-components/plugin'
import { referencedImages } from './plugins/images.ts'
import { referencedImages as catalogueImages } from './src/data.ts'

export default defineConfig({
  plugins: [
    referencedImages({ publicDir: 'public', images: catalogueImages }),
    cloudflare(),
    ssrPlugin(),
    tailwindcss()
  ]
})
