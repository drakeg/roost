import test from "node:test";
import assert from "node:assert/strict";
import { normalizeMailIdentity, mailEnvelope } from "../src/lib/mail-identity.js";

test("legacy sender is preserved when no override exists", () => {
  assert.deepEqual(mailEnvelope(null, "Customer", "Existing <mail@example.test>"), { from: "Existing <mail@example.test>" });
});
test("configured sender and reply-to use structured addresses", () => {
  const identity = normalizeMailIdentity({ senderName: " Lakeside ", senderAddress: "bookings@example.test", replyTo: "help@example.test" });
  assert.deepEqual(mailEnvelope(identity, "Customer", "legacy@example.test"), { from: { name: "Lakeside", address: "bookings@example.test" }, replyTo: "help@example.test" });
});
test("blank sender name uses business identity", () => {
  assert.deepEqual(mailEnvelope({ senderAddress: "booking@example.test" }, "Customer", ""), { from: { name: "Customer", address: "booking@example.test" } });
});
test("rejects header injection and address lists", () => {
  for (const input of [{senderName:"Bad\r\nBcc: x"}, {senderAddress:"a@example.test,b@example.test"}, {replyTo:"bad"}, {senderAddress:"Name <a@example.test>"}]) assert.throws(() => normalizeMailIdentity(input));
});
