import test from "node:test";
import assert from "node:assert/strict";
import { passwordResetContent, verificationContent, reservationContent } from "../src/lib/branded-mail-content.js";

const brand = "Lakeside Vacation Rentals";
const url = "https://example.test/action?token=example";
test("password reset carries customer identity and preserves the action URL", () => {
  const result = passwordResetContent(brand, url);
  assert.equal(result.subject, "Reset your Lakeside Vacation Rentals password");
  assert.ok(result.text.includes(brand));
  assert.ok(result.text.includes(url));
  assert.ok(result.text.includes("30 minutes"));
  assert.ok(!result.text.includes("Roost"));
});
test("verification carries customer identity and expiration", () => {
  const result = verificationContent(brand, url);
  assert.equal(result.subject, "Verify your Lakeside Vacation Rentals email");
  assert.ok(result.text.includes(url));
  assert.ok(result.text.includes("24 hours"));
  assert.ok(!result.text.includes("Roost"));
});
test("reservation notifications preserve event copy under the customer brand", () => {
  const result = reservationContent(brand, "Your reservation was confirmed", "Your host confirmed your request.", url);
  assert.equal(result.subject, brand + ": Your reservation was confirmed");
  assert.ok(result.text.includes("Your host confirmed your request."));
  assert.ok(result.text.includes(url));
  assert.ok(result.text.includes(brand));
  assert.ok(!result.text.includes("Roost"));
});
