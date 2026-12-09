// 직원 대시보드 잠금 빌드 도구 (비밀번호·앱 목록 원문은 저장소에 두지 않습니다)
//   잠그기:  STAFF_PW='비밀번호' node staff/build.mjs lock  apps.json
//   풀어보기: STAFF_PW='비밀번호' node staff/build.mjs unlock > apps.json
// lock 은 staff/index.html 의 SALT·PAYLOAD 와 staff/gate.js 의 V 값을 새로 씁니다.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as c } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));
const HTML = join(dir, 'index.html'), GATE = join(dir, 'gate.js');
const ITER = 250000;
const pw = process.env.STAFF_PW;
const [mode, file] = process.argv.slice(2);
if (!pw || !mode) { console.error('STAFF_PW 와 lock|unlock 이 필요합니다'); process.exit(1); }

const b64 = u => Buffer.from(u).toString('base64');
async function derive(salt) {
  const base = await c.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await c.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, 256));
}
let html = readFileSync(HTML, 'utf8');

if (mode === 'lock') {
  const plain = JSON.stringify(JSON.parse(readFileSync(file, 'utf8')));
  const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
  const raw = await derive(salt);
  const key = await c.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain)));
  const ver = Buffer.from(await c.subtle.digest('SHA-256', raw)).toString('hex');
  html = html.replace(/const SALT = "[^"]*";/, `const SALT = "${b64(salt)}";`)
             .replace(/const PAYLOAD = "[^"]*";/, `const PAYLOAD = "${b64(Buffer.concat([iv, ct]))}";`);
  writeFileSync(HTML, html);
  writeFileSync(GATE, readFileSync(GATE, 'utf8').replace(/V = '[^']*'/, `V = '${ver}'`));
  console.error('잠금 완료');
} else {
  const salt = Buffer.from(html.match(/const SALT = "([^"]*)";/)[1], 'base64');
  const buf = Buffer.from(html.match(/const PAYLOAD = "([^"]*)";/)[1], 'base64');
  const key = await c.subtle.importKey('raw', await derive(salt), 'AES-GCM', false, ['decrypt']);
  const pt = await c.subtle.decrypt({ name: 'AES-GCM', iv: buf.subarray(0, 12) }, key, buf.subarray(12));
  console.log(JSON.stringify(JSON.parse(new TextDecoder().decode(pt)), null, 1));
}
