import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export default async function Logs() {
  await requireUser();
  const events = await db.lifecycleEvent.findMany({
    include: { battery: true, actor: true }, orderBy: { createdAt: "desc" }, take: 100,
  });
  return (
    <>
      <h1>Movement logs</h1>
      <div className="scroll">
        <table>
          <thead><tr><th>Time</th><th>Battery</th><th>Movement</th><th>By</th></tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td>{e.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                <td><Link className="btn ghost" href={`/batteries/${e.battery.id}`}>{e.battery.serial}</Link></td>
                <td>{e.note}</td>
                <td>{e.actor.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!events.length && <p>No movements yet. Add a battery to start.</p>}
    </>
  );
}