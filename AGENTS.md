# Agent instructions

This repository is a Cloudflare Email Routing Worker. Incoming mail is
forwarded to every verified address in `FORWARD_TO`. When `ALLOWED_SENDERS`
is set, only those envelope senders are accepted. An empty allowlist accepts
every sender.

Human setup steps live in `README.md`. Detailed project documentation lives
in `docs/`. Follow this file when you change the project, and read the
matching page in `docs/` before editing configuration, routing, or the
development workflow.

- [docs/README.md](./docs/README.md) — documentation index
- [docs/configuration.md](./docs/configuration.md) — env vars, `cf` config,
  and the email trigger
- [docs/routing.md](./docs/routing.md) — handler decisions and the setup page
- [docs/development.md](./docs/development.md) — commands, tests, and CI

## Retrieve current Cloudflare docs

Your training data about Cloudflare may be outdated. Prefer retrieval over
memory before you change Workers, Email Routing, or `cf` behavior.

1. Start at [https://developers.cloudflare.com/llms.txt](https://developers.cloudflare.com/llms.txt).
2. Open the product index you need:
   - Email Service: [https://developers.cloudflare.com/email-service/llms.txt](https://developers.cloudflare.com/email-service/llms.txt)
   - Cloudflare CLI: [https://developers.cloudflare.com/cf/llms.txt](https://developers.cloudflare.com/cf/llms.txt)
   - Workers: [https://developers.cloudflare.com/workers/llms.txt](https://developers.cloudflare.com/workers/llms.txt)
3. Fetch a page as Markdown. Append `index.md` to the docs URL, or request the
   page with `Accept: text/markdown`.
4. You can also run `cf docs search "<task>"` and `cf cli search "<task>"`.
   Keep those queries generic. Do not include account IDs, domains, email
   addresses, tokens, or other identifying values.
5. The Cloudflare docs MCP server is
   [https://docs.mcp.cloudflare.com/mcp](https://docs.mcp.cloudflare.com/mcp).

Useful pages:

- Email handler: [https://developers.cloudflare.com/email-service/api/route-emails/email-handler/index.md](https://developers.cloudflare.com/email-service/api/route-emails/email-handler/index.md)
- Local email routing tests: [https://developers.cloudflare.com/email-service/observability/local-development/routing/index.md](https://developers.cloudflare.com/email-service/observability/local-development/routing/index.md)
- Destination addresses: [https://developers.cloudflare.com/email-service/configuration/destination-addresses/index.md](https://developers.cloudflare.com/email-service/configuration/destination-addresses/index.md)
- Programmatic `cf` config: [https://developers.cloudflare.com/cf/projects/cloudflare-config/index.md](https://developers.cloudflare.com/cf/projects/cloudflare-config/index.md)
- `cf` for coding agents: [https://developers.cloudflare.com/cf/agents/index.md](https://developers.cloudflare.com/cf/agents/index.md)

If live docs disagree with this file about Cloudflare platform behavior, follow
the live docs and then update this file. Project-specific rules below still
apply unless the user asks to change them.

## Use `cf`, not Wrangler project commands

This project is configured with `cloudflare.config.ts` and the `cf` CLI
(`cf` 1.3.0 in `package.json`). Prefer the npm scripts, which call the
project's installed `cf`:

- `npm run dev` — `cf dev`
- `npm run build` — `cf build`
- `npm run deploy` — `cf deploy`
- `npm run check` — types, `tsc`, ESLint, Prettier, and `cf deploy --dry-run`
- `npm run cf-typegen` — `cf workers types`

Do not add `wrangler.jsonc` or `wrangler.toml`. Do not run `wrangler dev`,
`wrangler deploy`, or `wrangler types` for this project.

`wrangler.config.ts` is the experimental Wrangler config that `cf` still reads
for source maps, the `public` assets directory, and type generation. Leave it
in place unless you are intentionally changing that integration.

`wrangler` remains a dependency because `@cloudflare/vitest-plugin` uses it.
That does not make Wrangler the project CLI.

`cf` is in beta. Retrieve its current docs instead of mapping every command
from Wrangler memory.

## Layout

| Path                              | Role                                                  |
| --------------------------------- | ----------------------------------------------------- |
| `src/index.ts`                    | `fetch` setup page and `email` handler                |
| `src/addresses.ts`                | Comma-separated address parsing                       |
| `cloudflare.config.ts`            | Worker config, text bindings, commented email trigger |
| `wrangler.config.ts`              | Experimental assets, source maps, and types           |
| `config/load-env.ts`              | Load `.env`, then `.env.local`                        |
| `config/read-env.ts`              | `readEnv` and `readEnvAllowEmpty`                     |
| `public/index.html`               | Dark setup page                                       |
| `preview.png`                     | Screenshot of the setup page                          |
| `test/`                           | Vitest coverage for routing and address lists         |
| `.env.example`                    | Documented address variables                          |
| `docs/`                           | Configuration, routing, and development docs          |
| `AGENTS.md`                       | Instructions for coding agents                        |
| `.cursor/rules/`                  | Cursor project rules                                  |
| `.github/copilot-instructions.md` | GitHub Copilot repository instructions                |
| `CLAUDE.md`                       | Claude Code instructions; imports `AGENTS.md`         |

Node must satisfy `^22`. `.nvmrc` pins the major version.

## Environment variables

Copy `.env.example` to `.env`. Separate multiple addresses with commas.

| Variable          | Meaning                                                                              |
| ----------------- | ------------------------------------------------------------------------------------ |
| `ROUTE_ADDRESS`   | Routing addresses shown on the setup page. Keep them in sync with the email trigger. |
| `FORWARD_TO`      | Verified destinations. Each inbound message is forwarded to every address.           |
| `ALLOWED_SENDERS` | Allowed envelope senders. Leave empty to accept every sender.                        |

`cloudflare.config.ts` calls `loadProjectEnv()`, which reads `.env` and then
`.env.local`. A variable already set in the shell overrides both files.

- Unset `ROUTE_ADDRESS` or `FORWARD_TO`, or an empty value after trim, falls
  back to the example address through `readEnv`.
- Unset `ALLOWED_SENDERS` falls back to the example sender. An explicit empty
  value stays empty through `readEnvAllowEmpty`. Do not treat a blank
  allowlist as missing.

The text bindings are the formatted lists. The setup page shows
`ROUTE_ADDRESS` and `FORWARD_TO`. It shows whether an allowlist exists and
does not print the sender addresses.

Do not commit `.env`, `.env.local`, or other files matched by `.gitignore`.
The Deploy to Cloudflare button does not upload a local `.env`.

`cf dev` injects `.env` values as runtime secrets. Those values override
bindings computed from the shell. To verify a different local address list,
edit `.env` or restart the dev server after changing the file. Restore any
temporary local `.env` edits.

## Email handler rules

Keep these behaviors unless the user asks to change them:

- Reject when `destinationAddresses(env.FORWARD_TO)` is empty, with
  `Email routing is not configured`.
- Compare `message.from` to the allowlist after trim and lowercase. The SMTP
  envelope sender is the source of truth.
- Skip the sender check when the allowlist is empty.
- Reject an unknown sender with `Sender is not allowed`.
- Forward an accepted message to every destination:

```ts
await Promise.all(
	destinations.map((destination) => message.forward(destination)),
);
```

- Deduplicate destinations case-insensitively and keep the first spelling.
- Let forwarding errors propagate. Do not turn a transient forward failure
  into `setReject()`.
- `message.forward()` accepts only verified Email Routing destinations.

The email trigger in `cloudflare.config.ts` stays commented until real
addresses are configured. When it is enabled, list the same addresses as
`ROUTE_ADDRESS`. `cf` reconciles the managed Email Routing rules on deploy.
Review destructive trigger changes before accepting them.

## Setup page

`public/index.html` uses a dark theme (`color-scheme: dark`). Keep that theme.

The page warns while `ROUTE_ADDRESS` or `FORWARD_TO` is empty, or while any
email setting still contains a `.example` address. An empty allowlist is not
a warning; the page shows `No restrictions`.

If you change the setup page, update `preview.png` with a screenshot of the
page and keep the existing tests in sync. The Vitest setup forces the
template example addresses so a local `.env` does not change the suite.

## Checks

Run both commands before you consider a change finished:

```sh
npm test
npm run check
```

`npm run check` regenerates Worker types, type-checks the Worker and the
config project, runs ESLint and Prettier, and validates a deploy without
uploading it.

Prettier uses tabs and a print width of 80. TypeScript 7 (`@typescript/native`)
runs `tsc`. The `typescript` package stays on the TypeScript 6 API for
`typescript-eslint`. Do not collapse those two packages into one version.

GitHub Actions runs `npm ci`, `npm test`, and `npm run check` on pull
requests and on pushes to `develop`. Target pull requests at `develop`.

Local email handling can be exercised by posting a raw message to
`/cdn-cgi/local/email` while `cf dev` is running. Follow the current local
routing docs for the request format.
