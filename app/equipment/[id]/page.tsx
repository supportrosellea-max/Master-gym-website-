"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Equipment = {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  image_url: string | null;
  image_urls: string[] | null;
  usage_instructions: string | null;
  benefits: string | null;
  safety_notes: string | null;
};

const DEMO_GYM_ID = "210afd0e-c180-450e-b66a-e5b8855c5298";

export default function EquipmentDetailPage() {
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<Equipment | null>(null);
  const [gymName, setGymName] = useState("FITCORE");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const db = createClient();
        const [{ data, error: itemError }, { data: gym }] = await Promise.all([
          (db as any).from("gym_equipment").select("id,name,category,description,image_url,image_urls,usage_instructions,benefits,safety_notes").eq("id", params.id).eq("gym_id", DEMO_GYM_ID).eq("is_active", true).single(),
          (db as any).from("gyms").select("name").eq("id", DEMO_GYM_ID).single()
        ]);
        if (itemError) throw itemError;
        if (!active) return;
        setItem(data as Equipment);
        if (gym?.name) setGymName(gym.name);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Could not load equipment details.");
      } finally {
        if (active) setLoading(false);
      }
    }
    if (params.id) load();
    return () => { active = false; };
  }, [params.id]);

  const photos = useMemo(() => {
    if (!item) return [];
    return Array.from(new Set([item.image_url, ...(item.image_urls || [])].filter((x): x is string => Boolean(x))));
  }, [item]);

  if (loading) return <main className="equipment-detail-page"><p className="eyebrow">LOADING EQUIPMENT</p><h1>Please wait...</h1></main>;
  if (error || !item) return <main className="equipment-detail-page"><Link className="equipment-back-link" href="/#equipment">← Back to equipment</Link><h1>Equipment not found</h1><p>{error || "This equipment may have been removed or hidden by the gym."}</p></main>;

  return (
    <main className="equipment-detail-page">
      <header className="equipment-detail-header">
        <Link className="brand" href="/"><span className="brand-mark">F</span><span>{gymName}<small>GYM & FITNESS</small></span></Link>
        <Link className="equipment-back-link" href="/#equipment">← All equipment</Link>
      </header>
      <section className="equipment-detail-hero">
        <div>
          <div className="eyebrow">{item.category || "GYM EQUIPMENT"}</div>
          <h1>{item.name}</h1>
          <p>{item.description || "Explore this equipment and learn how it supports your training."}</p>
          <a className="btn" href="/#trainers">Ask a trainer ↗</a>
        </div>
        <div className="equipment-detail-cover">
          {photos[0] ? <img src={photos[0]} alt={item.name} /> : <div className="equipment-detail-placeholder">FITCORE</div>}
        </div>
      </section>
      {photos.length > 1 && <section className="equipment-detail-gallery-section"><div className="eyebrow">PHOTO GALLERY</div><h2>SEE IT FROM <span className="accent">EVERY ANGLE.</span></h2><div className="equipment-detail-gallery">{photos.map((src, index) => <figure key={src}><img src={src} alt={item.name + " photo " + (index + 1)} /><figcaption>{item.name} · {index + 1}</figcaption></figure>)}</div></section>}
      <section className="equipment-detail-content">
        <article className="equipment-detail-copy"><div className="eyebrow">STEP BY STEP</div><h2>HOW TO <span className="accent">USE IT.</span></h2><p>{item.usage_instructions || "Ask a qualified trainer to demonstrate the correct setup, movement and technique before using this equipment."}</p></article>
        <article className="equipment-detail-copy"><div className="eyebrow">TRAIN WITH PURPOSE</div><h2>KEY <span className="accent">BENEFITS.</span></h2><p>{item.benefits || "This equipment can support your workout routine when used with correct form and a suitable training plan."}</p></article>
        <article className="equipment-detail-copy equipment-safety-copy"><div className="eyebrow">STAY SAFE</div><h2>SAFETY <span className="accent">NOTES.</span></h2><p>{item.safety_notes || "Start with a light or manageable load, check the equipment before use and ask a qualified trainer for help if unsure. Stop if you feel pain or unusual discomfort."}</p></article>
      </section>
      <section className="equipment-detail-cta"><div><div className="eyebrow">NEED A DEMONSTRATION?</div><h2>OUR TRAINERS CAN<br/><span className="accent">HELP YOU START.</span></h2></div><Link className="btn btn-dark" href="/#trainers">Meet the trainers ↗</Link></section>
    </main>
  );
}
