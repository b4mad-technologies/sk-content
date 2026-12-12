import { afterEach, beforeEach } from "vitest";

// These tests do minutes of synchronous work between awaits that settle at
// once, so a worker never returns to its event loop while it runs. Vitest
// reports progress over RPC with a 60 s limit; a worker that cannot answer in
// that time is dropped with `Timeout calling "onTaskUpdate"`, even though every
// test passed. Give the loop one turn around each test so the runner can hear
// from the worker (the verb runner does the same once per verb).
const yieldToEventLoop = () => new Promise<void>((resolve) => setImmediate(resolve));

beforeEach(yieldToEventLoop);
afterEach(yieldToEventLoop);
