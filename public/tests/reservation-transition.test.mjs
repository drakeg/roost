import test from "node:test";
import assert from "node:assert/strict";
import { applyReservationTransition } from "../src/lib/reservation-transition.js";

const where = { id: "trip", status: { in: ["PENDING", "CONFIRMED"] }, userId: "guest" };
function fixture(count = 1, trip = { id: "trip", status: "PENDING" }) {
  const events = [], updates = [];
  return { events, updates, tx: {
    trip: { findFirst: async () => trip, updateMany: async (args) => { updates.push(args); return { count }; } },
    reservationEvent: { create: async (args) => events.push(args.data) }
  }};
}
const args = { where, actorId: "guest", status: "CANCELLED", select: {} };
test("successful transition retains original authorization and exact source status", async () => {
  const f = fixture();
  assert.equal((await applyReservationTransition(f.tx, args)).id, "trip");
  assert.deepEqual(f.updates, [{ where: { AND: [where, { status: "PENDING" }] }, data: { status: "CANCELLED" } }]);
  assert.deepEqual(f.events, [{ tripId: "trip", actorId: "guest", fromStatus: "PENDING", toStatus: "CANCELLED" }]);
});
test("concurrent status change does not overwrite or create an event", async () => {
  const f = fixture(0);
  assert.equal(await applyReservationTransition(f.tx, args), null);
  assert.equal(f.events.length, 0);
});
test("missing or unauthorized trip does not trigger writes", async () => {
  const f = fixture(1, null);
  assert.equal(await applyReservationTransition(f.tx, args), null);
  assert.equal(f.updates.length, 0);
  assert.equal(f.events.length, 0);
});
