import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { label, passportUrl } from "@/lib/battery";
import { actionFor, transitions, warrantyEnd } from "@/lib/transitions";
import { move } from "./actions";

export default async function BatteryPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const b = await db.battery.findUnique({
    where: { id },
    include: { product: true, location: true, events: { orderBy: { createdAt: "asc" }, include: { actor: true } } },
  });
  if (!b) notFound();
  const url = passportUrl(b.qrToken);
  const qr = await QRCode.toDataURL(url, { width: 240, margin: 4 });
  const { error } = await searchParams;
  const action = actionFor(b.status);
  const places = await db.location.findMany({ where: { active: true } });
  const dealers = places.filter((p) => p.type === "DEALER");
  return (
    <>
      <h1>{b.serial}</h1>
      <p>{b.product.name}. {label(b.status)} at {b.location.name}.</p>
      {error && <p className="error">That step could not be done. Check the current status.</p>}
      {b.soldAt && <p>Warranty until {warrantyEnd(b.soldAt, b.product.warrantyMonths).toLocaleDateString("en-IN")}</p>}
      {action && (
        <form action={move.bind(null, b.id)} className="grid">
          <input type="hidden" name="action" value={action} />
          {action === "stockIn" && (
            <select name="warehouseId" aria-label="Warehouse" required>
              {places.filter((p) => p.type === "WAREHOUSE").map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          )}
          {action === "dispatch" && (
            <select name="dealerId" aria-label="Dealer" required>
              {dealers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          )}
          <button>{transitions[action].label}</button>
        </form>
      )}
      <img src={qr} alt={`QR code for battery ${b.serial}`} width={240} height={240} />
      <p><a href={url}>Open the public passport</a></p>
      <h2>History</h2>
      <ul>
        {b.events.map((e) => (
          <li key={e.id}>{e.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}: {e.note} ({e.actor.email})</li>
        ))}
      </ul>
    </>
  );
}
