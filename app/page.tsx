"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

const DEMO_GYM_ID = "210afd0e-c180-450e-b66a-e5b8855c5298";
type Plan = { id:string; name:string; price:number; duration_days:number; description:string|null; features:string[] };
type Equipment = { id:string; name:string; category:string|null; description:string|null; image_url:string|null; image_urls:string[]; usage_instructions:string|null; benefits:string|null; safety_notes:string|null };
type Trainer = { id:string; full_name:string; specialty:string|null; bio:string|null; photo_url:string|null; experience:string|null; qualifications?:string|null; languages?:string|null; availability?:string|null };
type GymClass = { id:string; name:string; description:string|null; starts_at:string; ends_at:string; capacity:number; trainer_id:string|null; trainers?:{full_name:string}|null };

export default function Home() {
  const [menuOpen,setMenuOpen]=useState(false);
  const [plans,setPlans]=useState<Plan[]>([]);
  const [equipment,setEquipment]=useState<Equipment[]>([]);
  const [trainers,setTrainers]=useState<Trainer[]>([]);
  const [classes,setClasses]=useState<GymClass[]>([]);
  const [gym,setGym]=useState<any>(null);
  const [selectedPlan,setSelectedPlan]=useState("");
  const [showForm,setShowForm]=useState(false);
  const [formName,setFormName]=useState("");
  const [formPhone,setFormPhone]=useState("");
  const [formEmail,setFormEmail]=useState("");
  const [formInterest,setFormInterest]=useState("");
  const [sending,setSending]=useState(false);
  const [submitted,setSubmitted]=useState(false);
  const [selectedEquipment,setSelectedEquipment]=useState<Equipment|null>(null);
  const [selectedTrainer,setSelectedTrainer]=useState<Trainer|null>(null);
  const [loadError,setLoadError]=useState("");

  useEffect(()=>{
    let alive=true;
    async function load(){
      const db=createClient();
      const [g,p,e,t,c]=await Promise.all([
        (db as any).from("gyms").select("id,name,phone,email,address,city,state,logo_url").eq("id",DEMO_GYM_ID).single(),
        (db as any).from("membership_plans").select("id,name,price,duration_days,description,features").eq("gym_id",DEMO_GYM_ID).eq("is_active",true).order("price"),
        (db as any).from("gym_equipment").select("id,name,category,description,image_url,image_urls,usage_instructions,benefits,safety_notes").eq("gym_id",DEMO_GYM_ID).eq("is_active",true).order("sort_order"),
        (db as any).from("trainers").select("id,full_name,specialty,bio,photo_url,experience,qualifications,languages,availability").eq("gym_id",DEMO_GYM_ID).eq("is_active",true).order("created_at"),
        (db as any).from("gym_classes").select("id,name,description,starts_at,ends_at,capacity,trainer_id,trainers(full_name)").eq("gym_id",DEMO_GYM_ID).eq("is_active",true).order("starts_at")
      ]);
      if(!alive)return;
      const err=g.error||p.error||e.error||t.error||c.error;
      if(err){setLoadError(err.message);return;}
      setGym(g.data);setPlans(p.data||[]);setEquipment(e.data||[]);setTrainers(t.data||[]);setClasses(c.data||[]);
    }
    load();return()=>{alive=false};
  },[]);

  const startJoin=(interest="")=>{setFormInterest(interest);setSelectedPlan(interest);setSubmitted(false);setShowForm(true)};
  const money=(v:number)=>"₹"+Number(v).toLocaleString("en-IN");
  const time=(v:string)=>new Date(v).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"});
  async function submitEnquiry(ev:FormEvent<HTMLFormElement>){
    ev.preventDefault();setSending(true);
    try{
      const db=createClient();
      const {error}=await (db as any).from("gym_enquiries").insert({gym_id:DEMO_GYM_ID,full_name:formName.trim(),phone:formPhone.trim(),email:formEmail.trim()||null,interested_in:formInterest||"General enquiry",source:"website",status:"new"});
      if(error)throw error;setSubmitted(true);
    }catch(err){alert(err instanceof Error?err.message:"Could not send enquiry. Please call the gym.");}
    finally{setSending(false)}
  }

  return <main>
    <div className="topline"><span>YOUR FITNESS JOURNEY STARTS HERE</span><span className="topline-right">OPEN 6 AM – 10 PM</span></div>
    <header className="header"><a className="brand" href="#home"><span className="brand-mark">F</span><span>{gym?.name||"FITCORE"}<small>GYM & FITNESS</small></span></a><button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button><nav className={menuOpen?"nav nav-open":"nav"}>{["About","Membership","Classes","Equipment","Trainers","Contact"].map(x=><a key={x} href={"#"+x.toLowerCase()} onClick={()=>setMenuOpen(false)}>{x}</a>)}<button className="btn btn-small" onClick={()=>startJoin()}>Join Now ↗</button></nav></header>
    <section className="hero" id="home"><div className="hero-copy"><div className="eyebrow"><span className="pulse"/> BUILT FOR YOUR NEXT LEVEL</div><h1>STRONGER<br/>EVERY <span className="accent">DAY.</span></h1><p>Train with purpose. Build real strength. Become the strongest version of yourself with expert coaches and a community that pushes you forward.</p><div className="hero-actions"><a className="btn" href="#plans">Explore Membership ↗</a><a className="text-link" href="#classes">Explore classes ↓</a></div><div className="hero-stats"><div><b>{trainers.length}+</b><span>Expert trainers</span></div><div><b>{classes.length}+</b><span>Available classes</span></div><div><b>{equipment.length}+</b><span>Equipment items</span></div></div></div><div className="hero-visual"><div className="hero-image"><div className="image-overlay"/><div className="hero-stamp"><b>NO</b><span>EXCUSES</span></div><div className="hero-caption"><span>01 / TRAIN HARD</span><b>MAKE IT COUNT.</b></div></div><div className="vertical-note">DISCIPLINE · CONSISTENCY · RESULTS</div></div></section>
    <section className="trust-strip"><span>✦ PERSONAL TRAINING</span><span>✦ MODERN EQUIPMENT</span><span>✦ EXPERT COACHES</span><span>✦ REAL RESULTS</span></section>
    <section className="section about-section" id="about"><div className="section-head"><div><div className="eyebrow">WHY {gym?.name?.toUpperCase()||"FITCORE"}</div><h2>MORE THAN A GYM.<br/><span className="muted">A BETTER YOU.</span></h2></div><p>Everything you need to stay consistent, get stronger and feel better — all under one roof.</p></div><div className="feature-grid"><article className="feature-card"><span className="feature-icon">🏋️</span><h3>Premium Equipment</h3><p>Train with quality strength and cardio equipment.</p></article><article className="feature-card"><span className="feature-icon">🎯</span><h3>Personal Coaching</h3><p>Get a plan that matches your goals and ability.</p></article><article className="feature-card"><span className="feature-icon">🤝</span><h3>Supportive Community</h3><p>Stay motivated with people who move forward together.</p></article><article className="feature-card"><span className="feature-icon">📈</span><h3>Track Your Progress</h3><p>Build healthy habits and celebrate every milestone.</p></article></div></section>
    <section className="section plans-section" id="plans"><div className="section-head"><div><div className="eyebrow">MEMBERSHIP PLANS</div><h2>INVEST IN <span className="accent">YOURSELF.</span></h2></div><p>Choose a plan that fits your goals. No pressure — just progress.</p></div><div className="plans-grid">{plans.map((p,i)=><article className={selectedPlan===p.name?"plan-card selected":"plan-card"} key={p.id} onClick={()=>setSelectedPlan(p.name)}><div className="plan-tag">{i===0?"FLEXIBLE":i===1?"POPULAR":i===2?"BEST VALUE":"SAVE MORE"}</div><h3>{p.name}</h3><div className="price">{money(p.price)}<small>/ {p.duration_days} days</small></div><ul>{(p.features||[]).map((f,j)=><li key={j}>✓ {f}</li>)}</ul><button className="btn btn-outline" onClick={ev=>{ev.stopPropagation();startJoin(p.name)}}>Choose Plan ↗</button></article>)}</div>{!plans.length&&<p className="empty-state">Membership plans will appear here when added by the gym.</p>}</section>
    <section className="section classes-section" id="classes"><div className="section-head"><div><div className="eyebrow">TRAIN YOUR WAY</div><h2>FIND YOUR <span className="accent">SESSION.</span></h2></div><p>Explore the live class schedule managed by your gym.</p></div><div className="classes-grid">{classes.map(item=><article className="class-card class-card-large" key={item.id}><div className="class-card-top"><div className="class-icon">🏋️</div><span className="class-time">{time(item.starts_at)}</span></div><h3>{item.name}</h3><p>{item.trainers?.full_name?"Coach "+item.trainers.full_name:"Gym coach"} · {item.capacity} spots</p><p>{item.description}</p><div className="class-card-bottom"><span>{time(item.starts_at)} – {time(item.ends_at)}</span><button className="plain-link" onClick={()=>startJoin("Class: "+item.name)}>Book class ↗</button></div></article>)}</div>{!classes.length&&<p className="empty-state">Class schedule will appear here when the gym adds classes.</p>}</section>
    <section className="section equipment-section" id="equipment"><div className="section-head"><div><div className="eyebrow">TRAIN WITH THE RIGHT TOOLS</div><h2>OUR GYM <span className="accent">EQUIPMENT.</span></h2></div><p>Tap any equipment to see photos, benefits and instructions for safe use.</p></div><div className="equipment-grid">{equipment.map(item=><button type="button" className="equipment-card equipment-click-card" key={item.id} onClick={()=>setSelectedEquipment(item)}><div className="equipment-photo" style={{backgroundImage:item.image_url?'url("'+item.image_url+'")':undefined}}><span>{item.category||"GYM EQUIPMENT"}</span></div><div className="equipment-info"><h3>{item.name}</h3><p>{item.description}</p><b className="view-details">View details ↗</b></div></button>)}</div>{!equipment.length&&<p className="empty-state">Equipment will appear here when added by the gym.</p>}</section>
    <section className="section trainers-section" id="trainers"><div className="section-head"><div><div className="eyebrow">MEET YOUR COACHES</div><h2>EXPERTS WHO <span className="accent">CARE.</span></h2></div><p>Tap a trainer to see their full profile, experience and qualifications.</p></div><div className="trainers-grid trainers-grid-large">{trainers.map(tr=><button type="button" className="trainer-profile-card" key={tr.id} onClick={()=>setSelectedTrainer(tr)}><div className="trainer-photo-wrap">{tr.photo_url?<img src={tr.photo_url} alt={tr.full_name}/>:<div className="trainer-photo-fallback">FITCORE</div>}</div><div className="trainer-profile-info"><h3>{tr.full_name}</h3><p>{tr.specialty||"Fitness Trainer"}</p><small>{tr.experience||"Experience not added"}</small><span>View profile ↗</span></div></button>)}</div>{!trainers.length&&<p className="empty-state">Trainer profiles will appear here when added by the gym.</p>}</section>
    <section className="cta-band"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>YOUR FIRST STEP<br/>STARTS <span className="accent">TODAY.</span></h2></div><button className="btn btn-dark" onClick={()=>startJoin()}>Start Your Membership ↗</button></section>
    <section className="section contact-section" id="contact"><div><div className="eyebrow">COME SAY HELLO</div><h2>LET’S GET<br/><span className="accent">MOVING.</span></h2><p>Visit us for a tour, meet the coaches and find the right plan for your goals.</p></div><div className="contact-cards"><div className="contact-card"><span>📍</span><div><b>Visit the gym</b><p>{[gym?.address,gym?.city,gym?.state].filter(Boolean).join(", ")||"Gym address to be updated by owner"}</p></div></div><div className="contact-card"><span>☎</span><div><b>Call us</b><p>{gym?.phone||"Phone to be updated by owner"}</p></div></div><div className="contact-card"><span>✉</span><div><b>Email</b><p>{gym?.email||"Email to be updated by owner"}</p></div></div><div className="contact-card"><span>◷</span><div><b>Opening hours</b><p>Opening hours can be updated by the owner.</p></div></div></div></section>
    <footer className="footer"><a className="brand" href="#home"><span className="brand-mark">F</span><span>{gym?.name||"FITCORE"}<small>GYM & FITNESS</small></span></a><p>Train hard. Stay consistent. Live stronger.</p><span>© 2026 {gym?.name||"FitCore Gym"}.</span></footer>
    {selectedEquipment&&<div className="modal-backdrop" onClick={()=>setSelectedEquipment(null)}><div className="detail-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelectedEquipment(null)}>×</button><div className="detail-gallery">{[selectedEquipment.image_url,...(selectedEquipment.image_urls||[])].filter(Boolean).map((src,i)=><img key={i} src={src as string} alt={selectedEquipment.name+" photo "+(i+1)}/>)}</div><div className="eyebrow">{selectedEquipment.category||"GYM EQUIPMENT"}</div><h2>{selectedEquipment.name}</h2><p>{selectedEquipment.description}</p><h3>How to use</h3><p>{selectedEquipment.usage_instructions||"Ask a qualified trainer to demonstrate correct setup and technique."}</p><h3>Benefits</h3><p>{selectedEquipment.benefits||"Supports your gym training programme."}</p><h3>Safety notes</h3><p>{selectedEquipment.safety_notes||"Start with a manageable load and ask a trainer if unsure."}</p></div></div>}
    {selectedTrainer&&<div className="modal-backdrop" onClick={()=>setSelectedTrainer(null)}><div className="detail-modal trainer-detail-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelectedTrainer(null)}>×</button>{selectedTrainer.photo_url&&<img className="trainer-detail-photo" src={selectedTrainer.photo_url} alt={selectedTrainer.full_name}/>}<div className="eyebrow">MEET YOUR COACH</div><h2>{selectedTrainer.full_name}</h2><h3>{selectedTrainer.specialty||"Fitness Trainer"}</h3><b>{selectedTrainer.experience}</b><p>{selectedTrainer.bio||"Profile details will be updated by the gym owner."}</p>{selectedTrainer.qualifications&&<p><b>Qualifications:</b> {selectedTrainer.qualifications}</p>}{selectedTrainer.languages&&<p><b>Languages:</b> {selectedTrainer.languages}</p>}{selectedTrainer.availability&&<p><b>Availability:</b> {selectedTrainer.availability}</p>}<button className="btn" onClick={()=>{setSelectedTrainer(null);startJoin("Personal training")}}>Contact trainer ↗</button></div></div>}
    {showForm&&<div className="modal-backdrop" onClick={()=>setShowForm(false)}><div className="join-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowForm(false)}>×</button>{submitted?<div className="success-state"><span>✓</span><h2>THANK YOU!</h2><p>Your enquiry has been sent to the gym.</p><button className="btn" onClick={()=>setShowForm(false)}>Close</button></div>:<><div className="eyebrow">TAKE THE FIRST STEP</div><h2>LET’S GET YOU<br/><span className="accent">STARTED.</span></h2><form onSubmit={submitEnquiry}><label>Full name<input required value={formName} onChange={e=>setFormName(e.target.value)} placeholder="Enter your name"/></label><label>Phone number<input required value={formPhone} onChange={e=>setFormPhone(e.target.value)} type="tel" placeholder="+91"/></label><label>Email (optional)<input type="email" value={formEmail} onChange={e=>setFormEmail(e.target.value)} placeholder="you@example.com"/></label><label>Interested in<select value={formInterest} onChange={e=>setFormInterest(e.target.value)}><option value="">General enquiry</option>{plans.map(p=><option key={p.id} value={p.name}>{p.name}</option>)}{classes.map(c=><option key={c.id} value={"Class: "+c.name}>{c.name}</option>)}<option value="Personal training">Personal training</option></select></label><button className="btn form-submit" disabled={sending}>{sending?"Sending...":"Send Enquiry ↗"}</button></form></>}</div></div>}
    {loadError&&<div className="admin-error">Some live content could not load: {loadError}</div>}
  </main>;
}
