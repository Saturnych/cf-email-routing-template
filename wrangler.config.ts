import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig({
	uploadSourceMaps: true,
	assetsDirectory: "./public",
	types: {
		generate: true,
	},
});
