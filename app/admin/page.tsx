"use client";

import { useEffect,useState,type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import "./admin.css";

type Row={id:string;[key:string]:any};
const nav=["Overview","Website Content","Equipment","Trainers","Classes & Bookings","Membership Plans"];
const emptyEquipment={name:"",category:"",description:"",image_url:"",image_urls:"",usage_instructions:"",benefits:"",safety_notes:""};
const emptyTrainer={full_name:"",specialty:"",experience:"",photo_url:"",bio:"",qualifications:"",languages:"",availability:""};
const emptyClass={name:"",description:"",starts_at:"",ends_at:"",capacity:"20",trainer_id:""};
const emptyPlan={name:"",price:"",duration_days:"30",description:"",features:""};

export default function AdminPage(){
 const router=useRouter();
 const [active,setActive]=useState("Overview");
 const [gymId,setGymId]=useState("");
 const [gymName,setGymName]=useState("Gym Admin");
 const [email,setEmail]=useState("");
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [busy,setBusy]=useState(false);
 const [equipment,setEquipment]=useState<Row[]>([]);
 const [trainers,setTrainers]=useState<Row[]>([]);
 const [classes,setClasses]=useState<Row[]>([]);
 const [plans,setPlans]=useState<Row[]>([]);
 const [siteContent,setSiteContent]=useState<any>({});\n const [gymProfile,setGymProfile]=useState<any>({name:"",phone:"",email:"",address:"",city:"",state:"",logo_url:""});
 const [equipmentForm,setEquipmentForm]=useState<any>(emptyEquipment);
 const [trainerForm,setTrainerForm]=useState<any>(emptyTrainer);
 const [classForm,setClassForm]=useState<any>(emptyClass);
 const [planForm,setPlanForm]=useState<any>(emptyPlan);
 const [equipmentId,setEquipmentId]=useState("");
 const [trainerId,setTrainerId]=useState("");
 const [classId,setClassId]=useState("");
 const [planId,setPlanId]=useState("");
 const [equipmentFile,setEquipmentFile]=useState<File|null>(null);
 const [equipmentGalleryFiles,setEquipmentGalleryFiles]=useState<File[]>([]);
 const [trainerFile,setTrainerFile]=useState<File|null>(null);
 const [logoFile,setLogoFile]=useState<File|null>(null);
 const [heroFile,setHeroFile]=useState<File|null>(null);
 const [galleryFiles,setGalleryFiles]=useState<File[]>([]);

 async function loadAll(id:string){
  const db=createClient();
  const [e,t,c,p,content]=await Promise.all([
   (db as any).from("gym_equipment").select("*").eq("gym_id",id).order("created_at",{ascending:false}),
   (db as any).from("trainers").select("*").eq("gym_id",id).order("created_at",{ascending:false}),
   (db as any).from("gym_classes").select("*").eq("gym_id",id).order("starts_at"),
   (db as any).from("membership_plans").select("*").eq("gym_id",id).order("price"),
   (db as any).from("gym_site_content").select("content").eq("gym_id",id).maybeSingle()
  ]);
  for(const x of [e,t,c,p,content])if(x.error)throw x.error;
  setEquipment(e.data||[]);setTrainers(t.data||[]);setClasses(c.data||[]);setPlans(p.data||[]);setSiteContent({...((content.data?.content)||{}),features_json:JSON.stringify(content.data?.content?.features||[],null,2),trust_items_text:(content.data?.content?.trust_items||[]).join("\n"),gallery_json:JSON.stringify(content.data?.content?.gallery||[],null,2),reviews_json:JSON.stringify(content.data?.content?.reviews||[],null,2),stats_json:JSON.stringify(content.data?.content?.stats||[],null,2)});
 }
 useEffect(()=>{let live=true;(async()=>{try{
  const db=createClient();const {data:{user}}=await db.auth.getUser();if(!user){router.replace("/admin/login");return}
  const {data:staff,error:se}=await db.from("gym_staff").select("gym_id,role").eq("user_id",user.id).limit(1).maybeSingle();if(se)throw se;if(!staff){await db.auth.signOut();router.replace("/admin/login");return}
  const id=(staff as any).gym_id;const {data:g,error:ge}=await db.from("gyms").select("name,phone,email,address,city,state,logo_url").eq("id",id).single();if(ge)throw ge;
  if(!live)return;setGymId(id);setGymName((g as any)?.name||"Gym Admin");setGymProfile(g||{});setEmail(user.email||"");await loadAll(id);
 }catch(e){if(live)setError(e instanceof Error?e.message:"Could not load admin data")} })();return()=>{live=false}},[router]);
 async function upload(file:File|null,folder:string){
  if(!file)return null;
  const db=createClient();const safe=file.name.replace(/[^a-zA-Z0-9.-]/g,"-");const path=gymId+"/"+folder+"/"+Date.now()+"-"+safe;
  const {error:e}=await db.storage.from("gym-media").upload(path,file,{upsert:true,contentType:file.type});if(e)throw e;
  return db.storage.from("gym-media").getPublicUrl(path).data.publicUrl;
 }
 function msg(s:string){setNotice(s);setTimeout(()=>setNotice(""),3500)}
 async function saveEquipment(ev:FormEvent){ev.preventDefault();setBusy(true);setError("");try{
  const db=createClient();const photo=await upload(equipmentFile,"equipment");const galleryUploads=await Promise.all(equipmentGalleryFiles.map(file=>upload(file,"equipment")));const galleryUrls=[...(equipmentForm.image_urls||"").split("\n").map((x:string)=>x.trim()).filter(Boolean),...galleryUploads.filter(Boolean)];const value={...equipmentForm,gym_id:gymId,image_url:photo||equipmentForm.image_url||null,image_urls:galleryUrls};
  delete value.image_urls_text;
  const q=(db as any).from("gym_equipment");const res=equipmentId?await q.update(value).eq("id",equipmentId).eq("gym_id",gymId).select("*").single():await q.insert(value).select("*").single();if(res.error)throw res.error;
  await loadAll(gymId);setEquipmentForm(emptyEquipment);setEquipmentId("");setEquipmentFile(null);setEquipmentGalleryFiles([]);msg("Equipment saved. Website updated.");
 }catch(e){setError(e instanceof Error?e.message:"Could not save equipment")}finally{setBusy(false)}}
 async function saveTrainer(ev:FormEvent){ev.preventDefault();setBusy(true);setError("");try{
  const db=createClient();const photo=await upload(trainerFile,"trainers");const value={...trainerForm,gym_id:gymId,photo_url:photo||trainerForm.photo_url||null};
  const q=(db as any).from("trainers");const res=trainerId?await q.update(value).eq("id",trainerId).eq("gym_id",gymId).select("*").single():await q.insert(value).select("*").single();if(res.error)throw res.error;
  await loadAll(gymId);setTrainerForm(emptyTrainer);setTrainerId("");setTrainerFile(null);msg("Trainer profile saved. Website updated.");
 }catch(e){setError(e instanceof Error?e.message:"Could not save trainer")}finally{setBusy(false)}}
 async function saveClass(ev:FormEvent){ev.preventDefault();setBusy(true);setError("");try{
  const db=createClient();const value={gym_id:gymId,name:classForm.name,description:classForm.description||null,starts_at:new Date(classForm.starts_at).toISOString(),ends_at:new Date(classForm.ends_at).toISOString(),capacity:Number(classForm.capacity)||20,trainer_id:classForm.trainer_id||null,is_active:true};
  const q=(db as any).from("gym_classes");const res=classId?await q.update(value).eq("id",classId).eq("gym_id",gymId).select("*").single():await q.insert(value).select("*").single();if(res.error)throw res.error;
  await loadAll(gymId);setClassForm(emptyClass);setClassId("");msg("Class saved.");
 }catch(e){setError(e instanceof Error?e.message:"Could not save class")}finally{setBusy(false)}}
 async function savePlan(ev:FormEvent){ev.preventDefault();setBusy(true);setError("");try{
  const db=createClient();const value={gym_id:gymId,name:planForm.name,price:Number(planForm.price),duration_days:Number(planForm.duration_days),description:planForm.description||null,features:planForm.features.split("\n").map((x:string)=>x.trim()).filter(Boolean),is_active:true};
  const q=(db as any).from("membership_plans");const res=planId?await q.update(value).eq("id",planId).eq("gym_id",gymId).select("*").single():await q.insert(value).select("*").single();if(res.error)throw res.error;
  await loadAll(gymId);setPlanForm(emptyPlan);setPlanId("");msg("Membership plan saved.");
 }catch(e){setError(e instanceof Error?e.message:"Could not save plan")}finally{setBusy(false)}}
 async function saveSiteContent(ev:FormEvent){ev.preventDefault();setBusy(true);setError("");try{
  const db=createClient();
  const logo=await upload(logoFile,"branding");
  const hero=await upload(heroFile,"branding");
  const galleryUploads=await Promise.all(galleryFiles.map(file=>upload(file,"gallery")));
  const gallery=[...JSON.parse(siteContent.gallery_json||"[]"),...galleryUploads.filter(Boolean).map((url:any)=>({url,caption:"Gym gallery"}))];
  const content={...siteContent,hero_image_url:hero||siteContent.hero_image_url,features:JSON.parse(siteContent.features_json||"[]"),trust_items:(siteContent.trust_items_text||"").split("\n").map((x:string)=>x.trim()).filter(Boolean),gallery,reviews:JSON.parse(siteContent.reviews_json||"[]"),stats:JSON.parse(siteContent.stats_json||"[]")};
  delete content.features_json;delete content.trust_items_text;delete content.gallery_json;delete content.reviews_json;delete content.stats_json;
  const profile={...gymProfile,logo_url:logo||gymProfile.logo_url};
  const {error:profileError}=await (db as any).from("gyms").update(profile).eq("id",gymId);if(profileError)throw profileError;
  const {error:e}=await (db as any).from("gym_site_content").upsert({gym_id:gymId,content,updated_at:new Date().toISOString()},{onConflict:"gym_id"});if(e)throw e;
  setGymProfile(profile);setSiteContent({...siteContent,hero_image_url:content.hero_image_url,gallery_json:JSON.stringify(gallery,null,2)});setGymName(profile.name||gymName);setLogoFile(null);setHeroFile(null);setGalleryFiles([]);msg("Website content, images and gym profile saved.");
 }catch(e){setError(e instanceof Error?e.message:"Could not save website content")}finally{setBusy(false)}}
 async function toggle(table:string,row:Row){const db=createClient();const {error:e}=await (db as any).from(table).update({is_active:!row.is_active}).eq("id",row.id).eq("gym_id",gymId);if(e){setError(e.message);return}await loadAll(gymId)}
 async function remove(table:string,row:Row){if(!window.confirm("Delete this item?"))return;const db=createClient();const {error:e}=await (db as any).from(table).delete().eq("id",row.id).eq("gym_id",gymId);if(e){setError(e.message);return}await loadAll(gymId)}
 async function signOut(){const db=createClient();await db.auth.signOut();router.replace("/admin/login")}
 const field=(label:string,key:string,form:any,set:any,placeholder="",type="text")=><label>{label}<input type={type} value={form[key]??""} placeholder={placeholder} onChange={e=>set({...form,[key]:e.target.value})}/></label>;
 const area=(label:string,key:string,form:any,set:any,placeholder="")=><label>{label}<textarea value={form[key]??""} placeholder={placeholder} onChange={e=>set({...form,[key]:e.target.value})}/></label>;
 const editEquipment=(x:Row)=>{setEquipmentId(x.id);setEquipmentForm({...x,image_urls:(x.image_urls||[]).join("\n")});setEquipmentFile(null)};
 const editTrainer=(x:Row)=>{setTrainerId(x.id);setTrainerForm({...x});setTrainerFile(null)};
 const editClass=(x:Row)=>{setClassId(x.id);setClassForm({...x,starts_at:x.starts_at?.slice(0,16),ends_at:x.ends_at?.slice(0,16)})};
 const editPlan=(x:Row)=>{setPlanId(x.id);setPlanForm({...x,features:(x.features||[]).join("\n")})};
 const logoutLabel=<button className="signout-button" onClick={signOut}>Sign out</button>;
 return <main className="admin-shell"><aside className="admin-sidebar"><a className="brand" href="/"><span className="brand-mark">F</span><span>{gymName}<small>GYM ADMIN</small></span></a><div className="admin-label">MANAGEMENT</div>{nav.map(n=><button key={n} className={active===n?"side-link selected":"side-link"} onClick={()=>setActive(n)}>{n}</button>)}<a href="/" className="back-site">← View Website</a></aside><section className="admin-main"><header className="admin-top"><div><span className="admin-label">{gymName.toUpperCase()} / ADMIN</span><h1>{active}</h1></div><div className="admin-user"><span>👤</span><div><b>{email}</b><small>Signed in · {logoutLabel}</small></div></div></header><div className="admin-notice">Live Supabase data · {gymId||"Loading gym..."}</div>{error&&<div className="admin-error">{error}</div>}{notice&&<div className="admin-notice">{notice}</div>}
 {active==="Overview"&&<><div className="admin-stats">{[{label:"Equipment",value:equipment.length},{label:"Trainers",value:trainers.length},{label:"Classes",value:classes.length},{label:"Membership Plans",value:plans.length}].map(x=><article className="admin-stat" key={x.label}><small>{x.label}</small><b>{x.value}</b><em>Managed from this dashboard</em></article>)}</div><div className="admin-panel"><h2>Website content management</h2><p className="equipment-admin-hint">Use Equipment, Trainers, Classes & Bookings and Membership Plans to add, edit, hide or delete content. Changes are read live from the database on the public website.</p></div></>}
 {active==="Website Content"&&<section className="admin-panel equipment-admin"><div className="panel-head"><div><h2>Website Content & Branding</h2><p className="equipment-admin-hint">Edit homepage text and contact messaging here. Equipment, trainers, classes and plans are managed in their own sections.</p></div></div><form className="equipment-admin-form" onSubmit={saveSiteContent}><h3>Gym Profile & Contact</h3>{field("Gym name","name",gymProfile,setGymProfile)}{field("Phone","phone",gymProfile,setGymProfile)}{field("Email","email",gymProfile,setGymProfile)}{field("Address","address",gymProfile,setGymProfile)}{field("City","city",gymProfile,setGymProfile)}{field("State","state",gymProfile,setGymProfile)}{field("Logo image URL","logo_url",gymProfile,setGymProfile,"https://...","url")}<label>Upload logo image<input type="file" accept="image/*" onChange={e=>setLogoFile(e.target.files?.[0]||null)}/></label><h3>Homepage Content</h3>{field("Hero eyebrow","hero_eyebrow",siteContent,setSiteContent)}{field("Hero title line 1","hero_title_line1",siteContent,setSiteContent)}{field("Hero title line 2","hero_title_line2",siteContent,setSiteContent)}{field("Hero highlighted word","hero_title_accent",siteContent,setSiteContent)}{area("Hero description","hero_description",siteContent,setSiteContent)}{field("Hero image URL","hero_image_url",siteContent,setSiteContent,"https://...","url")}<label>Upload hero image<input type="file" accept="image/*" onChange={e=>setHeroFile(e.target.files?.[0]||null)}/></label>{field("About eyebrow","about_eyebrow",siteContent,setSiteContent)}{field("About title","about_title",siteContent,setSiteContent)}{field("About muted title","about_title_muted",siteContent,setSiteContent)}{area("About description","about_description",siteContent,setSiteContent)}<h3>Why choose us cards</h3>{area("Features JSON (edit icon, title and description)","features_json",siteContent,setSiteContent,"[]")}{field("CTA eyebrow","cta_eyebrow",siteContent,setSiteContent)}{field("CTA title line 1","cta_title",siteContent,setSiteContent)}{field("CTA title line 2","cta_title_line2",siteContent,setSiteContent)}{field("CTA highlighted word","cta_accent",siteContent,setSiteContent)}{field("Contact eyebrow","contact_eyebrow",siteContent,setSiteContent)}{field("Contact title","contact_title",siteContent,setSiteContent)}{field("Contact highlighted word","contact_accent",siteContent,setSiteContent)}{area("Contact description","contact_description",siteContent,setSiteContent)}{field("Opening hours","opening_hours",siteContent,setSiteContent)}{field("Footer tagline","footer_tagline",siteContent,setSiteContent)}{area("Trust strip labels (one per line)","trust_items_text",siteContent,setSiteContent)}<h3>Gallery Photos</h3><label>Upload multiple gallery photos<input type="file" accept="image/*" multiple onChange={e=>setGalleryFiles(Array.from(e.target.files||[]))}/></label>{area("Gallery photos (optional JSON: url, caption)","gallery_json",siteContent,setSiteContent,"[{\\n  \\"url\\": \\"https://...\\", \\"caption\\": \\"Gym floor\\"\\n}]")}<h3>Customer Reviews (JSON list: name, rating, review)</h3>{area("Reviews","reviews_json",siteContent,setSiteContent,"[{\\n  \\"name\\": \\"Customer name\\", \\"rating\\": 5, \\"review\\": \\"Great gym!\\"\\n}]")}<h3>Homepage Statistics (JSON list: value, label)</h3>{area("Stats","stats_json",siteContent,setSiteContent,"[{\\n  \\"value\\": \\"1200+\\", \\"label\\": \\"Members\\"\\n}]")}<button className="equipment-add-button" disabled={busy}>{busy?"Saving...":"Save Website Content"}</button></form></section>}\n {active==="Equipment"&&<section className="admin-panel equipment-admin"><div className="panel-head"><div><h2>Equipment Library</h2><p className="equipment-admin-hint">Add unlimited equipment. Upload photos and enter instructions, benefits and safety notes. Click a card on the public site to open full details.</p></div><b>{equipment.length} items</b></div><form className="equipment-admin-form" onSubmit={saveEquipment}>{field("Equipment name *","name",equipmentForm,setEquipmentForm,"Treadmill")}{field("Category","category",equipmentForm,setEquipmentForm,"Cardio")}{field("Main image URL (optional)","image_url",equipmentForm,setEquipmentForm,"https://...","url")}<label>Upload main photo<input type="file" accept="image/*" onChange={e=>setEquipmentFile(e.target.files?.[0]||null)}/></label><label>Upload gallery photos (select multiple)<input type="file" accept="image/*" multiple onChange={e=>setEquipmentGalleryFiles(Array.from(e.target.files||[]))}/></label>{area("Extra photo URLs (one per line)","image_urls",equipmentForm,setEquipmentForm,"https://...")}{area("Short description","description",equipmentForm,setEquipmentForm)}{area("How to use","usage_instructions",equipmentForm,setEquipmentForm)}{area("Benefits","benefits",equipmentForm,setEquipmentForm)}{area("Safety notes","safety_notes",equipmentForm,setEquipmentForm)}<button className="equipment-add-button" disabled={busy}>{busy?"Saving...":equipmentId?"Update equipment":"+ Add equipment"}</button>{equipmentId&&<button type="button" onClick={()=>{setEquipmentId("");setEquipmentForm(emptyEquipment)}}>Cancel edit</button>}</form><div className="equipment-admin-list">{equipment.map(x=><article className="equipment-admin-row" key={x.id}>{x.image_url?<img src={x.image_url} alt={x.name}/>:<span className="equipment-admin-placeholder">🏋️</span>}<div><b>{x.name}</b><small>{x.category||"Equipment"} · {x.is_active?"Visible":"Hidden"}</small><p>{x.description}</p></div><button onClick={()=>editEquipment(x)}>Edit</button><button onClick={()=>toggle("gym_equipment",x)}>{x.is_active?"Hide":"Show"}</button><button className="equipment-delete" onClick={()=>remove("gym_equipment",x)}>Delete</button></article>)}</div></section>}
 {active==="Trainers"&&<section className="admin-panel equipment-admin"><div className="panel-head"><div><h2>Trainer Profiles</h2><p className="equipment-admin-hint">Upload a portrait and manage every profile field. The website profile opens when a visitor taps the trainer card.</p></div><b>{trainers.length} trainers</b></div><form className="equipment-admin-form" onSubmit={saveTrainer}>{field("Trainer name *","full_name",trainerForm,setTrainerForm,"Full name")}{field("Specialty / role","specialty",trainerForm,setTrainerForm,"Strength coach")}{field("Experience","experience",trainerForm,setTrainerForm,"8 years")}{field("Photo URL (optional)","photo_url",trainerForm,setTrainerForm,"https://...","url")}<label>Upload trainer photo<input type="file" accept="image/*" onChange={e=>setTrainerFile(e.target.files?.[0]||null)}/></label>{area("Profile biography","bio",trainerForm,setTrainerForm)}{field("Qualifications","qualifications",trainerForm,setTrainerForm)}{field("Languages","languages",trainerForm,setTrainerForm)}{field("Availability","availability",trainerForm,setTrainerForm)}<button className="equipment-add-button" disabled={busy}>{busy?"Saving...":trainerId?"Update trainer":"+ Add trainer"}</button>{trainerId&&<button type="button" onClick={()=>{setTrainerId("");setTrainerForm(emptyTrainer)}}>Cancel edit</button>}</form><div className="equipment-admin-list">{trainers.map(x=><article className="equipment-admin-row" key={x.id}>{x.photo_url?<img src={x.photo_url} alt={x.full_name}/>:<span className="equipment-admin-placeholder">👤</span>}<div><b>{x.full_name}</b><small>{x.specialty} · {x.experience} · {x.is_active?"Visible":"Hidden"}</small><p>{x.bio}</p></div><button onClick={()=>editTrainer(x)}>Edit</button><button onClick={()=>toggle("trainers",x)}>{x.is_active?"Hide":"Show"}</button><button className="equipment-delete" onClick={()=>remove("trainers",x)}>Delete</button></article>)}</div></section>}
 {active==="Classes & Bookings"&&<section className="admin-panel equipment-admin"><div className="panel-head"><div><h2>Class Schedule</h2><p className="equipment-admin-hint">Create as many classes as needed. Public class cards use this schedule.</p></div><b>{classes.length} classes</b></div><form className="equipment-admin-form" onSubmit={saveClass}>{field("Class name *","name",classForm,setClassForm,"Strength training")}{area("Description","description",classForm,setClassForm)}{field("Start date & time *","starts_at",classForm,setClassForm,"","datetime-local")}{field("End date & time *","ends_at",classForm,setClassForm,"","datetime-local")}{field("Capacity","capacity",classForm,setClassForm,"20","number")}<label>Trainer<select value={classForm.trainer_id} onChange={e=>setClassForm({...classForm,trainer_id:e.target.value})}><option value="">No trainer assigned</option>{trainers.map(t=><option key={t.id} value={t.id}>{t.full_name}</option>)}</select></label><button className="equipment-add-button" disabled={busy}>{busy?"Saving...":classId?"Update class":"+ Add class"}</button>{classId&&<button type="button" onClick={()=>{setClassId("");setClassForm(emptyClass)}}>Cancel edit</button>}</form><div className="equipment-admin-list">{classes.map(x=><article className="equipment-admin-row" key={x.id}><span className="equipment-admin-placeholder">🗓️</span><div><b>{x.name}</b><small>{new Date(x.starts_at).toLocaleString()} · {x.capacity} spots · {x.is_active?"Visible":"Hidden"}</small><p>{x.description}</p></div><button onClick={()=>editClass(x)}>Edit</button><button onClick={()=>toggle("gym_classes",x)}>{x.is_active?"Hide":"Show"}</button><button className="equipment-delete" onClick={()=>remove("gym_classes",x)}>Delete</button></article>)}</div></section>}
 {active==="Membership Plans"&&<section className="admin-panel equipment-admin"><div className="panel-head"><div><h2>Membership Plans</h2><p className="equipment-admin-hint">Edit demo prices and features or add as many plans as you want.</p></div><b>{plans.length} plans</b></div><form className="equipment-admin-form" onSubmit={savePlan}>{field("Plan name *","name",planForm,setPlanForm,"Monthly")}{field("Price (₹) *","price",planForm,setPlanForm,"1499","number")}{field("Duration (days) *","duration_days",planForm,setPlanForm,"30","number")}{area("Description","description",planForm,setPlanForm)}{area("Features (one per line)","features",planForm,setPlanForm,"Gym access\nLocker access") }<button className="equipment-add-button" disabled={busy}>{busy?"Saving...":planId?"Update plan":"+ Add plan"}</button>{planId&&<button type="button" onClick={()=>{setPlanId("");setPlanForm(emptyPlan)}}>Cancel edit</button>}</form><div className="equipment-admin-list">{plans.map(x=><article className="equipment-admin-row" key={x.id}><span className="equipment-admin-placeholder">₹</span><div><b>{x.name} · ₹{x.price}</b><small>{x.duration_days} days · {x.is_active?"Visible":"Hidden"}</small><p>{(x.features||[]).join(" · ")}</p></div><button onClick={()=>editPlan(x)}>Edit</button><button onClick={()=>toggle("membership_plans",x)}>{x.is_active?"Hide":"Show"}</button><button className="equipment-delete" onClick={()=>remove("membership_plans",x)}>Delete</button></article>)}</div></section>}
 </section></main>
}
