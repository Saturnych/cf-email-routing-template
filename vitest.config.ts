import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [
		cloudflareTest({
			remoteBindings: false,
			config: true,
			miniflare: {
				// cloudflare.config.ts declares the assets binding; the directory
				// lives in wrangler.config.ts and is not loaded by the test runner.
				assets: { directory: "./public" },
			},
		}),
	],
	test: {
		include: ["test/**/*.test.ts"],
	},
});
