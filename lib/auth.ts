import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";
import { cache } from "react";

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters");
  return new TextEncoder().encode(s);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setExpirationTime("8h")
    .sign(key());
  (await cookies()).set("session", token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 8 * 3600,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function endSession() {
  (await cookies()).delete("session");
}

/** Call this in every admin page AND every server action. */
export const requireUser = cache(async () => {
  const token = (await cookies()).get("session")?.value;
  let id: string | undefined;
  if (token) {
    try {
      id = (await jwtVerify(token, key(), { algorithms: ["HS256"] })).payload.sub;
    } catch {}
  }
  const user = id ? await db.user.findUnique({ where: { id } }) : null;
  if (!user) redirect("/login");
  return user;
});