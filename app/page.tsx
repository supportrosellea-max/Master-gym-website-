"use client";

import { useState } from "react";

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

const trainers = [
  { name: "Arjun Mehta", role: "Strength Coach", exp: "8 years experience", icon: "💪" },
  { name: "Priya Sharma", role: "Yoga Instructor", exp: "6 years experience", icon: "🧘‍♀️" },
  { name: "Rahul Das", role: "HIIT Specialist", exp: "5 years experience", icon: "🏃" },
  { name: "Neha Kapoor", role: "Fitness Coach", exp: "7 years experience", icon: "🔥" }
];


const equipment = [
  { name: "Treadmill", category: "CARDIO", description: "Build endurance with comfortable, steady cardio sessions.", image: "https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=900&q=85" },
  { name: "Dumbbells & Weights", category: "FREE WEIGHTS", description: "A versatile range for strength and muscle training.", image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=85" },
  { name: "Bench Press", category: "STRENGTH", description: "Train your chest, shoulders and triceps with control.", image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=85" },
  { name: "Cable Machine", category: "FUNCTIONAL", description: "Smooth resistance for full-body exercises.", image: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=85" },
  { name: "Leg Press", category: "LOWER BODY", description: "Focus on your quads, glutes and hamstrings.", image: "https://images.unsplash.com/photo-1579758629938-03607ccdbaba?auto=format&fit=crop&w=900&q=85" },
  { name: "Exercise Bike", category: "CARDIO", description: "Low-impact cardio to support your fitness goals.", image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85" },
  { name: "Squat Rack", category: "FREE WEIGHTS", description: "A solid setup for squats and compound lifts.", image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=85" },
  { name: "Chest Press", category: "STRENGTH", description: "Controlled pressing movements for upper-body strength.", image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85" }
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
        <div className="plans-grid">{plans.map((plan) => <article className={plan.tag === "POPULAR" ? "plan-card popular" : "plan-card"} key={plan.name}><div className="plan-tag">{plan.tag}</div><h3>{plan.name}</h3><div className="price">{plan.price}<small>{plan.period}</small></div><ul>{plan.features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul><button className="btn btn-outline" onClick={() => startJoin(plan.name)}>Choose Plan ↗</button></article>)}</div>
        <p className="fine-print">* Demo pricing for preview. Final plans and prices can be edited by the gym owner.</p>
      </section>

      <section className="section classes-section" id="classes">
        <div className="section-head"><div><div className="eyebrow">TRAIN YOUR WAY</div><h2>FIND YOUR <span className="accent">SESSION.</span></h2></div><p>Expert-led sessions for every fitness level. Book your spot and show up for yourself.</p></div>
        <div className="classes-grid">{classes.map((item) => <article className="class-card" key={item.name}><div className="class-icon">{item.icon}</div><div className="class-time">{item.time}</div><h3>{item.name}</h3><p>{item.coach} · {item.level}</p><button className="plain-link" onClick={() => startJoin("Class booking: " + item.name)}>Book class ↗</button></article>)}</div>
      </section>

      <section className="section equipment-section" id="equipment">
        <div className="section-head"><div><div className="eyebrow">TRAIN WITH THE RIGHT TOOLS</div><h2>OUR GYM <span className="accent">EQUIPMENT.</span></h2></div><p>Explore the strength and cardio equipment available to support every stage of your fitness journey.</p></div>
        <div className="equipment-grid">{equipment.map((item) => <article className="equipment-card" key={item.name}>
          <div className="equipment-photo" style={{ backgroundImage: `url("${item.image}")` }}><span>{item.category}</span></div>
          <div className="equipment-info"><h3>{item.name}</h3><p>{item.description}</p></div>
        </article>)}</div>
      </section>

      <section className="section trainers-section" id="trainers">
        <div className="section-head"><div><div className="eyebrow">MEET YOUR COACHES</div><h2>EXPERTS WHO <span className="accent">CARE.</span></h2></div><p>Good coaching makes the difference. Meet the team ready to help you progress.</p></div>
        <div className="trainers-grid">{trainers.map((trainer) => <article className="trainer-card" key={trainer.name}><div className="trainer-avatar">{trainer.icon}</div><div><h3>{trainer.name}</h3><p>{trainer.role}</p><small>{trainer.exp}</small></div></article>)}</div>
      </section>

      <section className="cta-band"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>YOUR FIRST STEP<br/>STARTS <span className="accent">TODAY.</span></h2></div><button className="btn btn-dark" onClick={() => startJoin()}>Start Your Membership ↗</button></section>

      <section className="section contact-section" id="contact"><div><div className="eyebrow">COME SAY HELLO</div><h2>LET’S GET<br/><span className="accent">MOVING.</span></h2><p>Visit us for a tour, meet the coaches and find the right plan for your goals.</p></div><div className="contact-cards"><div className="contact-card"><span>📍</span><div><b>Visit the gym</b><p>Your Gym Address, City, India</p></div></div><div className="contact-card"><span>☎</span><div><b>Call us</b><p>+91 00000 00000</p></div></div><div className="contact-card"><span>◷</span><div><b>Opening hours</b><p>Monday – Sunday · 6 AM – 10 PM</p></div></div><div className="contact-card"><span>✉</span><div><b>Email</b><p>hello@fitcoregym.com</p></div></div></div></section>
      <footer className="footer"><a className="brand" href="#home"><span className="brand-mark">F</span><span>FIT<span className="accent">CORE</span><small>GYM & FITNESS</small></span></a><p>Train hard. Stay consistent. Live stronger.</p><span>© 2026 FitCore Gym. Demo website.</span></footer>

      {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><div className="join-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setShowForm(false)}>×</button>{submitted ? <div className="success-state"><span>✓</span><h2>THANK YOU!</h2><p>Your demo enquiry has been recorded on this screen. Connect the backend to receive real enquiries.</p><button className="btn" onClick={() => setShowForm(false)}>Close</button></div> : <><div className="eyebrow">TAKE THE FIRST STEP</div><h2>LET’S GET YOU<br/><span className="accent">STARTED.</span></h2><form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}><label>Full name<input required placeholder="Enter your name"/></label><label>Phone number<input required type="tel" pattern="[0-9+ ]{8,15}" placeholder="+91"/></label><label>Interested in<select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)}><option value="">Choose an option</option>{plans.map((p) => <option key={p.name}>{p.name}</option>)}<option>Free trial</option></select></label><button className="btn form-submit" type="submit">Send Enquiry ↗</button></form></>}</div></div>}
    </main>
  );
}