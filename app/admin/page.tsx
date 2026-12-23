"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import "./admin.css";

type MemberRow = { id: string; full_name: string; phone: string; status: string; created_at: string };
const menu = ["Overview", "Members", "Membership Plans", "Payments", "Trainers", "Classes & Bookings", "Attendance", "WhatsApp Logs", "Reports", "Website Settings"];

export default function AdminPage() {
  const router = useRouter();
  const [active, setActive] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [gymName, setGymName] = useState("FitCore Gym");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [gymId, setGymId] = useState("");
  const [error, setError] = useState("");
  const [stats, setStats] = useState({ total: 0, active: 0, expiring: 0, revenue: 0 });
  const [members, setMembers] = useState<MemberRow[]>([]);

  useEffect(() => {
    let alive = true;
    async function loadDashboard() {
      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) { router.replace("/admin/login"); return; }
        if (alive) setOwnerEmail(user.email ?? "");

        const { data: staff, error: staffError } = await supabase
          .from("gym_staff").select("gym_id, role").eq("user_id", user.id).limit(1).maybeSingle();
        if (staffError) throw staffError;
        // Supabase client is currently untyped; declare the selected row shape explicitly.
        const staffRow = staff as { gym_id: string; role: string } | null;
        if (!staffRow) { await supabase.auth.signOut(); router.replace("/admin/login"); return; }
        if (alive) setGymId(staffRow.gym_id);

        const { data: gym, error: gymError } = await supabase
          .from("gyms").select("name").eq("id", staffRow.gym_id).single();
        if (gymError) throw gymError;
        const gymRow = gym as { name: string } | null;
        if (!gymRow) throw new Error("Gym record was not found for this owner.");
        if (alive) setGymName(gymRow.name);

        const today = new Date();
        const expiryLimit = new Date(today);
        expiryLimit.setDate(today.getDate() + 7);
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

        const [allMembers, activeMembers, expiringMembers, paidPayments, recentMembers] = await Promise.all([
          supabase.from("members").select("id", { count: "exact", head: true }).eq("gym_id", staffRow.gym_id),
          supabase.from("memberships").select("id", { count: "exact", head: true }).eq("gym_id", staffRow.gym_id).eq("status", "active"),
          supabase.from("memberships").select("id", { count: "exact", head: true }).eq("gym_id", staffRow.gym_id).eq("status", "active").gte("end_date", today.toISOString().slice(0,10)).lte("end_date", expiryLimit.toISOString().slice(0,10)),
          supabase.from("payments").select("amount").eq("gym_id", staffRow.gym_id).eq("status", "paid").gte("paid_at", monthStart),
          supabase.from("members").select("id,full_name,phone,status,created_at").eq("gym_id", staffRow.gym_id).order("created_at", { ascending: false }).limit(6)
        ]);
        const firstError = [allMembers, activeMembers, expiringMembers, paidPayments, recentMembers].find((x) => x.error)?.error;
        if (firstError) throw firstError;
        const paidRows = (paidPayments.data ?? []) as { amount: number | string | null }[];
        const revenue = paidRows.reduce((sum, row) => sum + Number(row.amount ?? 0), 0);
        if (alive) {
          setStats({ total: allMembers.count ?? 0, active: activeMembers.count ?? 0, expiring: expiringMembers.count ?? 0, revenue });
          setMembers((recentMembers.data ?? []) as MemberRow[]);
        }
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Could not load dashboard data.");
      } finally {
        if (alive) setLoading(false);
      }
    }
    loadDashboard();
    return () => { alive = false; };
  }, [router]);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  const cards = [
    { label: "Total Members", value: stats.total.toLocaleString("en-IN"), icon: "👥", hint: "Registered members" },
    { label: "Active Memberships", value: stats.active.toLocaleString("en-IN"), icon: "🟢", hint: "Currently active" },
    { label: "Expiring in 7 Days", value: stats.expiring.toLocaleString("en-IN"), icon: "⏳", hint: "Renewal follow-up" },
    { label: "Monthly Revenue", value: "₹" + stats.revenue.toLocaleString("en-IN"), icon: "₹", hint: "Verified paid payments" }
  ];

  return <main className="admin-shell"><aside className="admin-sidebar"><a className="brand" href="/"><span className="brand-mark">F</span><span>FIT<span className="accent">CORE</span><small>GYM ADMIN</small></span></a><div className="admin-label">MANAGEMENT</div>{menu.map((item) => <button key={item} className={active === item ? "side-link selected" : "side-link"} onClick={() => setActive(item)}>{item}</button>)}<a href="/" className="back-site">← View Website</a></aside><section className="admin-main"><header className="admin-top"><div><span className="admin-label">{gymName.toUpperCase()} / ADMIN</span><h1>{active}</h1></div><div className="admin-user"><span>👤</span><div><b>{ownerEmail || "Gym Owner"}</b><small>Signed in · <button className="signout-button" onClick={signOut}>Sign out</button></small></div></div></header><div className="admin-notice">Connected to Supabase · Gym ID: {gymId || "Loading..."}</div>{error && <div className="admin-error">{error}</div>}{loading ? <div className="admin-panel">Loading live gym data...</div> : <><div className="admin-stats">{cards.map((stat) => <article className="admin-stat" key={stat.label}><span>{stat.icon}</span><small>{stat.label}</small><b>{stat.value}</b><em>{stat.hint}</em></article>)}</div><div className="admin-content-grid"><article className="admin-panel"><div className="panel-head"><h2>Recent Members</h2><button onClick={() => setActive("Members")}>View all ↗</button></div>{members.length ? <div className="member-list">{members.map((member) => <div className="member-row" key={member.id}><div><b>{member.full_name}</b><small>{member.phone} · Joined {new Date(member.created_at).toLocaleDateString("en-IN")}</small></div><span className={"status status-" + member.status}>{member.status}</span></div>)}</div> : <p className="empty-state">No members have been added yet.</p>}</article><article className="admin-panel"><div className="panel-head"><h2>Quick Actions</h2></div><div className="quick-grid">{["＋ Add Member","＋ Add Plan","＋ Create Class","▣ Record Payment","↗ Send Reminder","⚙ Settings"].map((action) => <button key={action} onClick={() => setActive(action)}>{action}</button>)}</div><div className="panel-head notification-head"><h2>Automation</h2></div><div className="automation-row"><span>WhatsApp notifications</span><b>Setup required</b></div><div className="automation-row"><span>Expiry reminders</span><b>Setup required</b></div></article></div></>}<div className="admin-panel lower-panel"><div className="panel-head"><h2>Management Modules</h2></div><div className="module-grid">{menu.slice(1).map((item, i) => <button key={item} onClick={() => setActive(item)}><span>{["👥","💳","💰","🏋️","📅","📲","📊","💬","⚙️"][i]}</span>{item}<b>→</b></button>)}</div></div></section></main>;
}
