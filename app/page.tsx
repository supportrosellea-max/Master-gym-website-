"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const plans = [
  { name: "Monthly", price: "₹1,499", period: "/ month", features: ["Full gym access", "Locker access", "Fitness assessment"], tag: "FLEXIBLE" },
  { name: "Quarterly", price: "₹3,799", period: "/ 3 months", features: ["Full gym access", "2 trainer sessions", "Locker access"], tag: "POPULAR" },
  { name: "Half Yearly", price: "₹6,999", period: "/ 6 months", features: ["Full gym access", "6 trainer sessions", "Diet guidance"], tag: "BEST VALUE" },
  { name: "Yearly", price: "₹11,999", period: "/ year", features: ["Unlimited gym access", "12 trainer sessions", "Priority class booking"], tag: "SAVE MORE" }
];

const classes = [
  { name: "Strength Training", time: "06:00 AM", coach: "Coach Arjun", level: "All levels", icon: "🏋️" },
  { name: "Yoga & Mobility", time: "07:30 AM", coach: "Coach Priya", level: "Beginner", icon: "🧘" },
  { name: "HIIT Workout", time: "06:00 PM", coach: "Coach Rahul", level: "Intermediate", icon: "⚡" },
  { name: "Zumba Fitness", time: "07:30 PM", coach: "Coach Neha", level: "All levels", icon: "💃" }
];

type TrainerRow = { id: string; full_name: string; specialty: string | null; bio: string | null; photo_url: string | null; experience: string | null };


type EquipmentRow = { id: string; name: string; category: string | null; description: string | null; image_url: string | null; sort_order: number; is_active: boolean };


