import {
	allowedSenders,
	formatAddressList,
	splitAddressList,
} from "./addresses";

function needsConfiguration(values: string[]): boolean {
	return values.some(
		(value) => !value.trim() || /\b[a-z0-9.-]+\.example\b/i.test(value),
	);
}

function destinationAddress(value: string): string {
	const addresses = splitAddressList(value);
	return addresses.length === 1 ? addresses[0] : "";
}

async function renderSetupPage(request: Request, env: Env): Promise<Response> {
	const response = await env.ASSETS.fetch(request);
	if (!response.ok) {
		return response;
	}

	const routeAddress = formatAddressList(env.ROUTE_ADDRESS);
	const forwardTo = destinationAddress(env.FORWARD_TO);
	const sendersConfigured = allowedSenders(env.ALLOWED_SENDERS).size > 0;
	const showWarning = needsConfiguration([
		env.ROUTE_ADDRESS,
		env.FORWARD_TO,
		env.ALLOWED_SENDERS,
	]);

	return new HTMLRewriter()
		.on("#route-address", {
			element(element) {
				element.setInnerContent(routeAddress);
			},
		})
		.on("#forward-to", {
			element(element) {
				element.setInnerContent(forwardTo || env.FORWARD_TO.trim());
			},
		})
		.on("#allowed-senders-state", {
			element(element) {
				element.setInnerContent(
					sendersConfigured ? "Configured" : "Not configured",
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
	const destination = destinationAddress(env.FORWARD_TO);
	const senders = allowedSenders(env.ALLOWED_SENDERS);

	if (!destination || senders.size === 0) {
		message.setReject("Email routing is not configured");
		return;
	}

	// Email Routing exposes the SMTP envelope sender as `message.from`.
	if (!senders.has(message.from.trim().toLowerCase())) {
		message.setReject("Sender is not allowed");
		return;
	}

	await message.forward(destination);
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
