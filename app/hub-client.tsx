"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Course } from "@/lib/courses";

type View = "home" | "catalogue" | "hours" | "templates" | "about";
type Filter = "all" | "live" | "on-demand" | "professionalism";
interface Registration { slug: string; name: string; email: string; firm: string; completed: boolean }

const TARGET = 12, PROF_TARGET = 3;

// The marketing invite template — the single source used by every
// "✉ Email me more details" button (modal preview) and by Template 1 in
// the Email Templates view. The modal sends for real via /api/send-email
// (SendGrid, server-side); if sending isn't configured it falls back to a
// mailto compose in the visitor's own mail app.
const MARKETING_EMAIL_SUBJECT = "Earn your 3 Professionalism Hours — LEAP Initial Training is open";
const MARKETING_EMAIL_BODY = `LEAP Canada · CPD Training Hub

LSO-APPROVED · 3 PROFESSIONALISM HOURS

Work smarter, not harder.
Your CPD hours, handled.

Hi there — LEAP's Initial Training Program is approved by the Law Society of Ontario for 3 Professionalism Hours, and the next live session is open for registration.

Session details
- Next live session — demo date, 12:00–3:00 PM ET
- Live webinar + on-demand — attend live for Q&A, or watch anytime
- Certificate included — hours tracked toward Ontario's 12-hour target

What you'll cover
- Running your practice in one synchronized system — matters, documents, accounting
- Automated court forms across common areas of law
- Legal AI in LEAP: Matter AI and AI prompt templates for drafting

Register now: https://leap-cpd-hub.vercel.app

Takes 60 seconds. Can't make it live? Register anyway — we'll send the recording and your certificate still counts on completion.

—
LEAP Canada · 20 Bay Street, Toronto
You're receiving this because you asked for more details about LEAP training.
Unsubscribe · Manage preferences · View in browser`;
const marketingMailto = () =>
  `mailto:?subject=${encodeURIComponent(MARKETING_EMAIL_SUBJECT)}&body=${encodeURIComponent(MARKETING_EMAIL_BODY)}`;

