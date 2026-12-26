"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const TYPES = ["FACTORY", "WAREHOUSE", "DEALER"] as const;

function read(form: FormData) {
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const data = {
    name: text("name"), address: text("address"),
    contactName: text("contactName"), phone: text("phone"),
    latitude: Number(text("latitude")), longitude: Number(text("longitude")),
  };
  const valid = data.name && text("latitude") && text("longitude") &&
    Math.abs(data.latitude) <= 90 && Math.abs(data.longitude) <= 180 &&
    /^[0-9+ -]{0,20}$/.test(data.phone);
  return valid ? data : null;
}

export async function createLocation(form: FormData) {
  await requireUser();
  const type = TYPES.find((t) => t === form.get("type"));
  const data = read(form);
  if (!type) redirect("/locations");
  if (!data || (await db.location.findFirst({ where: { name: data.name } })))
    redirect(`/locations?type=${type}&error=1`);
  await db.location.create({ data: { ...data, type } });
  redirect(`/locations?type=${type}`);
}

export async function updateLocation(id: string, form: FormData) {
  await requireUser();
  const data = read(form);
  if (!data || (await db.location.findFirst({ where: { name: data.name, id: { not: id } } })))
    redirect(`/locations/${id}?error=invalid`);
  await db.location.update({ where: { id }, data }); // type is never changed
  redirect(`/locations/${id}`);
}

export async function setActive(id: string, active: boolean) {
  await requireUser();
  if (!active) {
    const inUse = await db.battery.count({
      where: { OR: [
        { locationId: id, status: { notIn: ["SOLD", "IN_TRANSIT"] } },
        { destinationId: id },
      ] },
    });
    if (inUse) redirect(`/locations/${id}?error=inuse`);
  }
  await db.location.update({ where: { id }, data: { active } });
  redirect(`/locations/${id}`);
}