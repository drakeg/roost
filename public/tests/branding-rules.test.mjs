import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBrand, brandForeground, DEFAULT_BRAND } from "../src/lib/branding-rules.js";

test("default brand is valid", () => assert.deepEqual(normalizeBrand(DEFAULT_BRAND), DEFAULT_BRAND));
test("normalizes customer identity", () => assert.deepEqual(normalizeBrand({name:" Lakeside ",tagline:" Stay awhile ",primary:"#ABCDEF"}), {name:"Lakeside",tagline:"Stay awhile",primary:"#abcdef"}));
test("rejects unsafe or excessive inputs", () => {
  for (const input of [{name:""},{name:"x".repeat(81)},{name:"a\nb"},{primary:"red;display:none"},{tagline:"x".repeat(161)}]) assert.throws(() => normalizeBrand({...DEFAULT_BRAND,...input}));
});
test("chooses contrasting text for light and dark colors", () => {
  assert.equal(brandForeground("#ffffff"), "#000000");
  assert.equal(brandForeground("#000000"), "#ffffff");
});
