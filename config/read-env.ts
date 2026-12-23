export function readEnv(name: string, fallback: string): string {
	const value = process.env[name]?.trim();
	return value ? value : fallback;
}

export function readEnvAllowEmpty(name: string, fallback: string): string {
	const value = process.env[name];
	return value === undefined ? fallback : value.trim();
}
