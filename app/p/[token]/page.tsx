import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { label } from "@/lib/battery";

export const dynamic = "force-dynamic";

// Public page: select only fields that are safe for anyone to see.
export default async function Passport({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const b = await db.battery.findUnique({
    where: { qrToken: token },
    select: {
      serial: true, status: true,
      product: { select: { name: true, chemistry: true, voltage: true, capacityAh: true, warrantyMonths: true } },
      events: { select: { id: true, type: true, createdAt: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!b) notFound();
  return (
    <main className="narrow">
      <h1>Battery passport</h1>
      <dl>
        <dt>Serial number</dt><dd>{b.serial}</dd>
        <dt>Model</dt><dd>{b.product.name}</dd>
        <dt>Chemistry</dt><dd>{b.product.chemistry}</dd>
        <dt>Rating</dt><dd>{b.product.voltage} V, {b.product.capacityAh} Ah</dd>
        <dt>Warranty term</dt><dd>{b.product.warrantyMonths} months</dd>
        <dt>Status</dt><dd>{label(b.status)}</dd>
      </dl>
      <h2>History</h2>
      <ul>
        {b.events.map((e) => (
          <li key={e.id}>{label(e.type)}, {e.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</li>
        ))}
      </ul>
    </main>
  );
}
