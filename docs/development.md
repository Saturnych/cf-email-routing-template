# Development

Use Node.js 22. `.nvmrc` pins that major version, and `package.json`
declares `engines.node` as `^22`.

## Commands

```sh
npm install
cp .env.example .env
npm run dev
```

| Script               | What it runs                                                     |
| -------------------- | ---------------------------------------------------------------- |
| `npm run dev`        | `cf dev`                                                         |
| `npm run build`      | `cf build`                                                       |
| `npm run deploy`     | `cf deploy`                                                      |
| `npm run cf-typegen` | `cf workers types`                                               |
| `npm test`           | `vitest run`                                                     |
| `npm run check`      | Worker types, `tsc`, ESLint, Prettier, and `cf deploy --dry-run` |
| `npm run format`     | `prettier --write .`                                             |
| `npm run lint`       | `eslint .`                                                       |

`npm run check` type-checks `tsconfig.json` and `tsconfig.config.json`.
Prettier uses tabs and a print width of 80. Cursor `.mdc` rules are formatted
as Markdown.

`tsc` comes from TypeScript 7 through `@typescript/native`. The `typescript`
package stays on the TypeScript 6 API because `typescript-eslint` uses it.

## Tests

`test/index.test.ts` covers the setup page and `handleEmail`.
`test/addresses.test.ts` covers address parsing and env loading.

`vitest.config.ts` sets the template example addresses before the suite
runs, so a local `.env` does not change the expected setup-page output.
The Cloudflare Vitest plugin loads `cloudflare.config.ts`. The assets
directory is supplied in the Vitest Miniflare config because that runner
does not load `wrangler.config.ts`.

## Local email

Start `cf dev`, then post a raw RFC 5322 message to
`/cdn-cgi/local/email`. The query string supplies the envelope `from` and
`to` addresses. The message must include a `Message-ID` header.

Cloudflare's local routing guide still shows `wrangler dev` in its examples.
This project starts the same local server with `cf dev`. Confirm the current
request format in the
[local routing docs](https://developers.cloudflare.com/email-service/observability/local-development/routing/)
before relying on a copied command.

`cf dev` reads `.env` for the Worker bindings. Restart it after editing
that file.

## CI

`.github/workflows/test.yml` runs on every pull request and on every push to
`develop`:

```sh
npm ci
npm test
npm run check
```

Target pull requests at `develop`.

## Setup page screenshot

If the setup page changes, replace `preview.png` with a screenshot of the
updated page and keep the dark theme.
