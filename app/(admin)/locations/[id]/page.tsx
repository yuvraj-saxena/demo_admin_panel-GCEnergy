import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { label } from "@/lib/battery";
import { setActive, updateLocation } from "../actions";
import Fields from "../Fields";

export default async function Detail({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const { error } = await searchParams;
  const l = await db.location.findUnique({ where: { id } });
  if (!l) notFound();
  const [here, incoming, sold] = await Promise.all([
    db.battery.findMany({
      where: { locationId: id, status: { notIn: ["SOLD", "IN_TRANSIT"] } },
      include: { events: { orderBy: { createdAt: "desc" }, take: 1 } },
    }),
    db.battery.findMany({ where: { destinationId: id } }),
    db.battery.count({ where: { locationId: id, status: "SOLD" } }),
  ]);

  return (
    <>
      <h1>{l.name}{!l.active && " (inactive)"}</h1>
      {error && <p className="error">{error === "inuse"
        ? "It still holds batteries or has some on the way." : "Check the name, coordinates and phone."}</p>}
      <form action={updateLocation.bind(null, id)} className="grid">
        <Fields value={l} />
        <button>Save</button>
      </form>
      <form action={setActive.bind(null, id, !l.active)}>
        <button>{l.active ? "Deactivate" : "Reactivate"}</button>
      </form>
      <h2>In stock ({here.length})</h2>
      <ul>{here.map((b) => (
        <li key={b.id}><Link href={`/batteries/${b.id}`}>{b.serial}</Link>: {label(b.status)}. {b.events[0]?.note}</li>
      ))}</ul>
      {l.type === "DEALER" && (
        <>
          <p>Total sold: {sold}</p>
          <h2>Incoming ({incoming.length})</h2>
          <ul>{incoming.map((b) => <li key={b.id}><Link href={`/batteries/${b.id}`}>{b.serial}</Link></li>)}</ul>
        </>
      )}
    </>
  );
}