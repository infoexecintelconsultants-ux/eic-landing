/** The browser's own fetch, kept before the bot check wraps it (instrumentation-client.ts). */
export const plainFetch: typeof fetch = globalThis.fetch.bind(globalThis);
