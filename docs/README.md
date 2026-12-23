# Documentation

This folder describes how the Email Routing Worker is configured, how inbound
mail is handled, and how to develop and check the project.

Start with the root [README](../README.md) for setup. Coding agents should
also read [AGENTS.md](../AGENTS.md), [CLAUDE.md](../CLAUDE.md),
[.cursor/rules](../.cursor/rules/project.mdc), and
[.github/copilot-instructions.md](../.github/copilot-instructions.md).

- [Configuration](./configuration.md) — environment variables, `cf` config,
  and the email trigger
- [Routing](./routing.md) — sender checks, forwarding, and the setup page
- [Development](./development.md) — local commands, tests, and CI
