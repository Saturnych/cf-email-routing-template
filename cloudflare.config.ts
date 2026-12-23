import { bindings, defineConfig, triggers } from "cf/config";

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
			ROUTE_ADDRESS: bindings.text("support@company.example"),
			FORWARD_TO: bindings.text("owner@mailbox.example"),
			ALLOWED_SENDERS: bindings.text("trusted@partner.example"),
			ASSETS: bindings.assets(),
		},
		// Uncomment this section after replacing the example address.
		// Each entry creates an Email Routing rule managed by cf.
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
