"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { actionFor, transitions } from "@/lib/transitions";

export async function move(id: string, form: FormData) {
  const user = await requireUser();
  const battery = await db.battery.findUnique({ where: { id } });
  const action = battery && actionFor(battery.status);
  // Reject stale pages: the button pressed must match the current status
  if (!battery || !action || form.get("action") !== action) redirect(`/batteries/${id}?error=1`);

  const data: { locationId?: string; destinationId?: string | null; soldAt?: Date } = {};
  let note = "";

  if (action === "stockIn") {
    const w = await db.location.findFirst({
      where: { id: String(form.get("warehouseId")), type: "WAREHOUSE", active: true },
    });
    if (!w) redirect(`/batteries/${id}?error=1`);
    data.locationId = w.id;
    note = `Stocked at ${w.name}`;
  } else if (action === "dispatch") {
    const dealer = await db.location.findFirst({
      where: { id: String(form.get("dealerId")), type: "DEALER", active: true },
    });
    if (!dealer) redirect(`/batteries/${id}?error=1`);
    data.destinationId = dealer.id;
    note = `Dispatched to ${dealer.name}`;
  } else if (action === "receive") {
    if (!battery.destinationId) redirect(`/batteries/${id}?error=1`);
    data.locationId = battery.destinationId;
    data.destinationId = null;
    note = "Received by dealer";
  } else {
    data.soldAt = new Date();
    note = "Sold, warranty activated";
  }

  const { from, to } = transitions[action];
  const ok = await db.$transaction(async (tx) => {
    // Updates only if nobody else moved it first
    const { count } = await tx.battery.updateMany({
      where: { id, status: from }, data: { ...data, status: to },
    });
    if (count !== 1) return false;
    await tx.lifecycleEvent.create({ data: { batteryId: id, type: to, note, actorId: user.id } });
    return true;
  });
  redirect(ok ? `/batteries/${id}` : `/batteries/${id}?error=1`);
}