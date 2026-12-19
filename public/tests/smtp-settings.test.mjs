import test from "node:test";
import assert from "node:assert/strict";
import { smtpKey, encryptSmtpPassword, decryptSmtpPassword, normalizeSmtp, transportOptions } from "../src/lib/smtp-settings.js";
const key = smtpKey("ab".repeat(32));
test("authenticated encryption round trips with unique nonces", () => {
  const a = encryptSmtpPassword("example-secret", key);
  const b = encryptSmtpPassword("example-secret", key);
  assert.notEqual(a, b);
  assert.equal(decryptSmtpPassword(a, key), "example-secret");
  assert.throws(() => decryptSmtpPassword(a, smtpKey("cd".repeat(32))));
  assert.throws(() => smtpKey(""));
});
test("TLS modes require encryption and reject invalid input", () => {
  const row = normalizeSmtp({host:"smtp.example.test",port:"587",mode:"starttls",username:""});
  assert.equal(transportOptions(row, key).requireTLS, true);
  assert.equal(transportOptions({...row, mode:"tls"}, key).secure, true);
  for (const change of [{host:"http://example.test"},{port:0},{mode:"plain"}]) assert.throws(() => normalizeSmtp({...row,...change}));
});
test("incomplete credentials fail closed", () => {
  assert.throws(() => transportOptions({username:"user",mode:"tls"}, key));
});
