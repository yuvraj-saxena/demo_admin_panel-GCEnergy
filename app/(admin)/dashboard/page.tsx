import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { label } from "@/lib/battery";
import { warrantyEnd } from "@/lib/transitions";
import LiveMap from "./LiveMap";

const STAGES = ["MANUFACTURED", "IN_WAREHOUSE", "IN_TRANSIT", "AT_DEALER", "SOLD"];

export default async function Dashboard() {
  await requireUser();
  const [batteries, locations] = await Promise.all([
    db.battery.findMany({ include: { product: true } }),
    db.location.findMany({ where: { active: true } }),
  ]);
  const sold = batteries.filter((b) => b.soldAt);
  const active = sold.filter((b) => warrantyEnd(b.soldAt!, b.product.warrantyMonths) > new Date());
  const pins = locations.map((l) => ({
    name: l.name, lat: l.latitude, lng: l.longitude,
    stock: batteries.filter((b) => b.locationId === l.id && !["SOLD", "IN_TRANSIT"].includes(b.status)).length,
  }));
  const stats = [
    ["Total batteries", batteries.length], ["Active warranties", active.length],
    ...STAGES.map((s) => [label(s), batteries.filter((b) => b.status === s).length]),
  ];

  return (
    <div className="dash">
      <div className="head">
        <h1>Supply chain</h1>
        <div>
          <Link className="btn" href="/batteries">Add battery</Link>{" "}
          <Link className="btn ghost" href="/logs">View logs</Link>
        </div>
      </div>
      <div className="grid">
        {stats.map(([title, value]) => (
          <dl key={title} className="card"><dt>{title}</dt><dd className="big">{value}</dd></dl>
        ))}
      </div>
      <div className="map"><LiveMap pins={pins} /></div>
    </div>
  );
}