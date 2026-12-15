import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";

export function smtpKey(value = process.env.ROOST_SMTP_ENCRYPTION_KEY) {
  if (!/^[a-fA-F0-9]{64}$/.test(value ?? "")) throw new Error("SMTP encryption key is missing or invalid.");
  return Buffer.from(value, "hex");
}
export function encryptSmtpPassword(password, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([cipher.update(password, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map(v => v.toString("base64")).join(".");
}
export function decryptSmtpPassword(value, key) {
  const [iv, tag, body] = value.split(".").map(v => Buffer.from(v, "base64"));
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
}
export function normalizeSmtp(input) {
  const host = String(input.host ?? "").trim().toLowerCase();
  const port = Number(input.port);
  const mode = String(input.mode ?? "");
  const username = String(input.username ?? "").trim();
  if (!host || host.length > 253 || !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(host)) throw new Error("Invalid SMTP hostname.");
  if (!Number.isInteger(port) || port < 1 || port > 65535 || !["tls", "starttls"].includes(mode)) throw new Error("Invalid SMTP port or TLS mode.");
  if (username.length > 254 || /[\x00-\x1f\x7f]/.test(username)) throw new Error("Invalid SMTP username.");
  return { host, port, mode, username };
}
export function transportOptions(row, key) {
  const password = row.passwordCipher ? decryptSmtpPassword(row.passwordCipher, key) : "";
  if (Boolean(row.username) !== Boolean(password)) throw new Error("SMTP credentials are incomplete.");
  return {
    host: row.host, port: row.port, secure: row.mode === "tls",
    requireTLS: row.mode === "starttls", tls: { rejectUnauthorized: true },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    auth: row.username ? { user: row.username, pass: password } : undefined,
  };
}
