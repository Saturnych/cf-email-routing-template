import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnvFile } from "./parse-env.ts";

const shellKeys = new Set(
	Object.entries(process.env)
		.filter((entry): entry is [string, string] => entry[1] !== undefined)
		.map(([key]) => key),
);

function loadEnvFile(fileName: string): void {
	let contents: string;
	try {
		contents = readFileSync(resolve(process.cwd(), fileName), "utf8");
	} catch (error) {
		if (error instanceof Error && "code" in error && error.code === "ENOENT") {
			return;
		}
		throw error;
	}

	for (const [key, value] of Object.entries(parseEnvFile(contents))) {
		if (!shellKeys.has(key)) {
			process.env[key] = value;
		}
	}
}

export function loadProjectEnv(): void {
	loadEnvFile(".env");
	loadEnvFile(".env.local");
}

export function readEnv(name: string, fallback: string): string {
	const value = process.env[name]?.trim();
	return value ? value : fallback;
}
