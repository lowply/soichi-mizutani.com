# Work log

- 2027-01-01 12:49 +0900 - Node-to-Bun migration on hold: it conflicts with the cf CLI migration (#27), whose `cloudflare.config.ts` needs Node's `module.registerHooks`, which Bun 1.5.0 lacks, so the cf tooling and the Cloudflare Vite plugin refuse to run on Bun; Bun also needs the real `undici` preloaded for `dev`/`preview` (earlier feasibility finding); revisit when Bun implements `module.registerHooks` or the cf tooling supports Bun; Node stays (Homebrew, v26.15.1)
