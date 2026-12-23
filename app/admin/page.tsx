"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import "./admin.css";

type MemberRow = { id: string; full_name: string; phone: string; status: string; created_at: string };
type EquipmentRow = { id: string; name: string; category: string | null; description: string | null; image_url: string | null; is_active: boolean };\ntype TrainerRow = { id: string; full_name: string; specialty: string | null; bio: string | null; photo_url: string | null; experience: string | null; is_active: boolean };
const menu = ["Overview", "Members", "Membership Plans", "Equipment", "Payments", "Trainers", "Classes & Bookings", "Attendance", "WhatsApp Logs", "Reports", "Website Settings"];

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
  const [equipmentRows, setEquipmentRows] = useState<EquipmentRow[]>([]);
  const [equipmentName, setEquipmentName] = useState("");
  const [equipmentCategory, setEquipmentCategory] = useState("");
  const [equipmentDescription, setEquipmentDescription] = useState("");
  const [equipmentImage, setEquipmentImage] = useState("");
  const [savingEquipment, setSavingEquipment] = useState(false);\n  const [trainerRows, setTrainerRows] = useState<TrainerRow[]>([]);\n  const [trainerId, setTrainerId] = useState("");\n  const [trainerName, setTrainerName] = useState("");\n  const [trainerSpecialty, setTrainerSpecialty] = useState("");\n  const [trainerExperience, setTrainerExperience] = useState("");\n  const [trainerPhoto, setTrainerPhoto] = useState("");\n  const [trainerBio, setTrainerBio] = useState("");\n  const [savingTrainer, setSavingTrainer] = useState(false);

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

        const { data: equipmentData, error: equipmentError } = await (supabase as any).from("gym_equipment").select("id,name,category,description,image_url,is_active").eq("gym_id", staffRow.gym_id).order("created_at", { ascending: false });
        if (equipmentError) throw equipmentError;
        if (alive) setEquipmentRows((equipmentData ?? []) as EquipmentRow[]);\n        const { data: trainerData, error: trainerError } = await (supabase as any).from("trainers").select("id,full_name,specialty,bio,photo_url,experience,is_active").eq("gym_id", staffRow.gym_id).order("created_at", { ascending: false });\n        if (trainerError) throw trainerError;\n        if (alive) setTrainerRows((trainerData ?? []) as TrainerRow[]);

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

  async function addEquipment(event: import("react").FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!gymId || !equipmentName.trim()) return;
    setSavingEquipment(true);
    setError("");
    try {
      const supabase = createClient();
      const { data, error: insertError } = await (supabase as any).from("gym_equipment").insert({ gym_id: gymId, name: equipmentName.trim(), category: equipmentCategory.trim() || null, description: equipmentDescription.trim() || null, image_url: equipmentImage.trim() || null, sort_order: equipmentRows.length, is_active: true }).select("id,name,category,description,image_url,is_active").single();
      if (insertError) throw insertError;
      setEquipmentRows((current) => [data as EquipmentRow, ...current]);
      setEquipmentName(""); setEquipmentCategory(""); setEquipmentDescription(""); setEquipmentImage("");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add equipment."); }
    finally { setSavingEquipment(false); }
  }

  async function toggleEquipment(item: EquipmentRow) {
    const supabase = createClient();
    const { error: updateError } = await (supabase as any).from("gym_equipment").update({ is_active: !item.is_active }).eq("id", item.id).eq("gym_id", gymId);
    if (updateError) { setError(updateError.message); return; }
    setEquipmentRows((current) => current.map((row) => row.id === item.id ? { ...row, is_active: !row.is_active } : row));
  }

  async function deleteEquipment(item: EquipmentRow) {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    const supabase = createClient();
    const { error: deleteError } = await (supabase as any).from("gym_equipment").delete().eq("id", item.id).eq("gym_id", gymId);
    if (deleteError) { setError(deleteError.message); return; }
    setEquipmentRows((current) => current.filter((row) => row.id !== item.id));
  }

  function editTrainer(item: TrainerRow) { setTrainerId(item.id); setTrainerName(item.full_name); setTrainerSpecialty(item.specialty ?? ""); setTrainerExperience(item.experience ?? ""); setTrainerPhoto(item.photo_url ?? ""); setTrainerBio(item.bio ?? ""); }\n  async function saveTrainer(event: import("react").FormEvent<HTMLFormElement>) {\n    event.preventDefault(); if (!gymId || !trainerName.trim()) return; setSavingTrainer(true); setError("");\n    try { const supabase = createClient(); const values = { gym_id: gymId, full_name: trainerName.trim(), specialty: trainerSpecialty.trim() || null, experience: trainerExperience.trim() || null, photo_url: trainerPhoto.trim() || null, bio: trainerBio.trim() || null, is_active: true }; const query = (supabase as any).from("trainers"); const { data, error: saveError } = trainerId ? await query.update(values).eq("id", trainerId).eq("gym_id", gymId).select("id,full_name,specialty,bio,photo_url,experience,is_active").single() : await query.insert(values).select("id,full_name,specialty,bio,photo_url,experience,is_active").single(); if (saveError) throw saveError; setTrainerRows((rows) => trainerId ? rows.map((row) => row.id === trainerId ? data as TrainerRow : row) : [data as TrainerRow, ...rows]); setTrainerId(""); setTrainerName(""); setTrainerSpecialty(""); setTrainerExperience(""); setTrainerPhoto(""); setTrainerBio(""); } catch (err) { setError(err instanceof Error ? err.message : "Could not save trainer."); } finally { setSavingTrainer(false); }\n  }\n  async function toggleTrainer(item: TrainerRow) { const supabase = createClient(); const { error: e } = await (supabase as any).from("trainers").update({ is_active: !item.is_active }).eq("id", item.id).eq("gym_id", gymId); if (e) { setError(e.message); return; } setTrainerRows((rows) => rows.map((row) => row.id === item.id ? { ...row, is_active: !row.is_active } : row)); }\n  async function deleteTrainer(item: TrainerRow) { if (!window.confirm(`Delete ${item.full_name}?`)) return; const supabase = createClient(); const { error: e } = await (supabase as any).from("trainers").delete().eq("id", item.id).eq("gym_id", gymId); if (e) { setError(e.message); return; } setTrainerRows((rows) => rows.filter((row) => row.id !== item.id)); }\n\n  async function signOut() {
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

  return <main className="admin-shell"><aside className="admin-sidebar"><a className="brand" href="/"><span className="brand-mark">F</span><span>FIT<span className="accent">CORE</span><small>GYM ADMIN</small></span></a><div className="admin-label">MANAGEMENT</div>{menu.map((item) => <button key={item} className={active === item ? "side-link selected" : "side-link"} onClick={() => setActive(item)}>{item}</button>)}<a href="/" className="back-site">← View Website</a></aside><section className="admin-main"><header className="admin-top"><div><span className="admin-label">{gymName.toUpperCase()} / ADMIN</span><h1>{active}</h1></div><div className="admin-user"><span>👤</span><div><b>{ownerEmail || "Gym Owner"}</b><small>Signed in · <button className="signout-button" onClick={signOut}>Sign out</button></small></div></div></header><div className="admin-notice">Connected to Supabase · Gym ID: {gymId || "Loading..."}</div>{error && <div className="admin-error">{error}</div>}{active === "Trainers" ? <section className="admin-panel equipment-admin"><div className="panel-head"><div><h2>Trainer Profiles</h2><p className="equipment-admin-hint">Add unlimited trainers. Update their portrait, experience and profile details here.</p></div><b>{trainerRows.length} trainers</b></div><form className="equipment-admin-form" onSubmit={saveTrainer}><label>Trainer name *<input required value={trainerName} onChange={(e) => setTrainerName(e.target.value)} placeholder="Trainer full name"/></label><label>Specialty / role<input value={trainerSpecialty} onChange={(e) => setTrainerSpecialty(e.target.value)} placeholder="Strength Coach"/></label><label>Experience<input value={trainerExperience} onChange={(e) => setTrainerExperience(e.target.value)} placeholder="8 years experience"/></label><label>Photo URL<input type="url" value={trainerPhoto} onChange={(e) => setTrainerPhoto(e.target.value)} placeholder="https://..."/></label><label className="trainer-bio-field">Profile details<textarea value={trainerBio} onChange={(e) => setTrainerBio(e.target.value)} placeholder="Trainer biography and certifications"/></label><button className="equipment-add-button" disabled={savingTrainer}>{savingTrainer ? "Saving..." : trainerId ? "Update Trainer" : "+ Add Trainer"}</button>{trainerId && <button type="button" className="trainer-cancel-edit" onClick={() => { setTrainerId(""); setTrainerName(""); setTrainerSpecialty(""); setTrainerExperience(""); setTrainerPhoto(""); setTrainerBio(""); }}>Cancel edit</button>}</form><div className="equipment-admin-list">{trainerRows.map((item) => <article className="equipment-admin-row" key={item.id}>{item.photo_url ? <img src={item.photo_url} alt={item.full_name}/> : <span className="equipment-admin-placeholder">👤</span>}<div><b>{item.full_name}</b><small>{item.specialty || "Trainer"} · {item.experience || "Experience not set"} · {item.is_active ? "Visible" : "Hidden"}</small><p>{item.bio}</p></div><button onClick={() => editTrainer(item)}>Edit</button><button onClick={() => toggleTrainer(item)}>{item.is_active ? "Hide" : "Show"}</button><button className="equipment-delete" onClick={() => deleteTrainer(item)}>Delete</button></article>)}{trainerRows.length === 0 && <p className="empty-state">No trainers yet. Add your first trainer above.</p>}</div></section> : active === "Equipment" ? <section className="admin-panel equipment-admin"><div className="panel-head"><div><h2>Gym Equipment</h2><p className="equipment-admin-hint">Add as many machines and equipment items as your gym has. Active items appear on the public website.</p></div><b>{equipmentRows.length} items</b></div><form className="equipment-admin-form" onSubmit={addEquipment}><label>Equipment name *<input required value={equipmentName} onChange={(e) => setEquipmentName(e.target.value)} placeholder="e.g. Treadmill"/></label><label>Category<input value={equipmentCategory} onChange={(e) => setEquipmentCategory(e.target.value)} placeholder="e.g. Cardio"/></label><label>Image URL<input type="url" value={equipmentImage} onChange={(e) => setEquipmentImage(e.target.value)} placeholder="https://..."/></label><label>Description<textarea value={equipmentDescription} onChange={(e) => setEquipmentDescription(e.target.value)} placeholder="Short equipment description"/></label><button className="equipment-add-button" disabled={savingEquipment}>{savingEquipment ? "Adding..." : "+ Add Equipment"}</button></form><div className="equipment-admin-list">{equipmentRows.map((item) => <article className="equipment-admin-row" key={item.id}>{item.image_url ? <img src={item.image_url} alt={item.name}/> : <span className="equipment-admin-placeholder">🏋️</span>}<div><b>{item.name}</b><small>{item.category || "Uncategorised"} · {item.is_active ? "Visible on website" : "Hidden from website"}</small><p>{item.description}</p></div><button onClick={() => toggleEquipment(item)}>{item.is_active ? "Hide" : "Show"}</button><button className="equipment-delete" onClick={() => deleteEquipment(item)}>Delete</button></article>)}{equipmentRows.length === 0 && <p className="empty-state">No equipment added yet. Use the form above to add your first item.</p>}</div></section> : loading ? <div className="admin-panel">Loading live gym data...</div> : <><div className="admin-stats">{cards.map((stat) => <article className="admin-stat" key={stat.label}><span>{stat.icon}</span><small>{stat.label}</small><b>{stat.value}</b><em>{stat.hint}</em></article>)}</div><div className="admin-content-grid"><article className="admin-panel"><div className="panel-head"><h2>Recent Members</h2><button onClick={() => setActive("Members")}>View all ↗</button></div>{members.length ? <div className="member-list">{members.map((member) => <div className="member-row" key={member.id}><div><b>{member.full_name}</b><small>{member.phone} · Joined {new Date(member.created_at).toLocaleDateString("en-IN")}</small></div><span className={"status status-" + member.status}>{member.status}</span></div>)}</div> : <p className="empty-state">No members have been added yet.</p>}</article><article className="admin-panel"><div className="panel-head"><h2>Quick Actions</h2></div><div className="quick-grid">{["＋ Add Member","＋ Add Plan","＋ Create Class","▣ Record Payment","↗ Send Reminder","⚙ Settings"].map((action) => <button key={action} onClick={() => setActive(action)}>{action}</button>)}</div><div className="panel-head notification-head"><h2>Automation</h2></div><div className="automation-row"><span>WhatsApp notifications</span><b>Setup required</b></div><div className="automation-row"><span>Expiry reminders</span><b>Setup required</b></div></article></div></>}<div className="admin-panel lower-panel"><div className="panel-head"><h2>Management Modules</h2></div><div className="module-grid">{menu.slice(1).map((item, i) => <button key={item} onClick={() => setActive(item)}><span>{["👥","💳","💰","🏋️","📅","📲","📊","💬","⚙️"][i]}</span>{item}<b>→</b></button>)}</div></div></section></main>;
}
