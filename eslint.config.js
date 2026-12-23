import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
	{
		ignores: [
			"node_modules",
			".cloudflare",
			".wrangler",
			"coverage",
			"test-results",
		],
	},
	js.configs.recommended,
	...tseslint.configs.recommended,
	{
		files: ["src/**/*.ts", "test/**/*.ts"],
		languageOptions: {
			globals: globals.worker,
		},
	},
	{
		files: ["*.js", "*.ts", "config/**/*.ts", "vitest.config.ts"],
		languageOptions: {
			globals: globals.node,
		},
	},
	prettier,
);
