"use client";
import { useEffect, useMemo, useState } from "react";
import { DEMO_COURSES, type Course } from "@/lib/courses";

type View = "home" | "catalogue" | "hours" | "templates" | "about";
type Filter = "all" | "live" | "on-demand" | "professionalism";
interface Registration { slug: string; name: string; email: string; firm: string; completed: boolean }

const TARGET = 12, PROF_TARGET = 3;

// The marketing invite template — the single source used by every
// "✉ Email me more details" button (modal preview + mailto compose)
// and by Template 1 in the Email Templates view. "Send this to my inbox"
// opens the visitor's
// own mail app with this template prefilled.
const MARKETING_EMAIL_SUBJECT = "Earn your 3 Professionalism Hours — LEAP Initial Training is open";
const MARKETING_EMAIL_BODY = `LEAP Canada · CPD Training Hub

LSO-APPROVED · 3 PROFESSIONALISM HOURS

Work smarter, not harder.
Your CPD hours, handled.

Hi {{firstName}} — LEAP's Initial Training Program is approved by the Law Society of Ontario for 3 Professionalism Hours, and the next live session is open for registration.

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
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#33456e]">Hi {"{{firstName}}"} — LEAP&apos;s Initial Training Program is approved by the Law Society of Ontario for <strong>3 Professionalism Hours</strong>, and the next live session is open for registration.</p>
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
// Demo starting point so My Hours tells a story (placeholder data).
const SEED_COMPLETED = [
  { title: "Trust Accounting Basics in LEAP", hours: 1.5, prof: 1.5 },
  { title: "Conveyancing with Closer in LEAP", hours: 2, prof: 0 },
  { title: "Family Law Forms & Document Automation", hours: 1.5, prof: 0 },
];

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [filter, setFilter] = useState<Filter>("all");
  const [regs, setRegs] = useState<Registration[]>([]);
  const [active, setActive] = useState<Course | null>(null);
  const [form, setForm] = useState({ name: "", email: "", firm: "", lso: "" });
  const [done, setDone] = useState<string | null>(null);
  const [emailTopic, setEmailTopic] = useState<string | null>(null);
  useEffect(() => {
    if (!emailTopic) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setEmailTopic(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [emailTopic]);

  const courses = useMemo(() => DEMO_COURSES.filter(c =>
    filter === "all" ? true : filter === "professionalism" ? c.professionalismHours > 0 : c.format === filter), [filter]);
  const registered = (slug: string) => regs.some(r => r.slug === slug);
  const completedHours = SEED_COMPLETED.reduce((s, c) => s + c.hours, 0)
    + regs.filter(r => r.completed).reduce((s, r) => s + (DEMO_COURSES.find(c => c.slug === r.slug)?.hours ?? 0), 0);
  const profHours = SEED_COMPLETED.reduce((s, c) => s + c.prof, 0)
    + regs.filter(r => r.completed).reduce((s, r) => s + (DEMO_COURSES.find(c => c.slug === r.slug)?.professionalismHours ?? 0), 0);

  function submit(e: React.FormEvent) {
    e.preventDefault(); if (!active) return;
    setRegs([...regs, { slug: active.slug, name: form.name, email: form.email, firm: form.firm, completed: false }]);
    setDone(active.title); setActive(null);
  }
  function certificate(title: string, hours: number) {
    const text = `LEAP CPD Training Hub — Certificate\n\nThis certifies completion of:\n${title}\n${hours} CPD hour(s)\n\nSample certificate — course dates shown in the hub are illustrative.`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "leap-cpd-certificate.txt"; a.click(); URL.revokeObjectURL(a.href);
  }
  // Every "Email me more details" button opens the marketing template
  // preview modal; sending is a mailto compose from the visitor's own
  // mail app — the site sends nothing itself.
  const emailBtn = (topic: string, cls = "") => (
    <button type="button" data-email-details={topic} onClick={() => setEmailTopic(topic)}
      className={`inline-block rounded-lg border-2 border-[var(--color-orange)] px-4 py-2.5 text-center font-semibold text-[#c24e08] hover:bg-[#FFF1E8] ${cls}`}>✉ Email me more details</button>
  );
  const nav = (v: View, label: string) => (
    <button key={v} onClick={() => setView(v)} aria-current={view === v ? "page" : undefined}
      className={`rounded-full px-4 py-2 text-sm font-semibold ${view === v ? "bg-[var(--color-orange)] text-white" : "text-white hover:bg-white/10"}`}>{label}</button>
  );

  return (
    <div className="min-h-screen">
      <header className="bg-[var(--color-navy)] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
          <div className="mr-auto">
            <p className="text-lg font-extrabold tracking-wide"><span className="text-[var(--color-orange)]">LEAP</span> <span className="text-white">CPD Training Hub</span></p>
            <p className="text-xs text-white/70">Professional development for Canadian legal professionals</p>
          </div>
          <nav aria-label="Primary" className="flex flex-wrap gap-1">
            {nav("home", "Home")}{nav("catalogue", "Catalogue")}{nav("hours", "My Hours")}{nav("templates", "Email Templates")}{nav("about", "About this idea")}
            <a className="rounded-full px-4 py-2 text-sm font-semibold text-white hover:bg-white/10" href="https://www.leaplegalsoftware.com/ca/" target="_blank" rel="noreferrer">LEAP Canada ↗</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {done && (view === "home" || view === "catalogue") && (
          <div role="status" className="mb-6 rounded-xl border border-green-700 bg-green-50 p-4 text-green-900">
            <strong>You&apos;re registered</strong> for {done}. A confirmation email is on its way to your inbox.
            <button className="ml-3 font-semibold underline" onClick={() => { setView("hours"); setDone(null); }}>See it in My Hours</button>
            <span className="ml-3">{emailBtn(done)}</span>
          </div>
        )}

        {view === "home" && <>
          {/* Landing page */}
          <section aria-labelledby="hero-heading" className="overflow-hidden rounded-3xl bg-[var(--color-navy)] text-white">
            <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div>
                <p className="inline-block rounded-full bg-[#FFF1E8] px-3 py-1 text-xs font-bold tracking-wide text-[#c24e0a]">✓ LSO-APPROVED · 3 PROFESSIONALISM HOURS</p>
                <h1 id="hero-heading" className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">Work smarter, not harder.<br /><span className="text-[var(--color-orange)]">Your CPD hours, handled.</span></h1>
                <p className="mt-4 max-w-xl text-lg text-white/85">The LEAP CPD Training Hub brings catalogue, registration, hours tracking and certificates into one place — so Canadian legal professionals earn their CPD while getting more from LEAP.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setView("catalogue")} className="inline-block rounded-lg bg-[var(--color-orange)] px-6 py-3 font-extrabold tracking-wide text-white hover:bg-[#d95f14]">Browse courses →</button>
                  {emailBtn("the LEAP CPD Training Hub", "bg-white")}
                </div>
                <p className="mt-4 text-sm text-white/70">Live webinar + on-demand · Certificate on completion · Hours tracked toward Ontario&apos;s 12-hour target</p>
              </div>
              <div className="rounded-2xl bg-white p-6 text-[var(--color-navy)] shadow-lg">
                <p className="text-xs font-bold uppercase tracking-wider text-[#c24e08]">★ Featured program</p>
                <h2 className="mt-2 text-xl font-extrabold">LEAP Initial Training Program</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">Get productive in LEAP fast: matters, documents, billing and trust accounting in one guided program.</p>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between border-b border-slate-100 pb-2"><dt className="font-semibold">Credit</dt><dd>3 Professionalism Hours</dd></div>
                  <div className="flex justify-between border-b border-slate-100 pb-2"><dt className="font-semibold">Approved by</dt><dd>Law Society of Ontario</dd></div>
                  <div className="flex justify-between border-b border-slate-100 pb-2"><dt className="font-semibold">Format</dt><dd>Live webinar + recording</dd></div>
                  <div className="flex justify-between"><dt className="font-semibold">Next session</dt><dd>Jan 2027</dd></div>
                </dl>
                {(() => { const flagship = DEMO_COURSES.find(c => c.flagship) ?? DEMO_COURSES[0]; return (
                  <button disabled={registered(flagship.slug)} onClick={() => { setActive(flagship); setDone(null); }}
                    className="mt-5 w-full rounded-lg bg-[var(--color-orange)] px-4 py-3 font-extrabold tracking-wide text-white hover:bg-[#d95f14] disabled:bg-green-700">
                    {registered(flagship.slug) ? "✓ Registered" : "REGISTER NOW →"}</button>); })()}
              </div>
            </div>
          </section>

          <section aria-labelledby="benefits-heading" className="mt-10">
            <h2 id="benefits-heading" className="text-2xl font-extrabold">Everything your CPD needs, in one hub</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["📚 Course catalogue", "Live and on-demand training across practice areas — accounting, legal AI, estates, conveyancing, family law."],
                ["🎟️ Registration in minutes", "One short form, instant confirmation email, reminder before the session, recording after."],
                ["📊 Hours tracking", "Professionalism and substantive hours counted toward Ontario's 12-hour annual target, always up to date."],
                ["🏅 Certificates", "Download your certificate the moment you complete a course — ready for your CPD records."],
              ].map(([title, body]) => (
                <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="how-heading" className="mt-10 rounded-3xl border border-[#dbe4f5] bg-white p-6 shadow-sm sm:p-8">
            <h2 id="how-heading" className="text-2xl font-extrabold">How it works</h2>
            <ol className="mt-5 grid gap-6 md:grid-cols-3">
              {[
                ["1 · Register", "Pick a course and register in about 60 seconds. Confirmation lands in your inbox right away."],
                ["2 · Attend or watch", "Join the live webinar for Q&A, or complete on-demand whenever it suits your practice."],
                ["3 · Track & certify", "Hours land in My Hours automatically; download your certificate for your records."],
              ].map(([title, body]) => (
                <li key={title}>
                  <h3 className="font-extrabold text-[var(--color-orange)]">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setView("catalogue")} className="inline-block rounded-lg bg-[var(--color-navy)] px-5 py-2.5 font-semibold text-white hover:bg-[var(--color-navy2)]">See the catalogue</button>
              {emailBtn("the LEAP CPD Training Hub")}
            </div>
          </section>

        </>}

        {view === "catalogue" && <>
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
        </>}

        {view === "hours" && <>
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
            : <ul className="mt-3 space-y-3">{regs.filter(r => !r.completed).map(r => { const c = DEMO_COURSES.find(x => x.slug === r.slug)!; return (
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
            {regs.filter(r => r.completed).map(r => { const c = DEMO_COURSES.find(x => x.slug === r.slug)!; return (
              <li key={r.slug} className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4 shadow-sm">
                <span className="mr-auto"><strong>{c.title}</strong><span className="block text-sm text-slate-500">{c.hours} hrs</span></span>
                <button className="rounded-lg border border-[var(--color-navy)] px-4 py-2 text-sm font-semibold" onClick={() => certificate(c.title, c.hours)}>Download certificate</button>
              </li>); })}
          </ul>
        </>}

        {view === "templates" && <div className="max-w-3xl">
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
              <p className="mt-4 text-xs text-slate-500">This is the exact template every “✉ Email me more details” button opens; sending composes it in your own mail app via mailto.</p>
            </div>
          </article>

          <article className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="bg-[var(--color-navy)] px-6 py-4 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-orange)]">Template 2 · Post-signup confirmation</p>
              <p className="mt-1 font-extrabold"><span className="text-[var(--color-orange)]">LEAP</span> CPD Training Hub</p>
            </div>
            <div className="p-6">
              <p className="text-sm text-slate-500">Subject: You&apos;re registered — {"{{courseTitle}}"}</p>
              <h2 className="mt-3 text-xl font-bold">You&apos;re in, {"{{firstName}}"} ✓</h2>
              <p className="mt-2 text-slate-700">Thanks for registering for {"{{courseTitle}}"} ({"{{date}}"}, {"{{hours}}"} CPD hours). We&apos;ll send a reminder before the session, and your certificate will be ready in My Hours after completion.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button className="rounded-lg bg-[var(--color-orange)] px-4 py-2.5 font-semibold text-white" onClick={() => setView("hours")}>View My Hours</button>
                {emailBtn("my CPD Hub registration")}
              </div>
              <p className="mt-4 text-xs text-slate-500">Sent automatically on registration, with a reminder before the session.</p>
            </div>
          </article>
        </div>}

        {view === "about" && <div className="max-w-3xl">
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
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={marketingMailto()} data-send-template="marketing-invite"
                className="flex-1 rounded-lg bg-[var(--color-orange)] px-4 py-3 text-center font-extrabold tracking-wide text-white hover:bg-[#d95f14]">Send this to my inbox</a>
              <button type="button" onClick={() => setEmailTopic(null)} className="rounded-lg border px-4 py-3 font-semibold">Close</button>
            </div>
            <p className="mt-3 text-xs text-slate-500">“Send this to my inbox” opens your own mail app with the template above prefilled (subject + full text) — just add your address and send.</p>
          </div>
        </div>
      )}
      <footer className="border-t bg-white py-6 text-center text-xs text-slate-500">
        <p><a href="https://www.leaplegalsoftware.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--color-navy)] underline">LEAP Canada</a> · CPD Training Hub</p>
        <p className="mt-1">Work smarter, not harder. Course dates shown are illustrative.</p>
      </footer>
    </div>
  );
}
