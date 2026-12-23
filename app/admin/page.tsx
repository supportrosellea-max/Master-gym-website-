"use client";

import { useState } from "react";
import "./admin.css";

const stats = [
  { label: "Total Members", value: "248", change: "+12 this month", icon: "👥" },
  { label: "Active Members", value: "196", change: "79% of members", icon: "🟢" },
  { label: "Expiring Soon", value: "18", change: "Next 7 days", icon: "⏳" },
  { label: "Monthly Revenue", value: "₹1.84L", change: "+8.4% this month", icon: "₹" }
];
const members = [
  { name: "Aarav Sharma", plan: "Quarterly", expiry: "28 Dec 2026", status: "Active" },
  { name: "Riya Patel", plan: "Yearly", expiry: "04 Jan 2027", status: "Active" },
  { name: "Kabir Das", plan: "Monthly", expiry: "25 Dec 2026", status: "Expiring" },
  { name: "Ananya Roy", plan: "Half Yearly", expiry: "18 Dec 2026", status: "Expired" }
];
const menu = ["Overview", "Members", "Membership Plans", "Payments", "Trainers", "Classes & Bookings", "Attendance", "WhatsApp Logs", "Reports", "Website Settings"];

export default function AdminPage() {
  const [active, setActive] = useState("Overview");
  return <main className="admin-shell"><aside className="admin-sidebar"><a className="brand" href="/"><span className="brand-mark">F</span><span>FIT<span className="accent">CORE</span><small>GYM ADMIN</small></span></a><div className="admin-label">MANAGEMENT</div>{menu.map((item) => <button key={item} className={active === item ? "side-link selected" : "side-link"} onClick={() => setActive(item)}>{item}</button>)}<a href="/" className="back-site">← View Website</a></aside><section className="admin-main"><header className="admin-top"><div><span className="admin-label">FITCORE GYM / ADMIN</span><h1>{active}</h1></div><div className="admin-user"><span>👤</span><div><b>Gym Owner</b><small>Demo preview</small></div></div></header><div className="admin-notice">Preview dashboard — connect Supabase Auth and database before using this as a live admin panel.</div><div className="admin-stats">{stats.map((stat) => <article className="admin-stat" key={stat.label}><span>{stat.icon}</span><small>{stat.label}</small><b>{stat.value}</b><em>{stat.change}</em></article>)}</div><div className="admin-content-grid"><article className="admin-panel"><div className="panel-head"><h2>Recent Members</h2><button onClick={() => setActive("Members")}>View all ↗</button></div><div className="member-list">{members.map((member) => <div className="member-row" key={member.name}><div><b>{member.name}</b><small>{member.plan} · Expires {member.expiry}</small></div><span className={"status status-" + member.status.toLowerCase()}>{member.status}</span></div>)}</div></article><article className="admin-panel"><div className="panel-head"><h2>Quick Actions</h2></div><div className="quick-grid">{["＋ Add Member","＋ Add Plan","＋ Create Class","▣ Record Payment","↗ Send Reminder","⚙ Settings"].map((action) => <button key={action} onClick={() => setActive(action)}>{action}</button>)}</div><div className="panel-head notification-head"><h2>Automation</h2></div><div className="automation-row"><span>WhatsApp notifications</span><b>Not connected</b></div><div className="automation-row"><span>Expiry reminders</span><b>Setup required</b></div></article></div><div className="admin-panel lower-panel"><div className="panel-head"><h2>Management Modules</h2></div><div className="module-grid">{menu.slice(1).map((item, i) => <button key={item} onClick={() => setActive(item)}><span>{["👥","💳","💰","🏋️","📅","📲","📊","💬","⚙️"][i]}</span>{item}<b>→</b></button>)}</div></div></section></main>;
}