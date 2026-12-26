import { randomBytes } from "crypto";

export const newQrToken = () => randomBytes(16).toString("base64url");

export const label = (status: string) =>
  status.charAt(0) + status.slice(1).toLowerCase().replaceAll("_", " ");

export function passportUrl(token: string) {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const base = process.env.APP_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return `${base.replace(/\/$/, "")}/p/${token}`;
}
