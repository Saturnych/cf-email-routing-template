import { bindings, defineConfig } from "cf/config";
import {
	loadProjectEnv,
	readEnv,
	readEnvAllowEmpty,
} from "./config/load-env.ts";
import { formatAddressList } from "./src/addresses.ts";

loadProjectEnv();

const routeAddress = formatAddressList(
	readEnv("ROUTE_ADDRESS", "support@company.example"),
);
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
		// Uncomment this section after replacing the example addresses in .env.
		// Use the same comma-separated ROUTE_ADDRESS list. Each entry creates
		// an Email Routing rule managed by cf.
		// triggers: [
		// 	triggers.email({
		// 		addresses: [
		// 			"support@company.example",
		// 			// Use "*@company.example" instead to route every unmatched address.
		// 		],
		// 	}),
		// ],
	},
});
