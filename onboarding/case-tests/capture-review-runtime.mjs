// Test-file-local module hook: the archive reviewer can never import a real SDK
// in these tests, even on a host where Pi and provider credentials are installed.
const reviewer = new URL('../capture-review-model.mjs', import.meta.url).href;
export function resolve(specifier, context, nextResolve) {
  if (context.parentURL === reviewer && specifier === '/home/me/.local/lib/node_modules/@earendil-works/pi-coding-agent/dist/index.js') {
    return { url: import.meta.url, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}

export const VERSION = '1.7.0';
export const ModelRuntime = { create() { throw new Error('Unexpected Pi setup in archive test'); } };
