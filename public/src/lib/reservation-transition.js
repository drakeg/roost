// Compare-and-set prevents a stale read from overwriting a concurrent decision.
export async function applyReservationTransition(tx, { where, actorId, status, select }) {
  const trip = await tx.trip.findFirst({ where, select: { ...select, id: true, status: true } });
  if (!trip) return null;
  const result = await tx.trip.updateMany({
    where: { AND: [where, { status: trip.status }] },
    data: { status },
  });
  if (result.count !== 1) return null;
  await tx.reservationEvent.create({
    data: { tripId: trip.id, actorId, fromStatus: trip.status, toStatus: status },
  });
  return trip;
}
