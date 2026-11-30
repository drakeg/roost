import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";
import { applyReservationTransition } from "../src/lib/reservation-transition.js";
import { hostedReservationTransitionWhere } from "../src/lib/reservation-lifecycle.js";

const connectionString = process.env.ROOST_INTEGRATION_DATABASE_URL;
if (!connectionString || new URL(connectionString).pathname !== "/roost_integration") {
  throw new Error("Integration tests require a dedicated roost_integration database.");
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

test("competing host decisions commit exactly one transition and event", { timeout: 30000 }, async () => {
  const prefix = randomUUID();
  const users = [];
  let listing;
  try {
    for (const suffix of ["host", "guest", "outsider"]) {
      users.push(await prisma.user.create({ data: { username: prefix + suffix, password: "integration-only" } }));
    }
    const [host, guest, outsider] = users;
    listing = await prisma.listing.create({ data: { title: prefix, location: "Test", locationType: "Test", placeType: "Test", price: 100, ownerId: host.id } });
    const trip = await prisma.trip.create({ data: { listingId: listing.id, userId: guest.id } });
    const args = (actorId, status) => ({ where: hostedReservationTransitionWhere({ tripId: trip.id, hostId: actorId, toStatus: status }), actorId, status });
    assert.equal(await prisma.$transaction(tx => applyReservationTransition(tx, args(outsider.id, "CONFIRMED"))), null);
    let reads = 0;
    let release;
    const barrier = new Promise(resolve => { release = resolve; });
    const compete = status => prisma.$transaction(async tx => {
      const wrapped = {
        trip: {
          findFirst: async query => {
            const row = await tx.trip.findFirst(query);
            reads++;
            if (reads === 2) release();
            await barrier;
            return row;
          },
          updateMany: query => tx.trip.updateMany(query),
        },
        reservationEvent: tx.reservationEvent,
      };
      return applyReservationTransition(wrapped, args(host.id, status));
    }, { isolationLevel: "ReadCommitted", timeout: 15000 });
    const results = await Promise.all([compete("CONFIRMED"), compete("DECLINED")]);
    assert.equal(results.filter(Boolean).length, 1);
    const stored = await prisma.trip.findUnique({ where: { id: trip.id }, include: { events: true } });
    assert.equal(stored.events.length, 1);
    assert.equal(stored.events[0].fromStatus, "PENDING");
    assert.equal(stored.events[0].toStatus, stored.status);
    assert.equal(stored.events[0].actorId, host.id);
  } finally {
    try {
      if (listing) await prisma.listing.delete({ where: { id: listing.id } });
      await prisma.user.deleteMany({ where: { id: { in: users.map(user => user.id) } } });
    } finally {
      await prisma.$disconnect();
    }
  }
});
