#!/usr/bin/env node
// Smoke-tests the production build by serving it with `vite preview` (the local
// Workers runtime) and crawling every internal page, asset, and image it links to.
import { spawn } from 'node:child_process'

const port = process.env.SMOKE_PORT ?? '4399'
const base = `http://localhost:${port}`
const allowMissingImages = process.argv.includes('--allow-missing-images')

const failures = []
const fail = (message) => failures.push(message)

const startPreview = async () => {
  const child = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', port, '--strictPort'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true,
  })
  let output = ''
  child.stdout.on('data', (chunk) => (output += chunk))
  child.stderr.on('data', (chunk) => (output += chunk))
  const deadline = Date.now() + 60_000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`vite preview exited early:\n${output}`)
    }
    try {
      await fetch(`${base}/`, { redirect: 'manual' })
      return child
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw new Error(`vite preview did not become ready:\n${output}`)
}

const stopPreview = (child) => {
  try {
    process.kill(-child.pid, 'SIGTERM')
  } catch {
    // Already stopped
  }
}

const get = (path, method = 'GET') => fetch(base + path, { method, redirect: 'manual' })

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]

const inParallel = async (items, limit, worker) => {
  const queue = [...items]
  await Promise.all(Array.from({ length: limit }, async () => {
    while (queue.length) {
      await worker(queue.shift())
    }
  }))
}

const run = async () => {
  const pages = new Map()
  const redirects = []
  const assets = new Set()
  const images = new Map()
  const queue = ['/']

  while (queue.length) {
    const path = queue.shift()
    if (pages.has(path)) continue
    const response = await get(path)
    pages.set(path, response.status)

    if (response.status >= 300 && response.status < 400) {
      const location = new URL(response.headers.get('location'), base)
      redirects.push(`${path} -> ${location.pathname}`)
      if (location.origin === base) queue.push(location.pathname + location.search)
      continue
    }
    if (response.status !== 200) {
      fail(`${path} returned ${response.status}`)
      continue
    }

    const html = await response.text()
    for (const [tag] of html.matchAll(/<a\s[^>]*>/g)) {
      const href = attr(tag, 'href')
      if (href?.startsWith('/') && !href.startsWith('//')) queue.push(href.split('#')[0])
    }
    for (const [tag] of html.matchAll(/<(?:script|link)\s[^>]*>/g)) {
      const ref = attr(tag, 'src') ?? attr(tag, 'href')
      if (ref?.startsWith('/') && !ref.startsWith('//')) assets.add(ref)
    }
    for (const [tag] of html.matchAll(/<img\s[^>]*>/g)) {
      const refs = [attr(tag, 'src'), ...(attr(tag, 'srcset') ?? '').split(',').map((s) => s.trim().split(/\s+/)[0])]
      for (const ref of refs) {
        if (ref?.startsWith('/')) images.set(ref, path)
      }
    }
  }

  for (const asset of assets) {
    const response = await get(asset)
    if (response.status !== 200) fail(`asset ${asset} returned ${response.status}`)
  }

  let missingImages = 0
  await inParallel([...images.keys()], 16, async (image) => {
    const response = await get(image, 'HEAD')
    const type = response.headers.get('content-type') ?? ''
    if (response.status !== 200 || !type.startsWith('image/')) {
      missingImages++
      if (!allowMissingImages) fail(`image ${image} (on ${images.get(image)}) returned ${response.status} ${type}`)
    }
  })

  const expectStatus = async (path, status, location) => {
    const response = await get(path)
    if (response.status !== status) {
      fail(`${path} expected ${status}, got ${response.status}`)
    } else if (location && new URL(response.headers.get('location'), base).pathname !== location) {
      fail(`${path} expected redirect to ${location}, got ${response.headers.get('location')}`)
    }
  }

  await expectStatus('/not-a-page/', 404)
  await expectStatus('/works/no-such-category/', 404)
  await expectStatus('/works/interior-shop/no-such-project/', 404)
  await expectStatus('/about', 301, '/about/')
  await expectStatus('/works/constructor/', 404)
  await expectStatus('/works/interior-shop/constructor/', 404)
  await expectStatus('/works/interior-shop/__proto__/', 404)
  await expectStatus('/works/interior-shop/', 302, '/works/interior-shop/iguaneye/')
  await expectStatus('/works/interior-medical/', 302, '/works/interior-medical/waseda/')

  for (const [path, lang] of [['/about/', 'ja'], ['/about/?lang=en', 'en'], ['/contact/?lang=en', 'en']]) {
    const html = await (await get(path)).text()
    const visible = [...html.matchAll(/<div data-lang-panel="(ja|en)"[^>]*>/g)]
      .filter(([tag]) => !/\shidden(?:[\s=>])/.test(tag))
      .map(([, panel]) => panel)
    if (visible.join() !== lang) fail(`${path} should show only the ${lang} panel, shows: ${visible.join() || 'none'}`)
  }

  const statusCounts = {}
  for (const status of pages.values()) statusCounts[status] = (statusCounts[status] ?? 0) + 1

  console.log(JSON.stringify({
    pages: statusCounts,
    redirects: redirects.length,
    assets: assets.size,
    images: images.size,
    missingImages,
  }))
}

const child = await startPreview()
try {
  await run()
} finally {
  stopPreview(child)
}

if (failures.length) {
  console.error(`\n${failures.length} smoke check failure(s):`)
  for (const failure of failures.slice(0, 50)) console.error(`- ${failure}`)
  process.exit(1)
}
console.log('Smoke checks passed')
