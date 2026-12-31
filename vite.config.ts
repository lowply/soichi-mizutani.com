import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import ssrPlugin from 'vite-ssr-components/plugin'
import { referencedImages } from './plugins/images.ts'
import { catalogueProblems, referencedImages as catalogueImages } from './src/data.ts'

export default defineConfig({
  plugins: [
    {
      name: 'validate-catalogue',
      buildStart() {
        const problems = catalogueProblems()
        if (problems.length) {
          this.error(`Invalid catalogue in src/data.ts:\n${problems.map((p) => `  - ${p}`).join('\n')}`)
        }
      },
    },
    referencedImages({ publicDir: 'public', images: catalogueImages }),
    cloudflare(),
    ssrPlugin(),
    tailwindcss()
  ]
})
