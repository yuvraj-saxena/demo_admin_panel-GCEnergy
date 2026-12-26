import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { createLocation } from "./actions";
import Fields from "./Fields";

const TABS = [["FACTORY", "Factories"], ["WAREHOUSE", "Warehouses"], ["DEALER", "Dealers"]] as const;

export default async function Locations({ searchParams }: {
  searchParams: Promise<{ type?: string; error?: string }>;
}) {
  await requireUser();
  const q = await searchParams;
  const [type, title] = TABS.find(([t]) => t === q.type) ?? TABS[0];
  const list = await db.location.findMany({ where: { type }, orderBy: { name: "asc" } });

  return (
    <>
      <h1>{title}</h1>
      <p>{TABS.map(([t, n]) => <Link key={t} href={`/locations?type=${t}`} style={{ marginRight: 16 }}>{n}</Link>)}</p>
      {q.error && <p className="error">Use a new name, valid coordinates and a numeric phone.</p>}
      <form action={createLocation} className="grid">
        <input type="hidden" name="type" value={type} />
        <Fields />
        <button>Add</button>
      </form>
      <ul>
        {list.map((l) => (
          <li key={l.id}><Link href={`/locations/${l.id}`}>{l.name}</Link>{!l.active && " (inactive)"}</li>
        ))}
      </ul>
    </>
  );
}