export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [equipment, setEquipment] = useState<EquipmentRow[]>([]);
  const [trainers, setTrainers] = useState<TrainerRow[]>([]);
  const [selectedTrainer, setSelectedTrainer] = useState<TrainerRow | null>(null);

  useEffect(() => {
    let active = true;
    async function loadEquipment() {
      try {
        const supabase = createClient();
        const { data, error } = await (supabase as any).from("gym_equipment").select("id,name,category,description,image_url,sort_order,is_active").eq("gym_id", "210afd0e-c180-450e-b66a-e5b8855c5298").eq("is_active", true).order("sort_order", { ascending: true }).order("created_at", { ascending: true });
        if (error) throw error;
        if (active) setEquipment((data ?? []) as EquipmentRow[]);
      } catch (error) { console.error("Equipment gallery could not load:", error); }
    }
    async function loadTrainers() {
      try {
        const supabase = createClient();
        const { data, error } = await (supabase as any).from("trainers").select("id,full_name,specialty,bio,photo_url,experience").eq("gym_id", "210afd0e-c180-450e-b66a-e5b8855c5298").eq("is_active", true).order("created_at", { ascending: true });
        if (error) throw error;
        if (active) setTrainers((data ?? []) as TrainerRow[]);
      } catch (error) { console.error("Trainers could not load:", error); }
    }
    loadEquipment();
    loadTrainers();
    return () => { active = false; };
  }, []);

  const startJoin = (plan = "") => {
    setSelectedPlan(plan);
    setSubmitted(false);
    setShowForm(true);
  };

  return (
    <main>
      <div className="topline"><span>YOUR FITNESS JOURNEY STARTS HERE</span><span className="topline-right">OPEN 6 AM – 10 PM</span></div>
      <header className="header">
        <a className="brand" href="#home"><span className="brand-mark">F</span><span>FIT<span className="accent">CORE</span><small>GYM & FITNESS</small></span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          <a onClick={() => setMenuOpen(false)} href="#about">About</a><a onClick={() => setMenuOpen(false)} href="#plans">Membership</a><a onClick={() => setMenuOpen(false)} href="#classes">Classes</a><a onClick={() => setMenuOpen(false)} href="#equipment">Equipment</a><a onClick={() => setMenuOpen(false)} href="#trainers">Trainers</a><a onClick={() => setMenuOpen(false)} href="#contact">Contact</a>
          <button className="btn btn-small" onClick={() => startJoin()}>Join Now ↗</button>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> BUILT FOR YOUR NEXT LEVEL</div>
          <h1>STRONGER<br/>EVERY <span className="accent">DAY.</span></h1>
          <p>Train with purpose. Build real strength. Become the strongest version of yourself with expert coaches and a community that pushes you forward.</p>
          <div className="hero-actions"><button className="btn" onClick={() => startJoin()}>Explore Membership ↗</button><a className="text-link" href="#classes">Explore classes ↓</a></div>
          <div className="hero-stats"><div><b>1,200+</b><span>Happy members</span></div><div><b>12+</b><span>Expert trainers</span></div><div><b>25+</b><span>Weekly classes</span></div></div>
        </div>
        <div className="hero-visual"><div className="hero-image"><div className="image-overlay" /><div className="hero-stamp"><b>NO</b><span>EXCUSES</span></div><div className="hero-caption"><span>01 / TRAIN HARD</span><b>MAKE IT COUNT.</b></div></div><div className="vertical-note">DISCIPLINE · CONSISTENCY · RESULTS</div></div>
      </section>

      <section className="trust-strip"><span>✦ PERSONAL TRAINING</span><span>✦ MODERN EQUIPMENT</span><span>✦ EXPERT COACHES</span><span>✦ REAL RESULTS</span></section>

      <section className="section about-section" id="about">
        <div className="section-head"><div><div className="eyebrow">WHY FITCORE</div><h2>MORE THAN A GYM.<br/><span className="muted">A BETTER YOU.</span></h2></div><p>Everything you need to stay consistent, get stronger and feel better — all under one roof.</p></div>
        <div className="feature-grid">
          <article className="feature-card"><span className="feature-icon">🏋️</span><h3>Premium Equipment</h3><p>Train with quality strength and cardio equipment.</p><b>01</b></article>
          <article className="feature-card"><span className="feature-icon">🎯</span><h3>Personal Coaching</h3><p>Get a plan that matches your goals and ability.</p><b>02</b></article>
          <article className="feature-card"><span className="feature-icon">🤝</span><h3>Supportive Community</h3><p>Stay motivated with people who move forward together.</p><b>03</b></article>
          <article className="feature-card"><span className="feature-icon">📈</span><h3>Track Your Progress</h3><p>Build healthy habits and celebrate every milestone.</p><b>04</b></article>
        </div>
      </section>

      <section className="section plans-section" id="plans">
        <div className="section-head"><div><div className="eyebrow">MEMBERSHIP PLANS</div><h2>INVEST IN <span className="accent">YOURSELF.</span></h2></div><p>Choose a plan that fits your goals. No pressure — just progress.</p></div>
        <div className="plans-grid">{plans.map((plan) => <article className={selectedPlan === plan.name ? "plan-card selected" : "plan-card"} key={plan.name} role="button" tabIndex={0} aria-pressed={selectedPlan === plan.name} onClick={() => setSelectedPlan(plan.name)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedPlan(plan.name); } }}><div className="plan-tag">{plan.tag}</div><h3>{plan.name}</h3><div className="price">{plan.price}<small>{plan.period}</small></div><ul>{plan.features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul><button type="button" className="btn btn-outline" onClick={(event) => { event.stopPropagation(); startJoin(plan.name); }}>Choose Plan ↗</button></article>)}</div>
        <p className="fine-print">* Demo pricing for preview. Final plans and prices can be edited by the gym owner.</p>
      </section>

      <section className="section classes-section" id="classes">
        <div className="section-head"><div><div className="eyebrow">TRAIN YOUR WAY</div><h2>FIND YOUR <span className="accent">SESSION.</span></h2></div><p>Expert-led sessions for every fitness level. Book your spot and show up for yourself.</p></div>
        <div className="classes-grid">{classes.map((item) => <article className="class-card class-card-large" key={item.name}><div className="class-card-top"><div className="class-icon">{item.icon}</div><span className="class-time">{item.time}</span></div><h3>{item.name}</h3><p>{item.coach} · {item.level}</p><div className="class-card-bottom"><span>All fitness levels welcome</span><button className="plain-link" onClick={() => startJoin("Class booking: " + item.name)}>Book class ↗</button></div></article>)}</div>
      </section>

      <section className="section equipment-section" id="equipment">
        <div className="section-head"><div><div className="eyebrow">TRAIN WITH THE RIGHT TOOLS</div><h2>OUR GYM <span className="accent">EQUIPMENT.</span></h2></div><p>Explore the strength and cardio equipment available to support every stage of your fitness journey.</p></div>
        <div className="equipment-grid">{equipment.map((item) => <article className="equipment-card" key={item.id}>
          {item.image_url ? <div className="equipment-photo" style={{ backgroundImage: `url("${item.image_url}")` }}><span>{item.category || "GYM EQUIPMENT"}</span></div> : <div className="equipment-photo equipment-photo-empty"><span>{item.category || "GYM EQUIPMENT"}</span></div>}
          <div className="equipment-info"><h3>{item.name}</h3><p>{item.description}</p></div>
        </article>)}</div>
      </section>

      <section className="section trainers-section" id="trainers">
        <div className="section-head"><div><div className="eyebrow">MEET YOUR COACHES</div><h2>EXPERTS WHO <span className="accent">CARE.</span></h2></div><p>Good coaching makes the difference. Meet the team ready to help you progress.</p></div>
        <div className="trainers-grid trainers-grid-large">{trainers.map((trainer) => <button type="button" className="trainer-profile-card" key={trainer.id} onClick={() => setSelectedTrainer(trainer)}><div className="trainer-photo-wrap">{trainer.photo_url ? <img src={trainer.photo_url} alt={trainer.full_name}/> : <div className="trainer-photo-fallback">FITCORE</div>}</div><div className="trainer-profile-info"><h3>{trainer.full_name}</h3><p>{trainer.specialty || "Fitness Trainer"}</p><small>{trainer.experience || "Professional Trainer"}</small><span>View profile ↗</span></div></button>)}</div>
      </section>

      <section className="cta-band"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>YOUR FIRST STEP<br/>STARTS <span className="accent">TODAY.</span></h2></div><button className="btn btn-dark" onClick={() => startJoin()}>Start Your Membership ↗</button></section>

      <section className="section contact-section" id="contact"><div><div className="eyebrow">COME SAY HELLO</div><h2>LET’S GET<br/><span className="accent">MOVING.</span></h2><p>Visit us for a tour, meet the coaches and find the right plan for your goals.</p></div><div className="contact-cards"><div className="contact-card"><span>📍</span><div><b>Visit the gym</b><p>Your Gym Address, City, India</p></div></div><div className="contact-card"><span>☎</span><div><b>Call us</b><p>+91 00000 00000</p></div></div><div className="contact-card"><span>◷</span><div><b>Opening hours</b><p>Monday – Sunday · 6 AM – 10 PM</p></div></div><div className="contact-card"><span>✉</span><div><b>Email</b><p>hello@fitcoregym.com</p></div></div></div></section>
      <footer className="footer"><a className="brand" href="#home"><span className="brand-mark">F</span><span>FIT<span className="accent">CORE</span><small>GYM & FITNESS</small></span></a><p>Train hard. Stay consistent. Live stronger.</p><span>© 2026 FitCore Gym. Demo website.</span></footer>

      {selectedTrainer && <div className="modal-backdrop" onClick={() => setSelectedTrainer(null)}><div className="trainer-profile-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSelectedTrainer(null)}>×</button>{selectedTrainer.photo_url && <img src={selectedTrainer.photo_url} alt={selectedTrainer.full_name}/>}<div className="eyebrow">MEET YOUR COACH</div><h2>{selectedTrainer.full_name}</h2><h3>{selectedTrainer.specialty || "Fitness Trainer"}</h3><b>{selectedTrainer.experience || "Professional Trainer"}</b><p>{selectedTrainer.bio || "Our coach is ready to help you reach your fitness goals."}</p><button className="btn" onClick={() => { setSelectedTrainer(null); startJoin("Personal training"); }}>Book a session ↗</button></div></div>}\n      {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><div className="join-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setShowForm(false)}>×</button>{submitted ? <div className="success-state"><span>✓</span><h2>THANK YOU!</h2><p>Your demo enquiry has been recorded on this screen. Connect the backend to receive real enquiries.</p><button className="btn" onClick={() => setShowForm(false)}>Close</button></div> : <><div className="eyebrow">TAKE THE FIRST STEP</div><h2>LET’S GET YOU<br/><span className="accent">STARTED.</span></h2><form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}><label>Full name<input required placeholder="Enter your name"/></label><label>Phone number<input required type="tel" pattern="[0-9+ ]{8,15}" placeholder="+91"/></label><label>Interested in<select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)}><option value="">Choose an option</option>{plans.map((p) => <option key={p.name}>{p.name}</option>)}<option>Free trial</option></select></label><button className="btn form-submit" type="submit">Send Enquiry ↗</button></form></>}</div></div>}
    </main>
  );
}