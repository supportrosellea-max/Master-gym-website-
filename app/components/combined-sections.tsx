"use client";

import { useState } from "react";

type Props = {
  content: any;
  trainersCount: number;
  classesCount: number;
  equipmentCount: number;
  onJoin: (interest?: string) => void;
};

const defaultFaqs = [
  { question: "Can beginners join the gym?", answer: "Yes. Contact the gym team to discuss an orientation and a training plan suited to your experience." },
  { question: "Can I book a trial session?", answer: "Use the enquiry form to ask the gym about a trial or visit before choosing a membership." },
  { question: "Do you provide personal training?", answer: "Personal training enquiries can be submitted through the Join Now form. The team will confirm coach availability." },
  { question: "How do I choose a membership plan?", answer: "Compare the active plans above and send an enquiry. The gym team can help you choose the right duration." },
];

export default function CombinedSections({ content, trainersCount, classesCount, equipmentCount, onJoin }: Props) {
  const [openFaq, setOpenFaq] = useState(0);
  const [slider, setSlider] = useState(50);
  const facilities = Array.isArray(content?.facilities) ? content.facilities : [];
  const programs = Array.isArray(content?.programs) ? content.programs : [];
  const faqs = Array.isArray(content?.faqs) && content.faqs.length ? content.faqs : defaultFaqs;
  const transformations = Array.isArray(content?.transformations) ? content.transformations.filter((x: any) => x?.before_url && x?.after_url) : [];
  const stats = [
    { value: trainersCount + "+", label: "Coaches" },
    { value: classesCount + "+", label: "Classes" },
    { value: equipmentCount + "+", label: "Equipment" },
    { value: "100%", label: "Commitment" },
  ];

  return (
    <>
      <section className="combined-stats" aria-label="Gym highlights">
        <div className="combined-stats-track">
          {[...stats, ...stats].map((item, index) => (
            <div className="combined-stat" key={item.label + index}>
              <strong>{item.value}</strong><span>{item.label}</span><i>✦</i>
            </div>
          ))}
        </div>
      </section>

      {programs.length > 0 && (
        <section className="section combined-programs" id="programs">
          <div className="section-head"><div><div className="eyebrow">TRAIN YOUR WAY</div><h2>PROGRAMS BUILT <span className="accent">FOR YOU.</span></h2></div><p>Explore training options and enquire about the sessions that match your goals.</p></div>
          <div className="combined-program-grid">
            {programs.map((item: any, index: number) => (
              <button className="combined-program-card" key={item.title || index} onClick={() => onJoin("Program: " + (item.title || "Training"))}>
                {item.image_url && <img src={item.image_url} alt={item.title || "Training program"} loading="lazy" />}
                <span className="combined-program-number">0{index + 1}</span>
                <div><small>{item.category || "FITNESS PROGRAM"}</small><h3>{item.title || "Training program"}</h3><p>{item.description || ""}</p><b>Enquire now ↗</b></div>
              </button>
            ))}
          </div>
        </section>
      )}

      {facilities.length > 0 && (
        <section className="section combined-facilities" id="facilities">
          <div className="section-head"><div><div className="eyebrow">THE TRAINING SPACE</div><h2>FACILITIES THAT <span className="accent">MOVE YOU.</span></h2></div><p>Gym facilities and amenities managed by the owner.</p></div>
          <div className="combined-facility-grid">
            {facilities.map((item: any, index: number) => <article className="combined-facility-card" key={item.title || index}><span>{item.icon || "✦"}</span><div><h3>{item.title || "Gym facility"}</h3><p>{item.description || item.desc || ""}</p></div></article>)}
          </div>
        </section>
      )}

      {transformations.length > 0 && (
        <section className="section combined-transformations" id="transformations">
          <div className="section-head"><div><div className="eyebrow">MEMBER PROGRESS</div><h2>PROGRESS YOU CAN <span className="accent">FEEL.</span></h2></div><p>Transformation photos published by the gym.</p></div>
          <div className="combined-transformation-card">
            <div className="combined-transformation-image">
              <img className="combined-after" src={transformations[0].after_url} alt="After transformation" />
              <div className="combined-before-wrap" style={{ width: slider + "%" }}><img src={transformations[0].before_url} alt="Before transformation" /></div>
              <span className="combined-before-label">BEFORE</span><span className="combined-after-label">AFTER</span>
              <input aria-label="Compare before and after photos" type="range" min="0" max="100" value={slider} onChange={e => setSlider(Number(e.target.value))} />
            </div>
            <div className="combined-transformation-caption"><h3>{transformations[0].name || "Member transformation"}</h3><p>{transformations[0].caption || transformations[0].result || "A member progress story."}</p></div>
          </div>
        </section>
      )}

      <section className="section combined-faq" id="faq">
        <div className="section-head"><div><div className="eyebrow">NEED TO KNOW</div><h2>FREQUENTLY ASKED <span className="accent">QUESTIONS.</span></h2></div><p>Quick answers about membership, coaching and getting started.</p></div>
        <div className="combined-faq-list">
          {faqs.map((faq: any, index: number) => {
            const isOpen = openFaq === index;
            return <article className={isOpen ? "combined-faq-item is-open" : "combined-faq-item"} key={faq.question || index}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? -1 : index)}><span>{faq.question || "Gym question"}</span><b>{isOpen ? "−" : "+"}</b></button>
              {isOpen && <p>{faq.answer || faq.description || ""}</p>}
            </article>;
          })}
        </div>
      </section>

      <section className="combined-trial-band">
        <div><div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h2>READY TO PUT IN <span className="accent">THE WORK?</span></h2><p>Send an enquiry and the gym team will help you take the next step.</p></div>
        <button className="btn" onClick={() => onJoin("Free trial / gym visit")}>Book a Free Trial ↗</button>
      </section>
    </>
  );
}
