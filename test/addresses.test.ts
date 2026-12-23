import { describe, expect, it } from "vitest";
import {
	allowedSenders,
	destinationAddresses,
	formatAddressList,
	splitAddressList,
} from "../src/addresses";
import { readEnv, readEnvAllowEmpty } from "../config/read-env";
import { parseEnvFile } from "../config/parse-env";

describe("address lists", () => {
	it("splits comma-separated addresses and drops empty entries", () => {
		expect(
			splitAddressList(" support@company.example, , sales@company.example "),
		).toEqual(["support@company.example", "sales@company.example"]);
	});

	it("formats a list with a comma and a space", () => {
		expect(
			formatAddressList("support@company.example,sales@company.example"),
		).toBe("support@company.example, sales@company.example");
	});

	it("normalizes sender addresses for comparison", () => {
		expect([
			...allowedSenders(" First@Example.COM, second@example.com "),
		]).toEqual(["first@example.com", "second@example.com"]);
	});

	it("keeps each destination once", () => {
		expect(
			destinationAddresses(
				" Owner@mailbox.example, archive@mailbox.example, owner@mailbox.example ",
			),
		).toEqual(["Owner@mailbox.example", "archive@mailbox.example"]);
	});

	it("keeps catch-all routing addresses from the same list parser", () => {
		expect(
			destinationAddresses(
				" support@company.example, *@company.example, SUPPORT@company.example ",
			),
		).toEqual(["support@company.example", "*@company.example"]);
	});
});

describe("env files", () => {
	it("reads quoted values and ignores comments", () => {
		expect(
			parseEnvFile(`
# routing
ROUTE_ADDRESS="support@company.example, sales@company.example"
FORWARD_TO=owner@mailbox.example
ALLOWED_SENDERS='trusted@partner.example, alerts@partner.example'
`),
		).toEqual({
			ROUTE_ADDRESS: "support@company.example, sales@company.example",
			FORWARD_TO: "owner@mailbox.example",
			ALLOWED_SENDERS: "trusted@partner.example, alerts@partner.example",
		});
	});

	it("keeps an explicit empty sender list instead of the example fallback", () => {
		const previous = process.env.ALLOWED_SENDERS;
		process.env.ALLOWED_SENDERS = "  ";

		try {
			expect(readEnv("ALLOWED_SENDERS", "trusted@partner.example")).toBe(
				"trusted@partner.example",
			);
			expect(
				readEnvAllowEmpty("ALLOWED_SENDERS", "trusted@partner.example"),
			).toBe("");
		} finally {
			if (previous === undefined) {
				delete process.env.ALLOWED_SENDERS;
			} else {
				process.env.ALLOWED_SENDERS = previous;
			}
		}
	});

	it("uses the example sender list when the variable is unset", () => {
		const previous = process.env.ALLOWED_SENDERS;
		delete process.env.ALLOWED_SENDERS;

		try {
			expect(
				readEnvAllowEmpty("ALLOWED_SENDERS", "trusted@partner.example"),
			).toBe("trusted@partner.example");
		} finally {
			if (previous === undefined) {
				delete process.env.ALLOWED_SENDERS;
			} else {
				process.env.ALLOWED_SENDERS = previous;
			}
		}
	});
});
