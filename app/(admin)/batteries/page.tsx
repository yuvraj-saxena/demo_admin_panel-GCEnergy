import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { label, newQrToken } from "@/lib/battery";

async function addBattery(form: FormData) {
  "use server";
  const user = await requireUser();
  const serial = String(form.get("serial") ?? "").trim().toUpperCase();
  const productId = String(form.get("productId") ?? "");
  const factory = await db.location.findFirst({
    where: { id: String(form.get("factoryId") ?? ""), type: "FACTORY", active: true },
  });
  if (!serial || !productId || !factory || (await db.battery.findUnique({ where: { serial } })))
    redirect("/batteries?error=1");
  const battery = await db.battery.create({
    data: {
      serial, productId, locationId: factory.id, qrToken: newQrToken(),
      events: { create: { type: "MANUFACTURED", note: `Registered at ${factory.name}`, actorId: user.id } },
    },
  });
  redirect(`/batteries/${battery.id}`);
}

export default async function Batteries({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser();
  const { error } = await searchParams;
  const [products, factories, batteries] = await Promise.all([
    db.product.findMany({ orderBy: { name: "asc" } }),
    db.location.findMany({ where: { type: "FACTORY", active: true }, orderBy: { name: "asc" } }),
    db.battery.findMany({ include: { product: true, location: true }, orderBy: { createdAt: "desc" }, take: 100 }),
  ]);
  return (
    <>
      <h1>Batteries</h1>
      {error && <p className="error">Could not add it. Use a serial number that is not already registered.</p>}
      <form action={addBattery} className="grid">
        <input name="serial" placeholder="Serial number" aria-label="Serial number" maxLength={40} required />
        <select name="productId" aria-label="Product" required>
          <option value="">Choose a product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select name="factoryId" aria-label="Factory" required>
          <option value="">Choose a factory</option>
          {factories.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <button>Add battery</button>
      </form>
      <div className="scroll">
        <table>
          <thead><tr><th>Serial</th><th>Product</th><th>Status</th><th>Location</th></tr></thead>
          <tbody>
            {batteries.map((b) => (
              <tr key={b.id}>
                <td><Link href={`/batteries/${b.id}`}>{b.serial}</Link></td>
                <td>{b.product.name}</td><td>{label(b.status)}</td><td>{b.location.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
