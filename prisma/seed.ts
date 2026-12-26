import { PrismaClient, LocationType } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12)
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in .env");

  const passwordHash = await bcrypt.hash(password, 12);
  await db.user.upsert({ where: { email }, update: { passwordHash, failedLogins: 0, lockedUntil: null }, create: { email, passwordHash } });

  // Sample locations
  const locations = [
    { name: "Demo Factory", type: LocationType.FACTORY, latitude: 20.2961, longitude: 85.8245 },
    { name: "Demo Warehouse", type: LocationType.WAREHOUSE, latitude: 20.4625, longitude: 85.883 },
    { name: "Demo Dealer", type: LocationType.DEALER, latitude: 19.8135, longitude: 85.8312 },
  ];
  for (const l of locations)
    await db.location.upsert({ where: { name: l.name }, update: {}, create: l });
}

main().finally(() => db.$disconnect());
