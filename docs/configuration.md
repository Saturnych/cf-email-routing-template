# Configuration

Address lists come from environment variables. `cloudflare.config.ts` turns
those lists into Worker text bindings and builds the Email Routing trigger
from `ROUTE_ADDRESS`. Changing the addresses does not require a config edit.

## Variables

Copy `.env.example` to `.env`. Separate multiple addresses with commas.

| Variable          | Role                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `ROUTE_ADDRESS`   | Routing addresses that invoke the Worker and that the setup page displays.               |
| `FORWARD_TO`      | Verified destinations that receive each forwarded message.                               |
| `ALLOWED_SENDERS` | Envelope senders allowed to use the route. Leave the value empty to accept every sender. |

Examples:

```sh
ROUTE_ADDRESS=support@company.example, sales@company.example
FORWARD_TO=owner@mailbox.example, archive@mailbox.example
ALLOWED_SENDERS=trusted@partner.example, alerts@partner.example
```

To accept mail from any sender:

```sh
ALLOWED_SENDERS=
```

## How values are loaded

`cloudflare.config.ts` calls `loadProjectEnv()` before it builds bindings.

1. Read `.env`.
2. Read `.env.local`. Values from this file replace values loaded from `.env`.
3. A variable already present in the shell overrides both files.

`readEnv` treats a missing or blank `ROUTE_ADDRESS` or `FORWARD_TO` as unset
and uses the example address. `readEnvAllowEmpty` keeps an explicit empty
`ALLOWED_SENDERS` value. An unset `ALLOWED_SENDERS` still uses the example
sender from the template.

The bindings store the formatted lists: trimmed addresses joined with
`", "`.

Do not commit `.env` or `.env.local`. The Deploy to Cloudflare button does
not upload a local `.env` and does not prompt for these values. Set the real
addresses in the environment used for that deploy.

## `cf` project files

| File                   | Role                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| `cloudflare.config.ts` | Worker name, compatibility date, entrypoint, bindings, assets, and the email trigger from `ROUTE_ADDRESS` |
| `wrangler.config.ts`   | Experimental settings that `cf` still reads for source maps, the `public` directory, and type generation  |

Use the `cf` CLI through the npm scripts. This project does not use
`wrangler.jsonc` or `wrangler.toml`.

`cf dev` injects `.env` as runtime secrets. Those values override bindings
computed from the shell. After changing `.env`, restart the dev server
before checking the setup page or a local email.

## Email trigger

`cloudflare.config.ts` always declares the email trigger. Its addresses are
the parsed `ROUTE_ADDRESS` list:

```ts
triggers: [
	triggers.email({
		addresses: routeAddresses,
	}),
],
```

Set `ROUTE_ADDRESS` to the addresses that should invoke this Worker. Use
`*@company.example` to route every otherwise-unmatched address on that
domain. Duplicate entries that differ only by case are kept once.

On deploy, `cf` reconciles the Email Routing rules for this Worker with that
list. Review a change that would remove rules before accepting it. Replace
the example addresses in the environment before a real deploy.

Each address in `FORWARD_TO` must already be verified as an Email Routing
destination. Confirm the current verification steps in the
[destination address docs](https://developers.cloudflare.com/email-service/configuration/destination-addresses/).
