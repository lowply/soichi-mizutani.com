# soichi-mizutani.com

[soichi-mizutani.com](https://soichi-mizutani.com)

## Requirements

Node.js 22.19 or later.

## Development

```shell
npm ci
npm run dev
```

`script/server` is a shortcut for `npm run dev`.

## Assets

Photos are not stored in this repository. `public/img` is ignored by Git and must be linked to the image library before building:

```shell
ln -s /path/to/assets/img public/img
```

The image catalogue lives in `src/data.ts`. `npm run build` checks every image the site references (`/img/header.jpg` and `/img/works/<category>/<work>/<n>.jpg` for each work's `photos` count) and fails if any is missing or is not a readable JPEG. The same check records each image's width and height so pages reserve space before images load.

Set `ALLOW_MISSING_IMAGES=1` to turn the failure into a warning. Use it only where the image library is unavailable, such as CI; never for a build you deploy.

## Checks

```shell
npm run build      # production build, including the image check
npm run smoke      # serve the build with `vite preview` and crawl every page, asset, and image
npm run check      # build + smoke
npm run validate   # catalogue check only; does not need the image library
npm run cf-typegen # write Worker types from cloudflare.config.ts to .cloudflare/types/index.d.ts
```

`script/test` runs the full verification in one go: `npm run validate`, `npm run build`, `npm run smoke`, and `npm audit`, stopping at the first failure. With `ALLOW_MISSING_IMAGES=1` it also passes `--allow-missing-images` to the smoke check. CI (`.github/workflows/ci.yml`) runs `script/test` this way on every push and pull request, because the image library is not available there.

## Deployment

```shell
npm run deploy
```

This builds, runs the smoke check, and then deploys the already-built output with `cf deploy --prebuilt`, so the deployed Worker is exactly the one the smoke check tested. To check a deploy without uploading anything, run `npm run build && npx cf deploy --prebuilt --dry-run`.

Deploying requires the `cf` CLI to be signed in (`cf auth login`) or `CLOUDFLARE_API_TOKEN` to be set.

## Hosting

Cloudflare Workers. The Worker configuration is `cloudflare.config.ts`. The build (Cloudflare Vite plugin 2) writes its output to `.cloudflare/output`.

The custom domain `soichi-mizutani.com` is managed in the Cloudflare dashboard, not in `cloudflare.config.ts`. `cf deploy` only changes custom domains and routes that the config declares, so it leaves the dashboard domain in place.
