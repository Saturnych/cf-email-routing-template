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

export function destinationAddresses(value: string): string[] {
	const seen = new Set<string>();
	const addresses: string[] = [];

	for (const address of splitAddressList(value)) {
		const key = address.toLowerCase();
		if (seen.has(key)) {
			continue;
		}
		seen.add(key);
		addresses.push(address);
	}

	return addresses;
}
