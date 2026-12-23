import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// Keep the setup-page test on the template defaults even if a local .env exists.
process.env.ROUTE_ADDRESS = "support@company.example";
process.env.FORWARD_TO = "owner@mailbox.example";
process.env.ALLOWED_SENDERS = "trusted@partner.example";

export default defineConfig({
	plugins: [
		cloudflareTest({
			remoteBindings: false,
			config: true,
			miniflare: {
				// cloudflare.config.ts declares the assets binding; the directory
				// lives in wrangler.config.ts and is not loaded by the test runner.
				assets: { directory: "./public" },
				// Vitest 5 loads node:inspector inside the Workers test runtime.
				compatibilityDate: "2026-01-29",
				compatibilityFlags: ["nodejs_compat"],
			},
		}),
	],
	test: {
		include: ["test/**/*.test.ts"],
	},
});
