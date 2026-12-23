[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cloudflare/templates/tree/main/email-routing-template)

# Email Routing Worker

Forward incoming email from approved senders to verified destination addresses with Cloudflare Email Routing.

<!-- dash-content-start -->

This starter uses an Email Worker to forward messages from a configurable sender allowlist to one or more verified destinations. Its email trigger in `cloudflare.config.ts` creates and maintains the Email Routing rules that invoke the Worker.

The Worker rejects messages from unapproved senders and fails closed when its destination is missing. An empty `ALLOWED_SENDERS` list accepts every sender.

It uses [Email Routing](https://developers.cloudflare.com/email-service/email-routing/) for inbound delivery, a [Workers email handler](https://developers.cloudflare.com/email-service/api/route-emails/email-handler/) for forwarding decisions, and [Workers Assets](https://developers.cloudflare.com/workers/static-assets/) for the setup page.

<!-- dash-content-end -->

![Email Routing Worker setup page](./preview.png)

## How it works

1. Email Routing receives a message for an address listed in `ROUTE_ADDRESS`.
2. If `ALLOWED_SENDERS` is set, the Worker compares the SMTP envelope sender with that list. An empty list accepts every sender.
3. Approved messages are forwarded to every address in `FORWARD_TO`; all other messages are rejected.

The template uses TypeScript without an application framework. Its `ASSETS` binding serves the static setup page, while the email event handler processes incoming messages.

Project documentation lives in [docs/](./docs/README.md). Coding agents should also read [AGENTS.md](./AGENTS.md) before changing this project. Cursor uses [.cursor/rules](./.cursor/rules/project.mdc), GitHub Copilot uses [.github/copilot-instructions.md](./.github/copilot-instructions.md), and Claude Code uses [CLAUDE.md](./CLAUDE.md).

## Prerequisites

- A domain on Cloudflare with Email Routing enabled.
- One or more verified Email Routing destination addresses.

## Configure the Worker

Copy `.env.example` to `.env` and set these variables before deploying:

- `ROUTE_ADDRESS`: The Email Routing addresses shown on the setup page. Separate multiple addresses with commas. Keep this list in sync with the email trigger addresses.
- `FORWARD_TO`: The verified destinations that receive forwarded messages. Separate multiple addresses with commas. Each address must already be verified in Email Routing.
- `ALLOWED_SENDERS`: A comma-separated list of sender addresses allowed to use the route. Leave it empty to accept every sender.

`cloudflare.config.ts` reads `.env`, then `.env.local`. A variable already set in the shell overrides both files. If a variable is unset, the template keeps its example address. An empty `ALLOWED_SENDERS` value stays empty.

The Deploy to Cloudflare button does not prompt for these values and does not upload a local `.env` file. Replace the example addresses in the environment used for that deploy, or the Worker is published with the example defaults.

Then uncomment the email trigger in `cloudflare.config.ts` and list the same routing addresses:

```ts
triggers: [
	triggers.email({
		addresses: ["support@company.example", "sales@company.example"],
	}),
],
```

Use `"*@company.example"` instead to route every otherwise-unmatched address on a domain to this Worker.

The setup page displays `ROUTE_ADDRESS` and `FORWARD_TO`, and indicates whether an allowlist exists without exposing its contents. It also warns while `ROUTE_ADDRESS` or `FORWARD_TO` is empty, or while any email setting still contains example data.

The email trigger is managed by `cf`. On deployment, `cf` reconciles Email Routing rules for this Worker with the configured list. Review destructive changes carefully before accepting them.

See [docs/configuration.md](./docs/configuration.md) for env loading and [docs/routing.md](./docs/routing.md) for the handler rules.

## Develop locally

```sh
npm install
cp .env.example .env
npm run dev
```

The local HTTP page shows setup guidance. To test incoming email handling, start `cf dev` and post a raw message to `/cdn-cgi/local/email` as described in the [Cloudflare documentation](https://developers.cloudflare.com/email-service/observability/local-development/routing/).

A live preview is provisioned during template review at [email-routing-template.templates.workers.dev](https://email-routing-template.templates.workers.dev).

## Test

```sh
npm test
npm run check
```

`npm run check` generates Worker types, type-checks the project, runs ESLint and Prettier, and validates a deployment without uploading it.

GitHub Actions runs `npm test` and `npm run check` on every pull request and on every merge to `develop`.

See [docs/development.md](./docs/development.md) for the command list, test layout, and local email checks.

## Deploy

```sh
npm run deploy
```

After deployment, send a message to one of the configured routing addresses. When `ALLOWED_SENDERS` is set, use an address from that list.
