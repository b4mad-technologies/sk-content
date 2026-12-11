import { createNodeOperationHost } from "@spellkave/tool-contracts/operation/node";

/**
 * The invocation the SDK tool factories require for local work in this Node
 * process: real filesystem/clock ports, no config, no world connection.
 */
export function localInvocation() {
	return {
		host: createNodeOperationHost(process.env, process.cwd()),
		config: {},
		signal: new AbortController().signal,
	};
}
