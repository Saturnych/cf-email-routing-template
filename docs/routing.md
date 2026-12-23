# Routing

Email Routing delivers a matching message to the Worker's `email` handler.
The handler decides whether to reject the message or forward it.

## Flow

1. Email Routing receives mail for an address covered by the email trigger.
2. The Worker reads `FORWARD_TO` and `ALLOWED_SENDERS`.
3. The message is rejected when no destination is configured.
4. When the allowlist is set, the SMTP envelope sender must be on that list.
5. An accepted message is forwarded to every destination.

`ROUTE_ADDRESS` is shown on the setup page. The email trigger, not the
Worker, decides which inbound addresses invoke the Worker. Keep the two
lists the same.

## Address lists

`src/addresses.ts` parses the comma-separated bindings.

- `splitAddressList` trims entries and drops empty ones.
- `allowedSenders` lowercases sender addresses for comparison.
- `destinationAddresses` keeps the first spelling of each destination and
  drops later duplicates that differ only by case.
- `formatAddressList` joins the parsed addresses with `", "`.

## Handler decisions

`handleEmail` in `src/index.ts` uses `message.from`. That value is the SMTP
envelope sender.

| Condition                                                        | Result                                         |
| ---------------------------------------------------------------- | ---------------------------------------------- |
| `FORWARD_TO` has no addresses                                    | `setReject("Email routing is not configured")` |
| `ALLOWED_SENDERS` is set and the sender is missing from the list | `setReject("Sender is not allowed")`           |
| `ALLOWED_SENDERS` is empty                                       | Every sender is accepted                       |
| The sender is allowed, or the allowlist is empty                 | Forward to every destination                   |

Forwarding uses one `message.forward()` call per destination:

```ts
await Promise.all(
	destinations.map((destination) => message.forward(destination)),
);
```

A forwarding error is left to propagate so the delivery can be retried.
`setReject()` is reserved for the permanent rejections above.

`message.forward()` accepts only verified Email Routing destinations.

## Setup page

`GET /` serves `public/index.html` through the `ASSETS` binding. The Worker
runs first for `/` and fills in the current bindings with `HTMLRewriter`.

The page uses a dark theme. It shows `ROUTE_ADDRESS` and `FORWARD_TO`. The
allowlist appears as `Configured` or `No restrictions`. The sender addresses
themselves are not rendered.

The configuration warning stays visible while `ROUTE_ADDRESS` or
`FORWARD_TO` is empty, or while any of the three email settings still
contains a `.example` address. An empty allowlist does not show that
warning.

`preview.png` is the screenshot of this page used by the README.
