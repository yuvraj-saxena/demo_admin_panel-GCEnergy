import { redirect } from "next/navigation";
import { endSession, requireUser } from "@/lib/auth";
import SilkBackground from "@/components/SilkBackground";
import Nav from "./Nav";

async function logout() {
  "use server";
  await endSession();
  redirect("/login");
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <>
      <SilkBackground />
      <nav className="side">
        <Nav />
        <form action={logout}><button className="ghost">Sign out</button></form>
      </nav>
      <main>{children}</main>
    </>
  );
}