import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const VIRTUAL_ID = 'virtual:image-sizes'
const RESOLVED_ID = '\0' + VIRTUAL_ID

// Reads width and height from a JPEG's start-of-frame segment.
export const jpegSize = (buffer: Buffer): [number, number] | undefined => {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return undefined
  let offset = 2
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset++
      continue
    }
    const marker = buffer[offset + 1]
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0xff) {
      offset += marker === 0xff ? 1 : 2
      continue
    }
    const length = buffer.readUInt16BE(offset + 2)
    const isStartOfFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
    if (isStartOfFrame) {
      return [buffer.readUInt16BE(offset + 7), buffer.readUInt16BE(offset + 5)]
    }
    offset += 2 + length
  }
  return undefined
}

interface Options {
  publicDir: string
  images: () => string[]
}

/**
 * Verifies that every image the site references exists under `publicDir` and
 * exposes their pixel dimensions as `virtual:image-sizes`. A production build
 * fails when any image is missing unless ALLOW_MISSING_IMAGES=1 is set (used by
 * CI, which has no access to the image library).
 */
export const referencedImages = ({ publicDir, images }: Options): Plugin => {
  let isBuild = false
  let sizes: Record<string, [number, number]> = {}

  const scan = () => {
    const missing: string[] = []
    const invalid: string[] = []
    sizes = {}
    for (const image of images()) {
      const file = join(publicDir, image)
      if (!existsSync(file) || !statSync(file).isFile()) {
        missing.push(image)
        continue
      }
      const size = jpegSize(readFileSync(file))
      if (size) {
        sizes[image] = size
      } else {
        invalid.push(image)
      }
    }
    return { missing, invalid }
  }

  return {
    name: 'referenced-images',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    buildStart() {
      const { missing, invalid } = scan()
      const problems = [
        ...missing.map((image) => `missing: ${image}`),
        ...invalid.map((image) => `not a readable JPEG: ${image}`),
      ]
      if (!problems.length) return
      const summary =
        `${problems.length} referenced image(s) are not usable under ${publicDir}. ` +
        'Link the image library (see README) or fix the catalogue in src/data.ts.\n' +
        problems.slice(0, 20).map((p) => `  - ${p}`).join('\n') +
        (problems.length > 20 ? `\n  ... and ${problems.length - 20} more` : '')
      if (isBuild && process.env.ALLOW_MISSING_IMAGES !== '1') {
        this.error(summary)
      }
      this.warn(summary)
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined
    },
    load(id) {
      return id === RESOLVED_ID ? `export default ${JSON.stringify(sizes)}` : undefined
    },
  }
}
