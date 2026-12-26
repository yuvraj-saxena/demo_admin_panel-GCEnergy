import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import SilkBackground from "@/components/SilkBackground";

async function login(form: FormData) {
  "use server";
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || (user.lockedUntil && user.lockedUntil > new Date())) redirect("/login?error=1");

  if (!(await bcrypt.compare(password, user.passwordHash))) {
    const { failedLogins } = await db.user.update({
      where: { id: user.id }, data: { failedLogins: { increment: 1 } },
    });
    if (failedLogins >= 5)
      await db.user.update({
        where: { id: user.id },
        data: { failedLogins: 0, lockedUntil: new Date(Date.now() + 15 * 60_000) },
      });
    redirect("/login?error=1");
  }
  await db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
  await createSession(user.id);
  redirect("/dashboard");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <>
      <SilkBackground />
      <div className="auth">
        <form action={login} className="auth-card">
          <p className="eyebrow">Green Chakra Admin Panel</p>
          <h1>Welcome back</h1>
          <p className="sub">Sign in to manage your supply chain.</p>
          {error && <p className="error" role="alert">Sign in failed. Check your details, or wait 15 minutes after five wrong tries.</p>}
          <label>Email
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button>Sign in</button>
        </form>
      </div>
    </>
  );
}