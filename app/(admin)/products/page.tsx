import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

async function addProduct(form: FormData) {
  "use server";
  await requireUser();
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const data = {
    name: text("name"), chemistry: text("chemistry"),
    capacityAh: Number(text("capacityAh")), voltage: Number(text("voltage")),
    warrantyMonths: Number(text("warrantyMonths")),
  };
  const valid = data.name && data.chemistry && data.capacityAh > 0 && data.voltage > 0 &&
    Number.isInteger(data.warrantyMonths) && data.warrantyMonths > 0;
  if (!valid || (await db.product.findUnique({ where: { name: data.name } })))
    redirect("/products?error=1");
  await db.product.create({ data });
  revalidatePath("/products");
  redirect("/products");
}

export default async function Products({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser();
  const { error } = await searchParams;
  const products = await db.product.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <h1>Products</h1>
      {error && <p className="error">Use a new name and values above zero.</p>}
      <form action={addProduct} className="grid">
        <input name="name" placeholder="Model name" aria-label="Model name" required />
        <input name="chemistry" placeholder="Chemistry (e.g. LFP)" aria-label="Chemistry" required />
        <input name="capacityAh" type="number" step="any" min="0.1" placeholder="Capacity (Ah)" aria-label="Capacity in Ah" required />
        <input name="voltage" type="number" step="any" min="0.1" placeholder="Voltage (V)" aria-label="Voltage" required />
        <input name="warrantyMonths" type="number" min="1" placeholder="Warranty (months)" aria-label="Warranty in months" required />
        <button>Add product</button>
      </form>
      <div className="scroll">
        <table>
          <thead><tr><th>Model</th><th>Chemistry</th><th>Rating</th><th>Warranty</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}><td>{p.name}</td><td>{p.chemistry}</td><td>{p.voltage} V, {p.capacityAh} Ah</td><td>{p.warrantyMonths} months</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {!products.length && <p>Add your first product to start creating batteries.</p>}
    </>
  );
}
