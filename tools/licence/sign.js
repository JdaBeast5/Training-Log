#!/usr/bin/env node
'use strict';
// v3.906 (BIZ-29): Platestep Plus licence codes. Dev tooling only, run on the
// owner's own computer; it never ships in the app.
//
//   node tools/licence/sign.js keygen <dir outside the repo>
//     Writes <dir>/platestep-licence-private.jwk (keep two offline copies,
//     never commit it) and prints the PUBLIC key to paste into
//     LICENCE_PUBLIC_KEY_JWK in index.html.
//
//   node tools/licence/sign.js sign <private key file> <id> <member|community> <YYYY-MM-DD> [--founding]
//     Prints one code. The id is any short reference of your own (for example
//     a Stripe receipt number). Never put an email or a name in it.
//
// The code is "<payload>.<signature>", both base64url; the payload is JSON
// {v:1, id, plan, exp, f}; the signature is ECDSA P-256 / SHA-256 in
// WebCrypto's 64-byte form over the payload text. verifyMemberLicence in
// index.html checks it. The private key file must sit outside the repo:
// this tool refuses a path inside it.
const fs = require('fs');
const path = require('path');
const { webcrypto } = require('crypto');
const subtle = webcrypto.subtle;

const REPO = path.resolve(__dirname, '..', '..');
const PLANS = ['member', 'community'];
const b64url = bytes => Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function insideRepo(p){
  const rel = path.relative(REPO, path.resolve(p));
  return !rel.startsWith('..') && !path.isAbsolute(rel);
}

async function keygen(dir){
  if(!dir) throw new Error('usage: keygen <dir outside the repo>');
  if(insideRepo(dir)) throw new Error('refusing to write a private key inside the repo: ' + path.resolve(dir));
  const pair = await subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']);
  const priv = await subtle.exportKey('jwk', pair.privateKey);
  const pub = await subtle.exportKey('jwk', pair.publicKey);
  fs.mkdirSync(dir, {recursive: true});
  const file = path.join(dir, 'platestep-licence-private.jwk');
  if(fs.existsSync(file)) throw new Error('refusing to overwrite ' + file);
  fs.writeFileSync(file, JSON.stringify(priv), {mode: 0o600});
  const {kty, crv, x, y} = pub;
  return {file, publicJwk: {kty, crv, x, y}};
}

async function makeCode(privateJwk, {id, plan, exp, founding}){
  if(!id || /@/.test(id) || id.length > 40) throw new Error('id: 1-40 characters, no email');
  if(!PLANS.includes(plan)) throw new Error('plan: member or community');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(exp)) throw new Error('expiry: YYYY-MM-DD');
  const key = await subtle.importKey('jwk', privateJwk, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const payload = b64url(Buffer.from(JSON.stringify({v: 1, id, plan, exp, f: !!founding})));
  const sig = await subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, new TextEncoder().encode(payload));
  return payload + '.' + b64url(new Uint8Array(sig));
}

async function main(argv){
  const [cmd, ...rest] = argv;
  if(cmd === 'keygen'){
    const {file, publicJwk} = await keygen(rest[0]);
    console.log('Private key written to ' + file + ' (keep two offline copies; never commit it).');
    console.log('Paste this public key into LICENCE_PUBLIC_KEY_JWK in index.html:');
    console.log(JSON.stringify(publicJwk));
  }else if(cmd === 'sign'){
    const [file, id, plan, exp] = rest;
    if(!file) throw new Error('usage: sign <private key file> <id> <member|community> <YYYY-MM-DD> [--founding]');
    if(insideRepo(file)) throw new Error('refusing a private key inside the repo: ' + path.resolve(file));
    console.log(await makeCode(JSON.parse(fs.readFileSync(file, 'utf8')), {id, plan, exp, founding: rest.includes('--founding')}));
  }else{
    console.log('usage: node tools/licence/sign.js keygen <dir> | sign <key file> <id> <member|community> <YYYY-MM-DD> [--founding]');
    process.exitCode = 1;
  }
}

if(require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { makeCode, keygen, insideRepo };
