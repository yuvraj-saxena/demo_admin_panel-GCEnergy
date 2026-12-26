import { test } from "node:test";
import assert from "node:assert/strict";
import { actionFor, warrantyEnd } from "./transitions";

test("cannot sell before the dealer receives", () => {
  assert.equal(actionFor("IN_TRANSIT"), "receive");
});
test("sold batteries have no further action", () => {
  assert.equal(actionFor("SOLD"), undefined);
});
test("warranty handles month ends", () => {
  const end = warrantyEnd(new Date("2027-01-31T00:00:00Z"), 1);
  assert.equal(end.toISOString().slice(0, 10), "2027-02-28");
});