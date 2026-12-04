"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import pageStyles from "@/app/page.module.css";
import styles from "./setup-story.module.css";

const steps = [
  { title: "Add your services", description: "What you offer, the price, and the duration.", panel: "Services", summary: "A Discovery call is added with a duration of 30 minutes and a price of $50." },
  { title: "Choose your hours", description: "Your working week and time away.", panel: "Availability", summary: "Working hours are set from 9 AM to 5 PM, Monday through Friday." },
  { title: "Share your page", description: "One link for wherever clients find you.", panel: "Booking page", summary: "Forma Studio’s page is published and its booking link is ready to share." },
];

function ServiceDemo({ done }: { done: boolean }) {
  return <div className={styles.serviceForm}>
    <label className="field">Service name<input className="input" readOnly value="Discovery call" tabIndex={-1} /></label>
    <div className={styles.pair}><label className="field">Duration (minutes)<input className="input" readOnly value="30" tabIndex={-1} /></label><label className="field">Price (optional)<input className="input" readOnly value="50" tabIndex={-1} /></label></div>
    <button type="button" className={"button " + styles.commit} tabIndex={-1}>{done && <Check size={13} />}{done ? "Service added" : "Add service"}</button>
  </div>;
}

function HoursDemo({ done }: { done: boolean }) {
  return <div className={styles.hours}>
    <div className={styles.hoursLabels}><span>Weekly hours</span><span>Opens</span><span>Closes</span></div>
    {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, index) => <div className={styles.hoursRow} key={day} style={{ "--row-delay": index * 65 + "ms" } as CSSProperties}>
      <label><input type="checkbox" checked={done} readOnly tabIndex={-1} />{day}</label><input className="input" value="09:00" readOnly tabIndex={-1} aria-label={day + " opens"} /><input className="input" value="17:00" readOnly tabIndex={-1} aria-label={day + " closes"} />
    </div>)}
  </div>;
}

function ShareDemo({ done }: { done: boolean }) {
  return <div className={styles.sharing}>
    <div className={styles.business}><span className={styles.avatar}>fs</span><div><h4>Forma Studio</h4><p>Design &amp; strategy</p></div><span className="status-pill">Published</span></div>
    <code className={styles.bookingLink}>/book/forma-studio</code>
    <div className={styles.shareActions}><button type="button" className={"button " + styles.commit} tabIndex={-1}>{done ? <Check size={13} /> : <Copy size={13} />}{done ? "Link copied" : "Copy link"}</button><button type="button" className="button button-secondary" tabIndex={-1}>Preview page</button></div>
  </div>;
}

export function SetupStory({ backdrop }: { backdrop: ReactNode }) {
  const [{ active, done, animate }, setView] = useState({ active: 0, done: true, animate: false });
  const story = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const element = scene.current;
    const section = story.current;
    if (!element || !section) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let directNavigation = window.location.hash === "#getting-started";
    function update() {
      frame = 0;
      if (preference.matches || directNavigation) return;
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && section!.contains(focused) && focused.matches(":focus-visible")) return;
      const rect = element!.getBoundingClientRect();
      const height = window.innerHeight;
      if (rect.bottom < 64 || rect.top > height) return;
      const progress = Math.max(0, Math.min(.99999, (height * .62 - rect.top) / (height * .5)));
      const position = progress * steps.length;
      const nextActive = Math.floor(position);
      const nextDone = position - nextActive >= .42 || progress > .99;
      setView(previous => previous.active === nextActive && previous.done === nextDone && previous.animate
        ? previous : { active: nextActive, done: nextDone, animate: true });
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    function changePreference() {
      if (preference.matches) {
        cancelAnimationFrame(frame); frame = 0;
        setView(previous => ({ ...previous, done: true, animate: false }));
      } else schedule();
    }
    function changeHash() {
      directNavigation = window.location.hash === "#getting-started";
      if (directNavigation) setView({ active: 0, done: true, animate: false });
      else schedule();
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", changeHash);
    preference.addEventListener("change", changePreference);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", changeHash);
      preference.removeEventListener("change", changePreference);
    };
  }, []);

  function select(index: number, withMotion: boolean) {
    setView({ active: index, done: true, animate: withMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % steps.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + steps.length - 1) % steps.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = steps.length - 1;
    else return;
    event.preventDefault(); select(next, false); tabs.current[next]?.focus();
  }

  return <section ref={story} id="getting-started" className={styles.story} aria-labelledby="setup-heading" data-animate={animate ? "true" : undefined}>
    <div className={styles.copy} data-reveal-group>
      <h2 id="setup-heading" className={pageStyles.sectionHeading}>Set up. Share.<br />Start getting booked.</h2>
      <div className={styles.steps} role="tablist" aria-label="Booking page setup">
        {steps.map((step, index) => <button key={step.title} ref={element => { tabs.current[index] = element; }} type="button" role="tab" id={"setup-tab-" + index} aria-selected={active === index} aria-controls="setup-product-panel" aria-label={step.title} tabIndex={active === index ? 0 : -1} onClick={event => select(index, event.detail > 0)} onKeyDown={event => navigate(event, index)}>
          <span className={styles.number} aria-hidden="true">{index + 1}</span><span className={styles.stepText}><span className={styles.stepTitle}>{step.title}</span><span className={styles.description}>{step.description}</span></span>
        </button>)}
      </div>
      <p className={styles.mobileDescription}>{steps[active].description}</p>
    </div>
    <div ref={scene} className={pageStyles.scene + " " + styles.scene} data-reveal="right" data-motion-scene="setup" data-animate={animate ? "true" : undefined} data-phase={done ? "done" : "start"} data-setup-step={active}>
      {backdrop}
      <div id="setup-product-panel" role="tabpanel" aria-labelledby={"setup-tab-" + active} tabIndex={0} className={styles.productPanel} data-scene-product>
        <span className={styles.srOnly}>{steps[active].summary}</span>
        <div className={styles.productContents}>
          {steps.map((step, index) => <div key={step.title} className={styles.productView} data-visible={active === index ? "true" : undefined} data-position={index < active ? "before" : index > active ? "after" : "current"} aria-hidden="true" inert>
            <div className={styles.productHeader}><h3>{step.panel}</h3><span className={styles.account}>fs</span></div>
            <div className={styles.productBody}>{index === 0 ? <ServiceDemo done={active === 0 && done} /> : index === 1 ? <HoursDemo done={active === 1 && done} /> : <ShareDemo done={active === 2 && done} />}</div>
          </div>)}
        </div>
      </div>
    </div>
  </section>;
}
