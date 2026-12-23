"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { data, error: loginError } = await supabase.auth.signInWithPassword({ email, password });
      if (loginError) throw loginError;

      const { data: staff, error: staffError } = await supabase
        .from("gym_staff")
        .select("id")
        .eq("user_id", data.user.id)
        .limit(1);

      if (staffError) throw staffError;
      if (!staff || staff.length === 0) {
        await supabase.auth.signOut();
        throw new Error("This account is not assigned to a gym admin. Ask the owner to grant gym access.");
      }
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-login-wrap"><div className="admin-login-card"><Link className="brand" href="/"><span className="brand-mark">F</span><span>FIT<span className="accent">CORE</span><small>GYM ADMIN</small></span></Link><div className="eyebrow login-eyebrow">OWNER & STAFF ACCESS</div><h1>WELCOME<br/><span className="accent">BACK.</span></h1><p>Sign in to manage your gym, members and memberships.</p><form onSubmit={handleLogin}><label>Email address<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@example.com"/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password"/></label>{error && <div className="login-error">{error}</div>}<button className="btn login-submit" disabled={busy}>{busy ? "Signing in..." : "Sign In ↗"}</button></form><Link className="login-back" href="/">← Back to website</Link></div></main>;
}
