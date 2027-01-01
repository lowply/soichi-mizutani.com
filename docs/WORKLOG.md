# Work log

## 2027-01-01

Node-to-Bun migration is on hold. It conflicts with the cf CLI migration (#27).

- After #27, the project config is `cloudflare.config.ts`. Loading it requires Node's `module.registerHooks`, which Bun does not implement yet (checked at Bun 1.5.0). As a result, the cf tooling and the Cloudflare Vite plugin refuse to run on Bun
- Earlier feasibility finding: under Bun, the Cloudflare local tooling also needs the real `undici` package preloaded for `dev` and `preview`
- Revisit when Bun implements `module.registerHooks` or the cf tooling supports Bun
- Node stays as the runtime (Homebrew, v26.15.1)
