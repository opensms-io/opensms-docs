// Shared helpers for the docs tests. Every documented flow is exercised against a
// running opensms API, so an example that drifts from the server fails here first.
//
//   OPENSMS_API          customer + admin API base (default http://127.0.0.1:18180)
//   OPENSMS_ADMIN_EMAIL  an operator created with cmd/opensms-admin
//   OPENSMS_ADMIN_PASSWORD
//   OPENSMS_ADMIN_TOTP_SECRET
import { createHmac } from 'node:crypto';
import { execFileSync } from 'node:child_process';
export const API = process.env.OPENSMS_API ?? 'http://127.0.0.1:18180';

let counter = 0;
const fixtureDSN = process.env.OPENSMS_FIXTURE_DSN;
const localAPI = ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(API).hostname);
export const fixtureUnavailable = (!fixtureDSN || !localAPI) &&
  'set OPENSMS_FIXTURE_DSN and use a loopback API for verified fixtures';

/** Use the loopback host's local address record for isolated fixtures. */
export function fixtureEmail(localPart) {
  return `${localPart}@${fixtureUnavailable ? 'opensms.test' : 'localhost'}`;
}

/** Call the API. Returns { status, headers, body } and never throws on HTTP errors. */
export async function call(method, path, { token, workspace, body, headers = {} } = {}) {
  const h = { ...headers };
  if (token) h.authorization = `Bearer ${token}`;
  if (workspace) h['x-workspace-id'] = workspace;
  if (body !== undefined) h['content-type'] = 'application/json';
  const res = await fetch(API + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let parsed = text;
  try { parsed = text ? JSON.parse(text) : null; } catch { /* keep text */ }
  return { status: res.status, headers: res.headers, body: parsed };
}

/** A brand-new account and sandbox workspace, so tests never share state. */
export async function freshWorkspace(label = 'docs') {
  counter += 1;
  const email = fixtureEmail(`${label}-${process.pid}-${counter}-${Math.floor(performance.now())}`);
  const password = 'Docs-Test-Passw0rd-2026!';
  const res = await call('POST', '/v1/auth/signup', {
    body: { email, password, country_iso2: 'KE', workspace_name: `Docs ${label}` },
  });
  if (res.status !== 201) throw new Error(`signup failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { email, password, token: res.body.token, workspace: res.body.workspace.id, session: res.body };
}

/** Set verification for a synthetic owner created by this test suite. */
export function setFixtureEmailVerified(ws, verified = true) {
  if (fixtureUnavailable) throw new Error(fixtureUnavailable);
  const userID = ws.session.user_id;
  const uuid = /^[a-f0-9-]{36}$/;
  if (!uuid.test(userID) || !uuid.test(ws.workspace)) throw new Error('invalid workspace fixture ID');
  const state = verified ? `insert into onboarding_states(workspace_id, step, status, updated_by)
    values('${ws.workspace}', 'email_verified', 'approved', '${userID}')
    on conflict(workspace_id, step) do update set status = 'approved'` :
    `update onboarding_states set status = 'pending' where workspace_id = '${ws.workspace}' and step = 'email_verified'`;
  execFileSync('psql', [fixtureDSN, '-X', '-v', 'ON_ERROR_STOP=1', '-qc',
    `update users set email_verified_at = ${verified ? 'now()' : 'null'} where id = '${userID}'; ${state};`]);
}

export async function verifiedWorkspace(label) {
  const ws = await freshWorkspace(label);
  setFixtureEmailVerified(ws);
  return ws;
}

/** Mint an API key in a workspace and return the plaintext secret plus metadata. */
export async function mintKey(ws, { label = 'docs key', test = true, scopes } = {}) {
  const res = await call('POST', '/v1/keys', {
    token: ws.token, workspace: ws.workspace, body: { label, test, ...(scopes ? { scopes } : {}) },
  });
  if (res.status !== 201) throw new Error(`key mint failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
}

// RFC 6238 TOTP (SHA-1, 30 s, 6 digits), matching internal/auth/totp.go.
export function totp(secret, at = Date.now()) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const ch of secret.replace(/=+$/, '')) bits += alphabet.indexOf(ch).toString(2).padStart(5, '0');
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 30000)));
  const h = createHmac('sha1', key).update(counter).digest();
  const o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}

export async function adminLogin({
  email = process.env.OPENSMS_ADMIN_EMAIL,
  password = process.env.OPENSMS_ADMIN_PASSWORD,
  secret = process.env.OPENSMS_ADMIN_TOTP_SECRET,
} = {}) {
  const first = await call('POST', '/admin/v1/login', { body: { email, password } });
  if (first.status !== 202) return first;
  if (!secret) throw new Error('Set OPENSMS_ADMIN_TOTP_SECRET to the local operator authenticator secret.');
  return call('POST', '/admin/v1/login/2fa', {
    body: { challenge_token: first.body.challenge_token, code: totp(secret) },
  });
}

/** An authenticated operator session token for /admin/v1. */
export async function adminToken() {
  const res = await adminLogin();
  if (res.status !== 200) throw new Error(`admin login failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.token;
}
