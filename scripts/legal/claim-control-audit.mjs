import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const CONTROL_PATH = /(?:^|\/)documents\/controles_release_privacidad\/plazo_reclamos(?:\/|$)/;

/** Returns metadata only. A match is a signal to investigate, not proof of a violation. */
export function summarizeClaimControlWrites(entries) {
  if (!Array.isArray(entries)) throw new Error('AUDIT_INPUT_INVALID');
  const result = [];
  for (const entry of entries) {
    const payload = entry?.protoPayload;
    if (payload?.serviceName !== 'firestore.googleapis.com') continue;
    const writes = payload.request?.writes;
    if (!Array.isArray(writes)) continue;
    const matches = writes.filter(write => {
      const name = write?.update?.name ?? write?.delete ?? write?.transform?.document;
      return typeof name === 'string' && CONTROL_PATH.test(name);
    });
    if (!matches.length) continue;
    const principal = payload.authenticationInfo?.principalEmail;
    result.push({
      timestamp: typeof entry.timestamp === 'string' ? entry.timestamp : null,
      method: typeof payload.methodName === 'string' ? payload.methodName : null,
      principalFingerprint: typeof principal === 'string' ? createHash('sha256').update(principal).digest('hex') : null,
      operations: matches.length,
    });
  }
  return result;
}

async function main() {
  let input = '';
  for await (const chunk of process.stdin) {
    input += chunk;
    if (input.length > 10_000_000) throw new Error('AUDIT_INPUT_TOO_LARGE');
  }
  const events = summarizeClaimControlWrites(JSON.parse(input));
  process.stdout.write(`${JSON.stringify({ events, count: events.length, interpretation: 'investigate_matches; absence_does_not_prove_no_write' })}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => { process.stderr.write('AUDIT_INPUT_INVALID\n'); process.exitCode = 1; });
}
