const reasons = {
  matched: 'Running on the local listener; the active collection matches this engagement.',
  not_running: 'The service is not running.',
  not_listening: 'The service is running, but its expected local listener could not be proved.',
  unbound: 'The service is running, but this engagement has no verified collection binding.',
  mismatch: 'The service is running, but its settings do not match this engagement’s collection binding.',
  unverified: 'The live service and collection binding could not be confirmed.',
};

export function publicJxscoutState(value) {
  return typeof value === 'string' && Object.hasOwn(reasons, value) ? value : 'unverified';
}

export function jxscoutDiagnostic(state) {
  return state === 'matched' ? `JXScout: ${reasons.matched}` :
    `JXScout: New capture destination is not verified. ${reasons[publicJxscoutState(state)]} Saved evidence can still be reopened.`;
}
