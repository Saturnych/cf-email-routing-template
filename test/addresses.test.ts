import { describe, expect, it } from "vitest";
import {
	allowedSenders,
	formatAddressList,
	splitAddressList,
} from "../src/addresses";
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
});
