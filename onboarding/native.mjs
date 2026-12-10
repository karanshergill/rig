import { OnboardingError } from './core.mjs';

/** Use only the official SDK and its native credential cache. */
export async function createNativeClient({ instanceUrl, cachePath, interactive }) {
  const { Client } = await import('@caido/sdk-client');
  const quietLogger = { debug() {}, info() {}, warn() {}, error() {} };
  return new Client({
    url: instanceUrl,
    request: { timeout: 10000 },
    logger: quietLogger,
    auth: {
      cache: { file: cachePath },
      onRequest: ({ verificationUrl }) => {
        if (!interactive) throw new OnboardingError('NEEDS_AUTH', 'Caido needs a fresh login. Run `rig-engagement login` in the VPS terminal as me, approve it in your browser, then repeat this command.', 'needs_auth');
        process.stderr.write(`Approve this Caido device login in your browser:\n${verificationUrl}\nWaiting up to five minutes; no target testing will start.\n`);
      },
    },
  });
}
