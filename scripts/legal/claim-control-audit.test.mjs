import assert from 'node:assert/strict';
import test from 'node:test';
import { summarizeClaimControlWrites } from './claim-control-audit.mjs';

test('resume cambios del control sin divulgar datos ni confundir otras rutas', () => {
  const base = 'projects/example/databases/(default)/documents/';
  const secret = 'CONTENIDO_PRIVADO';
  const entries = [{ timestamp: '2026-12-04T12:00:00Z', protoPayload: {
    serviceName: 'firestore.googleapis.com', methodName: 'google.firestore.v1.Firestore.Commit',
    authenticationInfo: { principalEmail: 'synthetic@example.invalid' },
    request: { writes: [
      { update: { name: `${base}controles_release_privacidad/plazo_reclamos`, fields: { secret } } },
      { delete: `${base}controles_release_privacidad/plazo_reclamos/transiciones/one` },
      { update: { name: `${base}controles_release_privacidad/plazo_reclamos_otro` } },
    ] },
  } }];
  const summary = summarizeClaimControlWrites(entries);
  assert.equal(summary.length, 1);
  assert.equal(summary[0].operations, 2);
  assert.match(summary[0].principalFingerprint, /^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify(summary).includes(secret));
  assert.ok(!JSON.stringify(summary).includes('synthetic@example.invalid'));
  assert.deepEqual(summarizeClaimControlWrites([{ protoPayload: { serviceName: 'other', request: { writes: entries[0].protoPayload.request.writes } } }]), []);
  assert.throws(() => summarizeClaimControlWrites({}), /AUDIT_INPUT_INVALID/);
});
