"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const path = usePathname();
  return ["dashboard", "batteries", "products", "locations", "logs"].map((page) => (
    <Link key={page} href={`/${page}`}
      className={`btn ${path.startsWith(`/${page}`) ? "active" : "ghost"}`}>
      {page[0].toUpperCase() + page.slice(1)}
    </Link>
  ));
}