function MarketingEmailTemplate({ onRegister }: { onRegister?: () => void }) {
  return (
    <div data-template="marketing-invite" className="overflow-hidden rounded-xl border border-[#e8ecf5] bg-white text-left">
      <div className="flex items-center gap-2.5 px-6 pt-5">
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-md bg-[#112B65] text-lg font-black text-[#F06E20]">↗</span>
        <span className="text-2xl font-black tracking-wide text-[#F06E20]">LEAP</span>
        <span className="ml-auto text-[10px] font-bold uppercase tracking-[0.16em] text-[#5a6b8c]">CPD Training Hub</span>
      </div>
      <div className="px-6 pt-4">
        <span className="inline-block rounded-full bg-[#FFF1E8] px-2.5 py-1 text-xs font-bold text-[#c24e0a]">LSO-APPROVED · 3 PROFESSIONALISM HOURS</span>
        <h3 className="mt-3 text-2xl font-extrabold leading-tight text-[#112B65]">Work smarter, not harder.<br />Your CPD hours, handled.</h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#33456e]">Hi there — LEAP&apos;s Initial Training Program is approved by the Law Society of Ontario for <strong>3 Professionalism Hours</strong>, and the next live session is open for registration.</p>
      </div>
      <div className="mx-6 mt-5 rounded-xl border border-[#dbe4f5] bg-[#f4f7fd] px-4 py-3 text-sm leading-7 text-[#112B65]">
        <p>📅 <strong>Next live session</strong> — demo date, 12:00–3:00 PM ET</p>
        <p>💻 <strong>Live webinar + on-demand</strong> — attend live for Q&amp;A, or watch anytime</p>
        <p>🏅 <strong>Certificate included</strong> — hours tracked toward Ontario&apos;s 12-hour target</p>
      </div>
      <div className="px-6 pb-6 pt-4 text-[15px] leading-relaxed text-[#33456e]">
        <p className="font-bold text-[#112B65]">What you&apos;ll cover</p>
        <ul className="mb-5 mt-1 list-disc pl-5">
          <li>Running your practice in one synchronized system — matters, documents, accounting</li>
          <li>Automated court forms across common areas of law</li>
          <li>Legal AI in LEAP: Matter AI and AI prompt templates for drafting</li>
        </ul>
        {onRegister
          ? <button type="button" onClick={onRegister} className="inline-block rounded-md bg-[#F06E20] px-6 py-3 font-extrabold tracking-wide text-white hover:bg-[#d95f14]">REGISTER NOW →</button>
          : <a href="https://leap-cpd-hub.vercel.app" className="inline-block rounded-md bg-[#F06E20] px-6 py-3 font-extrabold tracking-wide text-white hover:bg-[#d95f14]">REGISTER NOW →</a>}
        <p className="mt-3 text-[13px] text-[#5a6b8c]">Takes 60 seconds. Can&apos;t make it live? Register anyway — we&apos;ll send the recording and your certificate still counts on completion.</p>
      </div>
      <div className="bg-[#112B65] px-6 py-4 text-xs leading-6 text-[#cdd8ee]">
        <p><strong className="text-white">LEAP Canada</strong> · 20 Bay Street, Toronto</p>
        <p>You&apos;re receiving this because you asked for more details about <a href="https://www.leaplegalsoftware.com/" target="_blank" rel="noopener noreferrer" className="text-[#F06E20] underline">LEAP</a> training.</p>
        <p>Unsubscribe · Manage preferences · View in browser</p>
      </div>
    </div>
  );
}
function ConfirmationEmailTemplate({ onViewHours, emailButton }: { onViewHours?: () => void; emailButton?: React.ReactNode }) {
  return (
    <div data-template="registration-confirmation" className="overflow-hidden rounded-xl border border-[#e8ecf5] bg-white text-left">
      <div className="flex items-center gap-2.5 px-6 pt-5">
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-md bg-[#112B65] text-lg font-black text-[#F06E20]">↗</span>
        <span className="text-2xl font-black tracking-wide text-[#F06E20]">LEAP</span>
        <span className="ml-auto text-[10px] font-bold uppercase tracking-[0.16em] text-[#5a6b8c]">CPD Training Hub</span>
      </div>
      <div className="px-6 pt-4">
        <span className="inline-block rounded-full bg-[#E6F4EA] px-2.5 py-1 text-xs font-bold text-[#137333]">✓ REGISTRATION CONFIRMED</span>
        <h3 className="mt-3 text-2xl font-extrabold leading-tight text-[#112B65]">You&apos;re in.</h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#33456e]">Your seat for <strong>LEAP Initial Training</strong> (3 CPD hours, LSO-approved) is confirmed. Here&apos;s everything you need:</p>
      </div>
      <div className="mx-6 mt-5 rounded-xl border border-[#dbe4f5] bg-[#f4f7fd] px-4 py-3 text-sm leading-7 text-[#112B65]">
        <p>📅 <strong>When:</strong> Thursday, January 14, 2027, 12:00–3:00 PM ET</p>
        <p>💻 <strong>Where:</strong> Live webinar — join link arrives 1 hour before</p>
        <p>🏅 <strong>Hours:</strong> 3 CPD hours, certificate on completion</p>
        <p>🎟️ <strong>Registration:</strong> #LEAP-CPD-2026-0042</p>
      </div>
      <div className="px-6 pb-6 pt-4 text-[15px] leading-relaxed text-[#33456e]">
        <p><strong className="text-[#112B65]">Before the session</strong> — add it to your calendar, and if anything changes you can reschedule or switch to on-demand anytime from My Hours.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={onViewHours} className="inline-block rounded-md bg-[#F06E20] px-6 py-3 font-extrabold tracking-wide text-white hover:bg-[#d95f14]">VIEW MY HOURS →</button>
          {emailButton}
        </div>
        <p className="mt-4 text-[13px] text-[#5a6b8c]">We&apos;ll send a reminder the day before, the join link an hour before, and the recording + certificate after.</p>
      </div>
      <div className="bg-[#112B65] px-6 py-4 text-xs leading-6 text-[#cdd8ee]">
        <p><strong className="text-white">LEAP Canada</strong> · 20 Bay Street, Toronto</p>
        <p>Questions about your registration? Reply to this email or visit <a href="https://www.leaplegalsoftware.com/" target="_blank" rel="noopener noreferrer" className="text-[#F06E20] underline">LEAP</a>.</p>
        <p>Manage preferences · View in browser</p>
      </div>
    </div>
  );
}
// Demo starting point so My Hours tells a story (placeholder data).
const SEED_COMPLETED = [
  { title: "Trust Accounting Basics in LEAP", hours: 1.5, prof: 1.5 },
  { title: "Conveyancing with Closer in LEAP", hours: 2, prof: 0 },
  { title: "Family Law Forms & Document Automation", hours: 1.5, prof: 0 },
];

export default function HubClient({ courses: allCourses }: { courses: Course[] }) {
  const flagship = allCourses.find(c => c.flagship) ?? allCourses[0];
  const [view, setView] = useState<View>("home");
  const [filter, setFilter] = useState<Filter>("all");
  const [regs, setRegs] = useState<Registration[]>([]);
  const [active, setActive] = useState<Course | null>(null);
  const [form, setForm] = useState({ name: "", email: "", firm: "", lso: "" });
  const [done, setDone] = useState<string | null>(null);
  const [emailTopic, setEmailTopic] = useState<string | null>(null);
  const [sendEmail, setSendEmail] = useState("");
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "fallback" | "error">("idle");
  const [confirmState, setConfirmState] = useState<"sent" | "fallback" | "error" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); menuButtonRef.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  useEffect(() => {
    if (!emailTopic) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setEmailTopic(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [emailTopic]);

  const courses = useMemo(() => allCourses.filter(c =>
    filter === "all" ? true : filter === "professionalism" ? c.professionalismHours > 0 : c.format === filter), [allCourses, filter]);
  const registered = (slug: string) => regs.some(r => r.slug === slug);
  const completedHours = SEED_COMPLETED.reduce((s, c) => s + c.hours, 0)
    + regs.filter(r => r.completed).reduce((s, r) => s + (allCourses.find(c => c.slug === r.slug)?.hours ?? 0), 0);
  const profHours = SEED_COMPLETED.reduce((s, c) => s + c.prof, 0)
    + regs.filter(r => r.completed).reduce((s, r) => s + (allCourses.find(c => c.slug === r.slug)?.professionalismHours ?? 0), 0);

  async function postSendEmail(payload: Record<string, unknown>) {
    try {
      const res = await fetch("/api/send-email", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) return "sent" as const;
      const data = await res.json().catch(() => ({}));
      return data?.code === "not_configured" ? ("fallback" as const) : ("error" as const);
    } catch { return "error" as const; }
  }
  function submit(e: React.FormEvent) {
    e.preventDefault(); if (!active) return;
    const course = active;
    setRegs([...regs, { slug: course.slug, name: form.name, email: form.email, firm: form.firm, completed: false }]);
    setDone(course.title); setActive(null); setConfirmState(null);
    // Confirmation email to the registrant (fire-and-forget; the banner
    // reports the outcome, registration itself never blocks on email).
    void postSendEmail({ type: "confirmation", email: form.email, name: form.name, courseTitle: course.title, date: course.date, hours: course.hours })
      .then(setConfirmState);
  }
  async function sendDetails(e: React.FormEvent) {
    e.preventDefault();
    setSendState("sending");
    setSendState(await postSendEmail({ type: "invite", email: sendEmail }));
  }
  function certificate(title: string, hours: number) {
    const text = `LEAP CPD Training Hub — Certificate\n\nThis certifies completion of:\n${title}\n${hours} CPD hour(s)\n\nSample certificate — course dates shown in the hub are illustrative.`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "leap-cpd-certificate.txt"; a.click(); URL.revokeObjectURL(a.href);
  }
  // Every "Email me more details" button opens the marketing template
  // preview modal; the modal sends via /api/send-email (SendGrid) with a
  // mailto fallback when sending isn't configured.
  const emailBtn = (topic: string, cls = "") => (
    <button type="button" data-email-details={topic} onClick={() => { setEmailTopic(topic); setSendState("idle"); }}
      className={`inline-block min-h-12 rounded-full border-2 border-[#112B65] bg-white px-[22px] py-3 text-center text-[15px] font-extrabold text-[#112B65] hover:border-[#F06E20] hover:text-[#D95A12] ${cls}`}>✉ Email me more details</button>
  );
  const nav = (v: View, label: string, mobile = false) => (
    <button key={v} type="button" onClick={() => { setView(v); setMenuOpen(false); }} aria-current={view === v ? "page" : undefined}
      className={`rounded-[10px] px-3.5 py-2.5 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F06E20] ${mobile ? "w-full text-left" : ""} ${view === v ? "bg-[#EAF1FB] text-[#D95A12]" : "text-[#112B65] hover:bg-[#EAF1FB] hover:text-[#D95A12]"}`}>{label}</button>
  );
  const navItems = (mobile = false) => (<>
    {nav("home", "Home", mobile)}{nav("catalogue", "Catalogue", mobile)}{nav("hours", "My Hours", mobile)}{nav("templates", "Email Templates", mobile)}{nav("about", "About this idea", mobile)}
    <a onClick={() => setMenuOpen(false)} className={`rounded-[10px] px-3.5 py-2.5 text-[15px] font-semibold text-[#112B65] hover:bg-[#EAF1FB] hover:text-[#D95A12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F06E20] ${mobile ? "block w-full text-left" : ""}`} href="https://www.leaplegalsoftware.com/ca/" target="_blank" rel="noreferrer">LEAP Canada ↗</a>
  </>);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white">
      <header className="border-b-[3px] border-[#112B65] bg-white">
        <div className="flex w-full items-center gap-3 px-[clamp(18px,4vw,64px)] py-4">
          <div className="mr-auto min-w-0">
            <button type="button" onClick={() => { setView("home"); setMenuOpen(false); }} aria-label="LEAP CPD Training Hub — home" className="flex cursor-pointer items-center gap-3 rounded-[10px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F06E20]"><span aria-hidden="true" className="font-[Archivo,system-ui,sans-serif] text-[30px] font-black tracking-[0.06em] text-[#F06E20]">LEAP</span><span aria-hidden="true"><span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5A6B8A]">Canada</span><span className="block whitespace-nowrap text-[15px] font-bold text-[#112B65]">CPD Training Hub</span></span></button>
          </div>
          <nav aria-label="Primary" className="hidden flex-wrap gap-1 lg:flex">
            {navItems()}
          </nav>
          <button ref={menuButtonRef} type="button" onClick={() => setMenuOpen(o => !o)} aria-expanded={menuOpen} aria-controls="mobile-nav" aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 flex-none items-center justify-center rounded-[10px] border border-[#D9E3F2] text-[#112B65] hover:bg-[#EAF1FB] hover:text-[#D95A12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F06E20] lg:hidden">
            <span aria-hidden="true" className="relative block h-[18px] w-[22px]">
              <span className={`absolute left-0 top-0 h-[2.5px] w-full rounded bg-current transition-transform motion-reduce:transition-none ${menuOpen ? "[transform:translateY(7.75px)_rotate(45deg)]" : ""}`} />
              <span className={`absolute left-0 top-[7.75px] h-[2.5px] w-full rounded bg-current transition-opacity motion-reduce:transition-none ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-[2.5px] w-full rounded bg-current transition-transform motion-reduce:transition-none ${menuOpen ? "[transform:translateY(-7.75px)_rotate(-45deg)]" : ""}`} />
            </span>
          </button>
        </div>
        {menuOpen && (
          <nav id="mobile-nav" aria-label="Primary" className="border-t border-[#EAF1FB] px-[clamp(18px,4vw,64px)] py-3 lg:hidden">
            <div className="flex flex-col gap-1">{navItems(true)}</div>
          </nav>
        )}
      </header>

      <main className="w-full">
        {done && (view === "home" || view === "catalogue") && (
          <div role="status" className="mx-[clamp(18px,4vw,64px)] mt-6 rounded-xl border border-green-700 bg-green-50 p-4 text-green-900">
            <strong>You&apos;re registered</strong> for {done}. {confirmState === "sent" ? "A confirmation email is on its way to your inbox." : confirmState === "fallback" ? "Email sending isn't configured yet — use “Email me more details” to get the details via your mail app." : confirmState === "error" ? "We couldn't send the confirmation email just now." : "Sending your confirmation email…"}
            <button className="ml-3 font-semibold underline" onClick={() => { setView("hours"); setDone(null); }}>See it in My Hours</button>
            <span className="ml-3">{emailBtn(done)}</span>
          </div>
        )}

        {view === "home" && <div className="w-full bg-white font-[Public_Sans,system-ui,sans-serif] text-[#16233F]">
          {/* Variation C — Editorial landing page */}
          <section aria-labelledby="hero-heading" className="px-[clamp(18px,4vw,72px)] pb-[clamp(48px,7vw,84px)] pt-[clamp(40px,6vw,72px)]">
            <div className="grid w-full items-center gap-[clamp(32px,5vw,96px)] lg:grid-cols-[1.15fr_.85fr]">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-[#D9E3F2] bg-[#F4F8FE] px-3.5 py-1.5 text-[13px] font-bold text-[#112B65]"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#178A50]" />LSO-approved CPD hours</p>
                <h1 id="hero-heading" className="mt-5 font-[Archivo,system-ui,sans-serif] text-[clamp(44px,7.5vw,104px)] font-black leading-[1.04] tracking-[-0.025em] text-[#112B65]">Work smarter, not harder — <span className="shadow-[inset_0_-0.32em_0_#FFE3D1]">CPD hours, handled.</span></h1>
                <p className="mt-5 max-w-[42em] text-[clamp(16.5px,2vw,19px)] leading-[1.6] text-[#33456B]">Browse accredited training built for Canadian law firms, register in minutes, and let the Hub track your hours and certificates for you. No spreadsheets. No year-end scramble.</p>
                <div className="mt-7 flex flex-wrap gap-3.5">
                  <button type="button" onClick={() => { setActive(flagship); setDone(null); }} className="min-h-12 rounded-full border-2 border-[#F06E20] bg-[#F06E20] px-[22px] py-3 text-[15px] font-extrabold text-white transition hover:-translate-y-px hover:bg-[#D95A12] motion-reduce:transition-none">Register for a session</button>
                  {emailBtn("the LEAP CPD Training Hub")}
                </div>
                <ul className="mt-[22px] flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] text-[#5A6B8A]">
                  {["Free for LEAP firms", "Live online", "Certificate included"].map(t => <li key={t}><span aria-hidden="true" className="font-bold text-[#178A50]">✓ </span>{t}</li>)}
                </ul>
              </div>
              <div className="rounded-lg border-2 border-[#112B65] bg-white p-[26px] lg:rotate-[1.2deg]">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-[Archivo,system-ui,sans-serif] text-[17px] font-bold text-[#112B65]">My Hours</h2>
                  <span className="rounded-full bg-[#EAF1FB] px-2.5 py-1 text-xs font-bold text-[#5A6B8A]">2026 CPD year</span>
                </div>
                <div className="mt-4 flex items-center gap-4 rounded-2xl bg-[#F4F8FE] p-[18px]">
                  <div role="img" aria-label="9.5 of 12 CPD hours complete" className="flex h-[84px] w-[84px] flex-none items-center justify-center rounded-full" style={{ background: "conic-gradient(#F06E20 79%, #E1EAF7 0)" }}>
                    <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-white">
                      <span className="font-[Archivo,system-ui,sans-serif] text-[15px] font-extrabold text-[#112B65]">9.5</span>
                      <span className="text-[10px] text-[#5A6B8A]">of 12 hrs</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#112B65]">Almost there</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[#5A6B8A]">2.5 hours to go — including 1 professionalism hour. We&apos;ll suggest sessions that close the gap.</p>
                  </div>
                </div>
                <ul className="mt-2 divide-y divide-[#EDF2FA]">
                  {[["📅", "Initial Training Program", "Live online · 3 CPD hours", "Registered", "bg-[#FFF1E7] text-[#D95A12]"], ["🏅", "Certificate ready", "Matter AI in Practice · 1.5 hrs", "Earned ✓", "bg-[#E7F5EE] text-[#178A50]"]].map(([icon, title, sub, pill, cls]) => (
                    <li key={title} className="flex items-center gap-3.5 px-1 py-4">
                      <span aria-hidden="true" className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-xl bg-[#EAF1FB] text-lg">{icon}</span>
                      <span className="mr-auto"><strong className="block text-[14.5px] text-[#112B65]">{title}</strong><span className="text-[13px] text-[#5A6B8A]">{sub}</span></span>
                      <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-extrabold ${cls}`}>{pill}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => setView("hours")} className="mt-2 text-sm font-bold text-[#D95A12] underline">Open My Hours →</button>
              </div>
            </div>
          </section>

          <section aria-labelledby="why-heading" className="px-[clamp(18px,4vw,72px)] py-[clamp(48px,7vw,84px)]">
            <div className="w-full">
              <div className="mb-9 max-w-[860px]">
                <p className="mb-2.5 text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#D95A12]">Why the Hub</p>
                <h2 id="why-heading" className="font-[Archivo,system-ui,sans-serif] text-[clamp(28px,3.6vw,40px)] font-extrabold tracking-[-0.01em] text-[#112B65]">Everything CPD, in one place</h2>
                <p className="mt-3 text-[16.5px] leading-[1.6] text-[#5A6B8A]">One home for finding training, signing up, and proving you did it — designed around how busy firms actually work.</p>
              </div>
              <div className="grid sm:grid-cols-2">
                {[["🔎", "Browse the catalogue", "Filter accredited sessions by topic, format, and the hours you still need."],
                  ["⚡", "Register in minutes", "One form, instant confirmation, and a calendar invite with the join link."],
                  ["🕐", "Track My Hours", "See your progress toward the annual requirement at a glance, all year."],
                  ["🏅", "Certificates, automatically", "Attend live or watch the recording — your certificate lands in your inbox."]].map(([icon, title, body]) => (
                  <article key={title} className="grid grid-cols-[50px_1fr] gap-x-[18px] border-b border-[#D9E3F2] py-[26px] pl-1 pr-[18px] hover:bg-[#F4F8FE]">
                    <span aria-hidden="true" className="row-span-2 flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#EAF1FB] text-2xl">{icon}</span>
                    <h3 className="text-[17px] font-bold text-[#112B65]">{title}</h3>
                    <p className="mt-1 text-[14.5px] leading-[1.6] text-[#5A6B8A]">{body}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section aria-labelledby="featured-heading" className="px-[clamp(18px,4vw,72px)] pb-[clamp(48px,7vw,84px)]">
            <div className="grid w-full items-center gap-9 rounded-lg bg-[#EAF1FB] p-[clamp(30px,5vw,64px)] lg:grid-cols-[1.25fr_.75fr]">
              <div>
                <p className="inline-block rounded-full bg-[#F06E20] px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.1em] text-white">Featured program</p>
                <h2 id="featured-heading" className="mt-4 font-[Archivo,system-ui,sans-serif] text-[clamp(27px,3.4vw,38px)] font-extrabold text-[#112B65]">{flagship.title}</h2>
                <p className="mt-3 max-w-[36em] text-base leading-[1.65] text-[#3D4F73]">{flagship.excerpt}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button disabled={registered(flagship.slug)} onClick={() => { setActive(flagship); setDone(null); }} className="min-h-12 rounded-full border-2 border-[#F06E20] bg-[#F06E20] px-[22px] py-3 text-[15px] font-extrabold text-white hover:bg-[#D95A12] disabled:border-green-700 disabled:bg-green-700">{registered(flagship.slug) ? "✓ Registered" : "Register now"}</button>
                  {emailBtn(flagship.title)}
                </div>
              </div>
              <div className="grid gap-3">
                {[[`${flagship.hours} CPD hours`, flagship.professionalismHours ? `${flagship.professionalismHours} professionalism hours, certificate included` : "Certificate included"], [flagship.format === "live" ? "Live online" : "On-demand", flagship.date], [flagship.practiceArea, "Lawyers, paralegals & support staff"]].map(([v, c]) => (
                  <div key={v} className="rounded-2xl border border-[#D9E3F2] bg-white px-5 py-[18px]">
                    <p className="font-[Archivo,system-ui,sans-serif] text-xl font-bold text-[#112B65]">{v}</p>
                    <p className="mt-0.5 text-[13px] text-[#5A6B8A]">{c}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section aria-labelledby="how-heading" className="px-[clamp(18px,4vw,72px)] pb-[clamp(48px,7vw,84px)]">
            <div className="w-full">
              <p className="mb-2.5 text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#D95A12]">How it works</p>
              <h2 id="how-heading" className="font-[Archivo,system-ui,sans-serif] text-[clamp(28px,3.6vw,40px)] font-extrabold tracking-[-0.01em] text-[#112B65]">From sign-up to certificate in three steps</h2>
              <ol className="mt-9 w-full">
                {[["1", "Choose a session", "Browse the catalogue and pick training that fits your practice area and the hours you need."],
                  ["2", "Register in minutes", "Confirm your seat and get a calendar invite, a reminder the day before, and the join link."],
                  ["3", "Attend & earn", "Join live or watch the recording. Your hours update in My Hours and your certificate is emailed to you."]].map(([n, title, body]) => (
                  <li key={n} className="grid grid-cols-[84px_1fr] gap-x-2.5 border-b border-[#D9E3F2] px-1 py-[26px] hover:bg-[#F4F8FE]">
                    <span aria-hidden="true" className="row-span-2 font-[Archivo,system-ui,sans-serif] text-[38px] font-black leading-none text-[#F06E20]">{n}</span>
                    <h3 className="text-lg font-bold text-[#112B65]">{title}</h3>
                    <p className="mt-1 text-[14.5px] leading-[1.6] text-[#5A6B8A]">{body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section aria-labelledby="strip-heading" className="px-[clamp(18px,4vw,72px)] pb-[clamp(48px,7vw,84px)]">
            <div className="flex w-full flex-wrap items-center gap-x-9 gap-y-5 rounded-lg border-2 border-[#112B65] bg-white p-[clamp(24px,4vw,48px)]">
              <div className="min-w-[280px] flex-[1_1_420px]">
                <p className="mb-2.5 text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#D95A12]">Featured from the Catalogue</p>
                <h2 id="strip-heading" className="font-[Archivo,system-ui,sans-serif] text-[clamp(24px,3vw,32px)] font-extrabold text-[#112B65]">Popular this season</h2>
                <p className="mt-2 max-w-[44em] leading-[1.65] text-[#5A6B8A]">Matter AI in Practice · One Synchronized System · Automated Court Forms — plus professionalism and ethics sessions. Every date, filter, and seat lives in the Catalogue.</p>
              </div>
              <button type="button" onClick={() => setView("catalogue")} className="min-h-12 rounded-full border-2 border-[#F06E20] bg-[#F06E20] px-[22px] py-3 text-[15px] font-extrabold text-white hover:bg-[#D95A12]">View the full Catalogue →</button>
            </div>
          </section>

          <section aria-labelledby="cta-heading" style={{ background: "linear-gradient(120deg, #112B65 0%, #0B1E4A 100%)" }} className="w-full px-[clamp(18px,4vw,72px)] py-[clamp(52px,8vw,88px)] text-center text-white">
            <h2 id="cta-heading" className="font-[Archivo,system-ui,sans-serif] text-[clamp(28px,4vw,42px)] font-extrabold text-white">Your next CPD hour is one click away</h2>
            <p className="mx-auto mt-3 max-w-[34em] leading-[1.65] text-[#C9D7F2]">Register for an upcoming session, or have the details sent to your inbox to read when it suits you.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3.5">
              <button type="button" onClick={() => setView("catalogue")} className="min-h-12 rounded-full border-2 border-[#F06E20] bg-[#F06E20] px-[22px] py-3 text-[15px] font-extrabold text-white hover:bg-[#D95A12]">Register for a session</button>
              <button type="button" data-email-details="the LEAP CPD Training Hub" onClick={() => { setEmailTopic("the LEAP CPD Training Hub"); setSendState("idle"); }} className="min-h-12 rounded-full border-2 border-white/65 bg-transparent px-[22px] py-3 text-[15px] font-extrabold text-white hover:bg-white/10">✉ Email me more details</button>
            </div>
          </section>
        </div>}

        {view === "catalogue" && <div className="w-full px-[clamp(18px,4vw,72px)] py-8">
          <section className="mb-8 rounded-2xl bg-[var(--color-navy2)] p-6 text-white sm:p-10">
            <h1 className="max-w-2xl text-3xl font-extrabold sm:text-4xl">Training that counts toward your CPD — and toward better practice.</h1>
            <p className="mt-3 max-w-2xl text-white/85">LEAP&apos;s Initial Training Program is approved by the Law Society of Ontario for 3 Professionalism Hours. Register in minutes, track your hours, download your certificate.</p>
            <div className="mt-5">{emailBtn("the LEAP CPD Training Hub", "bg-white")}</div>
          </section>
          <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter courses">
            {([["all","All courses"],["live","Live"],["on-demand","On-demand"],["professionalism","Professionalism hours"]] as [Filter,string][]).map(([f,label]) => (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={filter===f}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${filter===f ? "border-[var(--color-navy)] bg-[var(--color-navy)] text-white" : "border-slate-300 bg-white"}`}>{label}</button>
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map(c => (
              <article key={c.slug} className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm ${c.flagship ? "border-[var(--color-gold)] ring-2 ring-[var(--color-gold)]/40" : "border-slate-200"}`}>
                {c.flagship && <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#c24e08]">★ Flagship · LSO-approved</p>}
                <h2 className="text-lg font-bold">{c.title}</h2>
                <p className="mt-2 flex-1 text-sm text-slate-600">{c.excerpt}</p>
                <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div><dt className="font-semibold">Hours</dt><dd>{c.hours} CPD{c.professionalismHours ? ` (${c.professionalismHours} professionalism)` : ""}</dd></div>
                  <div><dt className="font-semibold">Format</dt><dd>{c.format === "live" ? "Live webinar" : "On-demand"}</dd></div>
                  <div><dt className="font-semibold">When</dt><dd>{c.date}</dd></div>
                  <div><dt className="font-semibold">Practice area</dt><dd>{c.practiceArea}</dd></div>
                </dl>
                <button disabled={registered(c.slug)} onClick={() => { setActive(c); setDone(null); }}
                  className="mt-5 rounded-lg bg-[var(--color-orange)] px-4 py-2.5 font-semibold text-white hover:bg-[#d95f14] disabled:bg-green-700">
                  {registered(c.slug) ? "✓ Registered" : "Register"}</button>
                {emailBtn(c.title, "mt-2 w-full")}
              </article>
            ))}
          </div>
          <p className="mt-6 text-xs text-slate-500">Course dates shown are illustrative; the Initial Training Program&apos;s LSO approval is as stated on leaplegalsoftware.com/ca.</p>
        </div>}

        {view === "hours" && <div className="w-full px-[clamp(18px,4vw,72px)] py-8">
          <h1 className="text-3xl font-extrabold">My Hours</h1>
          <p className="mt-1 text-slate-600">Ontario CPD target: {TARGET} hours a year, including {PROF_TARGET} professionalism hours.</p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border bg-white p-6 text-center shadow-sm">
              <p className="text-5xl font-extrabold text-[var(--color-navy)]">{completedHours}<span className="text-xl text-slate-400">/{TARGET}</span></p>
              <p className="mt-1 text-sm font-semibold">Total CPD hours</p>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={completedHours} aria-valuemin={0} aria-valuemax={TARGET} aria-label="Total CPD progress">
                <div className="h-full bg-[var(--color-gold)]" style={{ width: `${Math.min(100, completedHours/TARGET*100)}%` }} /></div>
            </div>
            <div className="rounded-2xl border bg-white p-6 shadow-sm md:col-span-2">
              <h2 className="font-bold">Breakdown</h2>
              {[["Professionalism", profHours, PROF_TARGET], ["Substantive", completedHours - profHours, TARGET - PROF_TARGET]].map(([label, val, max]) => (
                <div key={label as string} className="mt-4">
                  <div className="flex justify-between text-sm"><span>{label}</span><span>{val} / {max} hrs</span></div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={val as number} aria-valuemin={0} aria-valuemax={max as number} aria-label={`${label} progress`}>
                    <div className="h-full bg-[var(--color-navy)]" style={{ width: `${Math.min(100, (val as number)/(max as number)*100)}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <h2 className="mt-8 text-xl font-bold">Upcoming registrations</h2>
          {regs.filter(r => !r.completed).length === 0
            ? <p className="mt-2 text-slate-600">None yet — register from the catalogue.</p>
            : <ul className="mt-3 space-y-3">{regs.filter(r => !r.completed).map(r => { const c = allCourses.find(x => x.slug === r.slug)!; return (
              <li key={r.slug} className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4 shadow-sm">
                <span className="mr-auto"><strong>{c.title}</strong><span className="block text-sm text-slate-500">{c.date} · {c.hours} hrs · {r.name}, {r.firm}</span></span>
                <button className="rounded-lg bg-[var(--color-orange)] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d95f14]"
                  onClick={() => setRegs(regs.map(x => x.slug === r.slug ? { ...x, completed: true } : x))}>Simulate completion</button>
              </li>); })}</ul>}
          <h2 className="mt-8 text-xl font-bold">Completed &amp; certificates</h2>
          <ul className="mt-3 space-y-3">
            {SEED_COMPLETED.map(c => (
              <li key={c.title} className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4 shadow-sm">
                <span className="mr-auto"><strong>{c.title}</strong><span className="block text-sm text-slate-500">{c.hours} hrs{c.prof ? ` · ${c.prof} professionalism` : ""}</span></span>
                <button className="rounded-lg border border-[var(--color-navy)] px-4 py-2 text-sm font-semibold" onClick={() => certificate(c.title, c.hours)}>Download certificate</button>
              </li>))}
            {regs.filter(r => r.completed).map(r => { const c = allCourses.find(x => x.slug === r.slug)!; return (
              <li key={r.slug} className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4 shadow-sm">
                <span className="mr-auto"><strong>{c.title}</strong><span className="block text-sm text-slate-500">{c.hours} hrs</span></span>
                <button className="rounded-lg border border-[var(--color-navy)] px-4 py-2 text-sm font-semibold" onClick={() => certificate(c.title, c.hours)}>Download certificate</button>
              </li>); })}
          </ul>
        </div>}

        {view === "templates" && <div className="w-full px-[clamp(18px,4vw,72px)] py-8">
          <h1 className="text-3xl font-extrabold">Email Templates</h1>
          <p className="mt-1 text-slate-600">The templates Marketing sends from the CPD Training Hub, in LEAP navy and orange.</p>

          <article className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="bg-[var(--color-navy)] px-6 py-4 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-orange)]">Template 1 · Marketing invite</p>
              <p className="mt-1 text-sm text-white/85">Subject: {MARKETING_EMAIL_SUBJECT}</p>
              <p className="text-sm text-white/70">From: LEAP Canada &lt;events@leaplegalsoftware.com&gt;</p>
            </div>
            <div className="p-6">
              <MarketingEmailTemplate onRegister={() => setView("catalogue")} />
              <div className="mt-5 flex flex-wrap gap-3">
                {emailBtn("the Initial Training Program session")}
              </div>
              <p className="mt-4 text-xs text-slate-500">This is the exact template every “✉ Email me more details” button opens and sends via SendGrid.</p>
            </div>
          </article>

          <article className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="bg-[var(--color-navy)] px-6 py-4 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-orange)]">Template 2 · Post-signup confirmation</p>
              <p className="mt-1 text-sm text-white/85">Subject: You&apos;re registered — LEAP Initial Training</p>
              <p className="text-sm text-white/70">From: LEAP Canada &lt;events@leaplegalsoftware.com&gt;</p>
            </div>
            <div className="p-6">
              <ConfirmationEmailTemplate onViewHours={() => setView("hours")} emailButton={emailBtn("my CPD Hub registration")} />
              <p className="mt-4 text-xs text-slate-500">Sent automatically on registration, with a reminder the day before, the join link an hour before, and the recording + certificate after.</p>
            </div>
          </article>
        </div>}

        {view === "about" && <div className="w-full px-[clamp(18px,4vw,72px)] py-8">
          <h1 className="text-3xl font-extrabold">About this idea</h1>
          <p className="mt-3 text-lg">LEAP already has Law Society-approved training. A CPD hub — catalogue, registration, hours tracking, certificates — turns that training into a lead generator: every lawyer who registers is a prospect.</p>
          <h2 className="mt-8 text-xl font-bold">Why it works for LEAP</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li><strong>Lead generation:</strong> CPD is mandatory, so demand is built in. Registration captures name, work email, firm and practice area — a scored, segmented lead for Marketing.</li>
            <li><strong>Retention:</strong> hours tracking and certificates give existing customers a reason to come back every year.</li>
            <li><strong>Content engine:</strong> every course is a campaign — landing page, emails, social — feeding the marketing funnel year-round.</li>
            <li><strong>Editable without developers:</strong> courses live in a headless CMS (WordPress or Sanity); Marketing updates dates and copy, the page updates itself.</li>
          </ul>
          <h2 className="mt-8 text-xl font-bold">What Marketing measures</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>Registrations and catalogue → registration conversion (GA4/GTM events on view, start, submit)</li>
            <li>Practice-area and firm-size mix of registrants</li>
            <li>Completion rate and certificate downloads</li>
            <li>Registrant → demo → customer conversion</li>
          </ul>
          <h2 className="mt-8 text-xl font-bold">The pitch in 30 seconds</h2>
          <blockquote className="mt-3 rounded-xl border-l-4 border-[var(--color-gold)] bg-white p-5 italic">
            “LEAP&apos;s Initial Training Program is already approved for 3 Professionalism Hours. I built a CPD hub around it: catalogue, registration, hours tracking, certificates. Lawyers must earn CPD every year, so every registration is a qualified lead — training stops being a support cost and becomes pipeline.”
          </blockquote>
          <p className="mt-3 text-sm text-slate-600">Catalogue → registration → My Hours → certificate: one flow, every step captured for Marketing.</p>
        </div>}
      </main>

      {active && (
        <div className="fixed inset-0 z-10 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="reg-title">
          <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="reg-title" className="text-xl font-bold">Register — {active.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{active.date} · {active.hours} CPD hours. We&apos;ll email your confirmation and session reminders.</p>
            {([["name","Full name","text",true],["email","Work email","email",true],["firm","Firm","text",true],["lso","LSO number (optional)","text",false]] as const).map(([key,label,type,req]) => (
              <label key={key} className="mt-4 block text-sm font-semibold">{label}
                <input required={req} type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
            ))}
            <div className="mt-6 flex gap-3">
              <button type="submit" className="flex-1 rounded-lg bg-[var(--color-orange)] px-4 py-2.5 font-semibold text-white hover:bg-[#d95f14]">Register</button>
              <button type="button" onClick={() => setActive(null)} className="rounded-lg border px-4 py-2.5 font-semibold">Cancel</button>
            </div>
          </form>
        </div>
      )}
      {emailTopic && (
        <div className="fixed inset-0 z-20 flex items-end justify-center overflow-y-auto bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="email-template-title"
          onClick={() => setEmailTopic(null)}>
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl sm:p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <div className="mr-auto">
                <h2 id="email-template-title" className="text-lg font-bold text-[#112B65]">✉ Email me more details</h2>
                <p className="mt-0.5 text-sm text-slate-500">More details about {emailTopic} — here&apos;s the email we&apos;ll send you.</p>
              </div>
              <button type="button" autoFocus onClick={() => setEmailTopic(null)} aria-label="Close email template preview"
                className="rounded-full border px-3 py-1.5 text-sm font-semibold">✕</button>
            </div>
            <p className="mt-4 text-sm text-slate-600"><strong>Subject:</strong> {MARKETING_EMAIL_SUBJECT}</p>
            <p className="text-sm text-slate-600"><strong>From:</strong> LEAP Canada &lt;events@leaplegalsoftware.com&gt;</p>
            <div className="mt-3 max-h-[55vh] overflow-y-auto">
              <MarketingEmailTemplate onRegister={() => { setEmailTopic(null); setView("catalogue"); }} />
            </div>
            {sendState === "sent" ? (
              <p role="status" className="mt-5 rounded-lg border border-green-700 bg-green-50 p-4 font-semibold text-green-900">✓ Sent — check your inbox for the details.</p>
            ) : (
              <form onSubmit={sendDetails} className="mt-5">
                <label className="block text-sm font-semibold">Your email address
                  <input required type="email" value={sendEmail} onChange={e => setSendEmail(e.target.value)} placeholder="you@yourfirm.ca"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal" /></label>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="submit" disabled={sendState === "sending"} data-send-template="marketing-invite"
                    className="flex-1 rounded-lg bg-[var(--color-orange)] px-4 py-3 text-center font-extrabold tracking-wide text-white hover:bg-[#d95f14] disabled:opacity-60">{sendState === "sending" ? "Sending…" : "Send this to my inbox"}</button>
                  <button type="button" onClick={() => setEmailTopic(null)} className="rounded-lg border px-4 py-3 font-semibold">Close</button>
                </div>
                {sendState === "fallback" && (
                  <p role="status" className="mt-3 text-sm text-slate-600">Email sending isn&apos;t configured yet — <a href={marketingMailto()} className="font-semibold text-[#D95A12] underline">open it in your mail app instead</a> (template prefilled, just add your address and send).</p>
                )}
                {sendState === "error" && (
                  <p role="alert" className="mt-3 text-sm text-red-700">That didn&apos;t send — check the address and try again, or <a href={marketingMailto()} className="font-semibold underline">use your mail app</a>.</p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
      <footer className="bg-[#0B1E4A] px-[clamp(18px,4vw,72px)] pb-11 pt-9 text-sm text-[#AFC2E4]">
        <p><span className="font-[Archivo,system-ui,sans-serif] text-2xl font-black tracking-[0.06em] text-[#F06E20]">LEAP</span> <a href="https://www.leaplegalsoftware.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline">LEAP Canada</a> · CPD Training Hub</p>
        <p className="mt-1">Work smarter, not harder. Course dates shown are illustrative.</p>
      </footer>
    </div>
  );
}
