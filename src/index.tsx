import { Hono } from 'hono'
import { jsxRenderer } from 'hono/jsx-renderer'
import { secureHeaders } from 'hono/secure-headers'
import { Script, Link, ViteClient } from 'vite-ssr-components/hono'
import { appendTrailingSlash } from 'hono/trailing-slash'

import { Top } from './top'
import { About } from './about'
import { Contact } from './contact'
import { Works } from './works'
import { findCategory, findWork, workPath } from './data'
import { parseLang } from './language-selector'

type Variables = {
  title?: string
}

const app = new Hono<{ Variables: Variables }>()

const renderer = jsxRenderer(({ children }, c) => {
  const title = c.get('title')
  const pageTitle = title ? `${title} | Soichi Mizutani Design Office Co., Ltd. - 水谷壮市デザイン事務所` : "Soichi Mizutani Design Office Co., Ltd. - 水谷壮市デザイン事務所"
  return (
    <html lang="ja">
      <head>
        <ViteClient />
        <title>{pageTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <Link href="/src/css/main.css" rel="stylesheet" />
        <link href="/favicon.png" rel="icon" sizes="32x32" type="image/png" />
        <Script type="module" src="/src/js/main.js" />
      </head>
      <body>{children}</body>
    </html>
  )
})

app.use(secureHeaders({
  // The dev server injects inline styles for hot reload, so the policy only
  // applies to production builds.
  contentSecurityPolicy: import.meta.env.PROD
    ? {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'"],
        fontSrc: ["'self'"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      }
    : undefined,
  xFrameOptions: 'DENY',
  referrerPolicy: 'strict-origin-when-cross-origin',
  strictTransportSecurity: 'max-age=15552000',
  permissionsPolicy: {
    camera: [],
    microphone: [],
    geolocation: [],
  },
}))
app.use(renderer)
app.use(appendTrailingSlash())

app.get('/', (c) => {
  c.set('title', "")
  return c.render(
    <Top />
  )
})

app.get('/about/', (c) => {
  c.set('title', "About")
  return c.render(
    <About lang={parseLang(c.req.query('lang'))} />
  )
})

app.get('/contact/', (c) => {
  c.set('title', "Contact")
  return c.render(
    <Contact lang={parseLang(c.req.query('lang'))} />
  )
})

// Redirects to the category's defaultWork from src/data.ts
app.get('/works/:category/', (c) => {
  const categoryName = c.req.param('category')
  const category = findCategory(categoryName)

  if (!category || !findWork(categoryName, category.defaultWork)) {
    return c.notFound()
  }

  return c.redirect(workPath(categoryName, category.defaultWork))
})

app.get('/works/:category/:work/', (c) => {
  const categoryName = c.req.param('category')
  const workName = c.req.param('work')
  const category = findCategory(categoryName)
  const work = findWork(categoryName, workName)

  if (!category || !work) {
    return c.notFound()
  }

  c.set('title', work.title_en)

  return c.render(
    <Works categoryName={categoryName} category={category} workName={workName} work={work} />
  )
})

export default app
