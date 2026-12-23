import {
	allowedSenders,
	destinationAddresses,
	formatAddressList,
	splitAddressList,
} from "./addresses";

function needsConfiguration(
	routeAddress: string,
	forwardTo: string,
	allowedSenderList: string,
): boolean {
	return (
		splitAddressList(routeAddress).length === 0 ||
		destinationAddresses(forwardTo).length === 0 ||
		[routeAddress, forwardTo, allowedSenderList].some((value) =>
			/\b[a-z0-9.-]+\.example\b/i.test(value),
		)
	);
}

async function renderSetupPage(request: Request, env: Env): Promise<Response> {
	const response = await env.ASSETS.fetch(request);
	if (!response.ok) {
		return response;
	}

	const routeAddress = formatAddressList(env.ROUTE_ADDRESS);
	const forwardTo = formatAddressList(env.FORWARD_TO);
	const sendersConfigured = allowedSenders(env.ALLOWED_SENDERS).size > 0;
	const showWarning = needsConfiguration(
		env.ROUTE_ADDRESS,
		env.FORWARD_TO,
		env.ALLOWED_SENDERS,
	);

	return new HTMLRewriter()
		.on("#route-address", {
			element(element) {
				element.setInnerContent(routeAddress);
			},
		})
		.on("#forward-to", {
			element(element) {
				element.setInnerContent(forwardTo);
			},
		})
		.on("#allowed-senders-state", {
			element(element) {
				element.setInnerContent(
					sendersConfigured ? "Configured" : "No restrictions",
				);
			},
		})
		.on("#configuration-warning", {
			element(element) {
				if (!showWarning) {
					element.remove();
				}
			},
		})
		.transform(response);
}

export async function handleEmail(
	message: ForwardableEmailMessage,
	env: Env,
): Promise<void> {
	const destinations = destinationAddresses(env.FORWARD_TO);
	const senders = allowedSenders(env.ALLOWED_SENDERS);

	if (destinations.length === 0) {
		message.setReject("Email routing is not configured");
		return;
	}

	// Email Routing exposes the SMTP envelope sender as `message.from`.
	// An empty ALLOWED_SENDERS list accepts every sender.
	if (senders.size > 0 && !senders.has(message.from.trim().toLowerCase())) {
		message.setReject("Sender is not allowed");
		return;
	}

	await Promise.all(
		destinations.map((destination) => message.forward(destination)),
	);
}

export default {
	// Matching static files are normally served before the Worker runs. This
	// fallback also exposes the setup page through service bindings and tests.
	async fetch(request, env) {
		if (new URL(request.url).pathname === "/") {
			return renderSetupPage(request, env);
		}
		return env.ASSETS.fetch(request);
	},
	email: handleEmail,
} satisfies ExportedHandler<Env>;
