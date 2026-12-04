import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Plus, ListChecks, CalendarPlus, RefreshCw } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Brand } from "@/components/brand";
import styles from "@/app/page.module.css";
import { HeroProduct } from "./hero-product";
import { MotionSurface } from "./motion-surface";
import { SetupStory } from "./setup-story";
import { VersionLinks } from "@/components/versions/version-links";

const questions = [
  ["Do clients need an account?", "No. Clients choose a service and time, then leave their name and email to confirm. A phone number and notes are optional."],
  ["How are available times calculated?", "Slotly checks your weekly working hours, blocked periods, and existing appointments against the duration of the selected service."],
  ["Can I manage bookings taken by phone?", "Yes. Add a manual appointment to keep it alongside online bookings. You can also reschedule, cancel, mark completed, or record a no-show."],
  ["Can I pause my booking page?", "Yes. Unpublish your page to stop accepting new online bookings. Publish it again whenever you’re ready."],
  ["Can clients pay online?", "Online payments aren’t available yet. Show your prices on the booking page and arrange payment directly with your client."],
];

function SlotBackdrop({ id }: { id: string }) {
  return <svg className={styles.slotBackdrop} viewBox="0 0 1200 700" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id={id} width="204" height="430" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><rect x="10" y="60" width="44" height="230" rx="22" fill="white" /><rect x="76" y="0" width="44" height="230" rx="22" fill="white" /><rect x="142" y="110" width="44" height="230" rx="22" fill="white" /></pattern></defs><rect width="1200" height="700" fill={`url(#${id})`} /></svg>;
}

export function MarketingHome({ basePath = "/" }: { basePath?: string }) {
  return <MotionSurface>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <SiteHeader basePath={basePath} />
    <main id="main-content">
      <section className={styles.hero}>
        <h1><span className={styles.heroLine}><span className={styles.heroWords}>A better way</span></span><span className={styles.heroLine}><span className={styles.heroWords}>to get <em>booked.</em></span></span></h1>
        <p>Let clients book your services online.<br />Keep your schedule in one place.</p>
        <div className={styles.actions}><Link href="/signup" className="button">Get started <ArrowRight size={16} aria-hidden="true" /></Link><a href="#product" className="button button-secondary">Explore Slotly</a></div>
      </section>

      <section id="product" aria-label="Slotly booking illustration" className={styles.productSection}><div className={`${styles.scene} ${styles.heroScene}`} data-motion-scene="hero"><SlotBackdrop id="hero-slots" /><div className={styles.sceneGlow} /><HeroProduct /></div></section>

      <section id="availability" className={styles.featureSection}>
        <div className={styles.featureCopy} data-reveal-group><h2 className={styles.sectionHeading}>Set your hours.<br />We’ll find the openings.</h2><p>Clients see available times for the service they choose. Slotly works around your hours, time off, and existing bookings.</p><Link href="/signup" className={styles.textLink}>Set up your schedule <ArrowRight size={15} aria-hidden="true" /></Link></div>
        <div className={`${styles.scene} ${styles.availabilityScene}`} data-reveal="right" data-motion-scene="availability"><SlotBackdrop id="availability-slots" /><div className={styles.timeShell} data-scene-product><Image src="/product/available-times.png" alt="Open appointment times on Slotly, with 09:00 selected." width={1110} height={959} sizes="(max-width:700px) 85vw, 470px" /></div></div>
      </section>

      <section id="workspace" className={styles.workspace}>
        <div className={styles.workspaceHeading} data-reveal-group><span className={styles.label}>Your workspace</span><h2 className={styles.sectionHeading}>Keep the whole day<br />in view.</h2></div>
        <div className={styles.workspaceFeatures} data-reveal-group><article><CalendarDays size={22} strokeWidth={1.5} /><h3>Plan ahead</h3><p>See appointments in a calendar or list.</p></article><article><RefreshCw size={22} strokeWidth={1.5} /><h3>Change the plan</h3><p>Reschedule, cancel, or mark completed.</p></article><article><CalendarPlus size={22} strokeWidth={1.5} /><h3>Add a booking</h3><p>Include the ones taken over the phone.</p></article><article><ListChecks size={22} strokeWidth={1.5} /><h3>Edit your services</h3><p>Update prices, durations, and availability.</p></article></div>
      </section>

      <section className={styles.clientSection}>
        <div className={`${styles.scene} ${styles.detailsScene}`} data-reveal="left" data-motion-scene="details"><SlotBackdrop id="details-slots" /><div className={styles.detailsShell} data-scene-product><Image src="/product/client-details.png" alt="Slotly’s contact form, with name, email, optional phone number, and notes." width={1110} height={519} sizes="(max-width:700px) 85vw, 500px" /></div></div>
        <div className={styles.featureCopy} data-reveal-group><h2 className={styles.sectionHeading}>Easy to book.<br />Easy to prepare for.</h2><p>Clients book without an account. You get their contact details and notes before they arrive.</p><Link href="/signup" className={styles.textLink}>Create your booking page <ArrowRight size={15} aria-hidden="true" /></Link></div>
      </section>

      <SetupStory backdrop={<SlotBackdrop id="setup-slots" />} />

      <section id="questions" className={styles.questions}><h2 className={styles.sectionHeading} data-reveal>Good to know.</h2><div data-reveal-group>{questions.map(([question, answer]) => <details key={question}><summary>{question}<Plus size={16} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></section>
      <section className={styles.closing} data-motion-scene="closing"><SlotBackdrop id="closing-slots" /><div data-reveal-group><h2 className={styles.sectionHeading}>Your next booking<br />starts here.</h2><Link className="button" href="/signup">Get started <ArrowRight size={16} /></Link></div></section>
    </main>
    <footer className={styles.footer} data-reveal-group><div className={styles.footerBrand}><Brand href={basePath} /><p>Online booking for service businesses.</p><span>© {new Date().getFullYear()} Slotly</span></div><nav aria-label="Product"><strong>Product</strong><a href="#product">Booking pages</a><a href="#availability">Availability</a><a href="#workspace">Workspace</a></nav><nav aria-label="Get started"><strong>Get started</strong><Link href="/signup">Create an account</Link><Link href="/login">Log in</Link><a href="#getting-started">How it works</a></nav><nav aria-label="Support and legal"><strong>Support</strong><a href="mailto:support@slotly.org">Contact</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav></footer>{basePath === "/v3" && <VersionLinks current="v3" />}
  </MotionSurface>;
}
