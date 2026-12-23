import { bindings, defineConfig, triggers } from "cf/config";
import {
	loadProjectEnv,
	readEnv,
	readEnvAllowEmpty,
} from "./config/load-env.ts";
import { destinationAddresses, formatAddressList } from "./src/addresses.ts";

loadProjectEnv();

const routeAddresses = destinationAddresses(
	readEnv("ROUTE_ADDRESS", "support@company.example"),
);
const routeAddress = formatAddressList(routeAddresses.join(", "));
const forwardTo = formatAddressList(
	readEnv("FORWARD_TO", "owner@mailbox.example"),
);
const allowedSenders = formatAddressList(
	readEnvAllowEmpty("ALLOWED_SENDERS", "trusted@partner.example"),
);

export default defineConfig({
	worker: {
		name: "email-routing-template",
		compatibilityDate: "2025-10-08",
		entrypoint: "src/index.ts",
		observability: {
			enabled: true,
		},
		assets: {
			runWorkerFirst: ["/"],
		},
		env: {
			ROUTE_ADDRESS: bindings.text(routeAddress),
			FORWARD_TO: bindings.text(forwardTo),
			ALLOWED_SENDERS: bindings.text(allowedSenders),
			ASSETS: bindings.assets(),
		},
		triggers: [
			triggers.email({
				addresses: routeAddresses,
			}),
		],
	},
});
