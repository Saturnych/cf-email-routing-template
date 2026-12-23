# Copilot instructions

This repository is a Cloudflare Email Routing Worker. Incoming mail is
forwarded to every verified address in `FORWARD_TO`. When `ALLOWED_SENDERS`
is set, only those envelope senders are accepted. An empty allowlist accepts
every sender.

Read `AGENTS.md` before changing the project. Human setup steps are in
`README.md`. Detailed pages are in `docs/`.

## Commands

Use Node.js 22. Prefer the npm scripts, which call the project's `cf` CLI:

- `npm install`
- `npm run dev` — local `cf dev`
- `npm test`
- `npm run check` — Worker types, `tsc`, ESLint, Prettier, and
  `cf deploy --dry-run`
- `npm run deploy`

Run `npm test` and `npm run check` before finishing a change. GitHub Actions
runs the same checks on pull requests and on pushes to `develop`.

Do not add `wrangler.jsonc` or `wrangler.toml`. Do not use Wrangler project
commands for local development or deploy. `wrangler.config.ts` stays in
place because `cf` still reads it for source maps, assets, and types.

## Cloudflare docs

Training data about Cloudflare may be outdated. Before changing Workers,
Email Routing, or `cf` behavior, start at
`https://developers.cloudflare.com/llms.txt` and fetch the relevant Markdown
page.

## Configuration

Address lists come from `.env`:

- `ROUTE_ADDRESS` — routing addresses that invoke the Worker and that the
  setup page displays. The email trigger is built from this list.
- `FORWARD_TO` — verified destinations. Forward each message to every
  address.
- `ALLOWED_SENDERS` — allowed envelope senders. Leave empty to accept every
  sender.

`cloudflare.config.ts` loads `.env`, then `.env.local`. A shell variable
overrides both files. An unset `ALLOWED_SENDERS` uses the example sender. An
explicit empty value stays empty.

Do not commit `.env` or `.env.local`.

## Routing

`src/index.ts` rejects a message when no destination is configured, or when
the allowlist is set and `message.from` is not on it. An accepted message is
forwarded with one `message.forward()` call per destination:

```ts
await Promise.all(
	destinations.map((destination) => message.forward(destination)),
);
```

Keep the dark setup page. It shows the routing and destination lists, and it
shows whether an allowlist exists without printing the sender addresses.
