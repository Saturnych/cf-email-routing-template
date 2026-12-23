export function splitAddressList(value: string): string[] {
	return value
		.split(",")
		.map((address) => address.trim())
		.filter(Boolean);
}

export function formatAddressList(value: string): string {
	return splitAddressList(value).join(", ");
}

export function allowedSenders(value: string): Set<string> {
	return new Set(splitAddressList(value).map((sender) => sender.toLowerCase()));
}
