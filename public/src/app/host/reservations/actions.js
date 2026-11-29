"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { applyReservationTransition } from "@/lib/reservation-transition";
import { requireUser } from "@/lib/auth";
import { notifyReservationUser } from "@/lib/reservation-notifications";
import { hostedReservationTransitionWhere } from "@/lib/reservation-lifecycle";

async function updateHostedReservation(tripId, status) {
  const host = await requireUser();

  const where = hostedReservationTransitionWhere({
    tripId,
    hostId: host.id,
    toStatus: status,
  });
  if (!where) return;

  const updatedTrip = await prisma.$transaction((tx) => applyReservationTransition(tx, {
    where,
    actorId: host.id,
    status: status,
    select: { id: true, status: true, userId: true },
  }));

  if (updatedTrip) {
    const confirmed = status === "CONFIRMED";
    await notifyReservationUser({
      tripId: updatedTrip.id,
      userId: updatedTrip.userId,
      subject: confirmed
        ? "Your Roost reservation was confirmed"
        : "Your Roost reservation was declined",
      message: confirmed
        ? "Your host confirmed your reservation request."
        : "Your host declined your reservation request.",
    });
  }

  revalidatePath("/host/reservations");
  revalidatePath("/trips");
}

export async function confirmReservation(formData) {
  await updateHostedReservation(
    String(formData.get("tripId") ?? ""),
    "CONFIRMED"
  );
}

export async function declineReservation(formData) {
  await updateHostedReservation(
    String(formData.get("tripId") ?? ""),
    "DECLINED"
  );
}

export async function cancelHostedReservation(formData) {
  const host = await requireUser();
  const tripId = String(formData.get("tripId") ?? "");

  const where = hostedReservationTransitionWhere({
    tripId,
    hostId: host.id,
    toStatus: "CANCELLED",
  });
  if (!where) return;

  const cancelledTrip = await prisma.$transaction((tx) => applyReservationTransition(tx, {
    where,
    actorId: host.id,
    status: "CANCELLED",
    select: { id: true, status: true, userId: true },
  }));

  if (cancelledTrip) {
    await notifyReservationUser({
      tripId: cancelledTrip.id,
      userId: cancelledTrip.userId,
      subject: "Your Roost reservation was cancelled",
      message: "Your host cancelled this reservation.",
    });
  }

  revalidatePath("/host/reservations");
  revalidatePath("/trips");
}
