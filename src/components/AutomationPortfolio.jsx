import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BrainCircuit,
  CalendarClock,
  Mail,
  MessageCircle,
  UserPlus,
  FileText,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const products = [
  {
    id: '01',
    name: 'OpenClaw.ai Setup',
    subtitle: 'Core Infrastructure',
    trigger: 'Ops Events',
    output: 'Handled Automatically',
    description:
      'We set up OpenClaw.ai inside your actual stack with proper permissions and human check-ins right where you want them.',
    stats: ['24/7 Uptime', 'Custom Workflows'],
    roi: 'Runs the boring ops without you hiring three more coordinators.',
    Icon: BrainCircuit,
  },
  {
    id: '02',
    name: 'Appointment Agent',
    subtitle: 'Inbound Booking',
    trigger: 'Lead Inquiry',
    output: 'Booked Calendar Slot',
    description:
      'Picks up chats and calls day or night, checks your live calendar, books the call, and sends the reminder text.',
    stats: ['Sub-Second Reply', 'Instant Booking'],
    roi: 'Stops late-night leads from bouncing and saves roughly $48K/yr in front-desk overhead.',
    Icon: CalendarClock,
  },
  {
    id: '03',
    name: 'Cold Outreach Agent',
    subtitle: 'Outbound Engine',
    trigger: 'Target List',
    output: 'Warm Replies',
    description:
      'Looks up each lead, writes an opener that actually sounds like a human read their site, and handles the follow-up thread.',
    stats: ['Custom First Lines', '100 emails / hr'],
    roi: 'Hits ~79.5% open rates vs the usual 21% spray-and-pray average.',
    Icon: Mail,
  },
  {
    id: '04',
    name: 'DM / Chat Agent',
    subtitle: 'Social Inbox',
    trigger: 'IG / WhatsApp DM',
    output: 'Qualified Call',
    description:
      "Answers Instagram DMs and WhatsApp messages right away, checks if they're a real fit, and drops your booking link.",
    stats: ['Instant Replies', 'Fit Filtering'],
    roi: 'No solid lead goes cold because nobody checked DMs after 6pm.',
    Icon: MessageCircle,
  },
  {
    id: '05',
    name: 'Onboarding Agent',
    subtitle: 'Client Kickoff',
    trigger: 'Contract Signed',
    output: 'Workspace Live',
    description:
      'Once a client signs, their contract, welcome email, starter tasks, and kickoff invite go out on their own.',
    stats: ['2-Min Setup', 'Auto Checklists'],
    roi: 'Clients get onboarded properly right away while you skip all the copy-paste admin.',
    Icon: UserPlus,
  },
  {
    id: '06',
    name: 'Invoice Agent',
    subtitle: 'Billing & Follow-Up',
    trigger: 'Due Milestone',
    output: 'Invoice Settled',
    description:
      "Sends payment links right on schedule and nudges late invoices politely so you don't have to be the bad guy.",
    stats: ['Auto Reminders', 'Payment Links'],
    roi: "Cash lands faster and you never write another awkward 'just checking on this' email.",
    Icon: FileText,
  },
];

const AutomationPortfolio = () => {
  const sectionRef = useRef(null);
  const stageCardRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const activeEngine = products[activeIndex];
  const ActiveIcon = activeEngine.Icon;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.automation-reveal',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Subtle transition whenever switching active engine
  useEffect(() => {
    if (!stageCardRef.current) return;
    gsap.fromTo(
      stageCardRef.current,
      { y: 12, opacity: 0.35 },
      { y: 0, opacity: 1, duration: 0.38, ease: 'power2.out' }
    );
  }, [activeIndex]);

  const prevEngine = () =>
    setActiveIndex((prev) => (prev === 0 ? products.length - 1 : prev - 1));
  const nextEngine = () =>
    setActiveIndex((prev) => (prev === products.length - 1 ? 0 : prev + 1));

  return (
    <section
      ref={sectionRef}
      id="automation"
      className="relative w-full bg-[#08080a] py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      {/* Ambient radial champagne glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[420px] opacity-[0.06]"
        style={{ background: 'radial-gradient(ellipse at center, #c0a080 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="automation-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px w-8 bg-accent/60" />
              <span className="text-accent font-mono text-xs tracking-[0.35em] uppercase">
                Engineering Systems
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-7xl font-display font-black text-white uppercase tracking-tighter leading-[0.9]">
              Automation <span className="text-accent italic font-light">Engines</span>
            </h2>
          </div>

          <p className="text-white/50 text-sm sm:text-base max-w-sm leading-relaxed">
            Click through any of these to see what kicks it off, what it handles for you, and what it actually saves.
          </p>
        </div>

        {/* Split-Stage Interactive Workspace */}
        <div className="automation-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Column: Expanding Engine Index (01..06) */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            {products.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const ItemIcon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full text-left rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer ${
                    isSelected
                      ? 'bg-[#141418] border-accent/60 shadow-[0_12px_36px_rgba(0,0,0,0.5),0_0_24px_rgba(192,160,128,0.08)]'
                      : 'bg-[#0e0e11] border-white/[0.06] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`font-mono text-xs font-semibold transition-colors ${
                          isSelected ? 'text-accent' : 'text-white/35'
                        }`}
                      >
                        {item.id}
                      </span>
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                          isSelected
                            ? 'bg-accent text-black border-accent'
                            : 'bg-white/[0.03] text-accent/70 border-white/10'
                        }`}
                      >
                        <ItemIcon size={17} strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-base sm:text-lg text-white truncate">
                          {item.name}
                        </div>
                        <div className="font-mono text-[10px] uppercase tracking-widest text-white/40 truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <ChevronRight
                      size={16}
                      className={`shrink-0 transition-transform duration-300 ${
                        isSelected ? 'text-accent translate-x-0.5' : 'text-white/25'
                      }`}
                    />
                  </div>

                  {/* Accordion Strip Preview on Active Item */}
                  <div
                    className="overflow-hidden transition-all duration-300"
                    style={{ maxHeight: isSelected ? '72px' : '0px' }}
                  >
                    <div className="px-5 pb-4 pt-1 flex flex-wrap gap-2">
                      {item.stats.map((st, sIdx) => (
                        <span
                          key={sIdx}
                          className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent"
                        >
                          <span className="w-1 h-1 rounded-full bg-accent" />
                          {st}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Pinned Live Engine Blueprint Card */}
          <div className="lg:col-span-7">
            <div className="relative rounded-3xl border border-accent/25 bg-[#101014] p-6 sm:p-8 lg:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.75)] overflow-hidden">
              {/* Background Watermark Number */}
              <div className="pointer-events-none select-none absolute -top-6 right-6 font-display font-black text-[9rem] sm:text-[12rem] leading-none text-white/[0.03] tracking-tighter">
                {activeEngine.id}
              </div>

              <div ref={stageCardRef} className="relative z-10">
                {/* Top Meta + Controls */}
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-accent/10 border border-accent/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                    <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
                      {activeEngine.id} / 06 · {activeEngine.subtitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={prevEngine}
                      aria-label="Previous engine"
                      className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.03] hover:border-accent hover:text-accent text-white/70 flex items-center justify-center transition-colors"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={nextEngine}
                      aria-label="Next engine"
                      className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.03] hover:border-accent hover:text-accent text-white/70 flex items-center justify-center transition-colors"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                {/* Live Animated Pipeline Flow Strip */}
                <div className="rounded-2xl bg-[#09090b] border border-white/[0.07] p-4 sm:p-5 mb-7">
                  <div className="flex flex-col sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch sm:items-center gap-2 sm:gap-3">
                    {/* Node 1: Trigger */}
                    <div className="min-w-0 rounded-xl border border-white/10 bg-[#121216] px-3 py-2.5 text-center">
                      <div className="font-mono text-[9px] uppercase tracking-widest text-white/40 mb-0.5">
                        Trigger
                      </div>
                      <div className="font-display font-semibold text-xs sm:text-sm text-white truncate">
                        {activeEngine.trigger}
                      </div>
                    </div>

                    {/* Signal Line 1 (Desktop horizontal / Mobile vertical) */}
                    <svg viewBox="0 0 48 16" className="hidden sm:block w-8 md:w-12 h-4 overflow-visible" aria-hidden="true">
                      <line x1="0" y1="8" x2="48" y2="8" stroke="rgba(192,160,128,0.25)" strokeWidth="2" />
                      <circle cy="8" r="3" fill="#c0a080">
                        <animate attributeName="cx" values="2;46;2" dur="2s" repeatCount="indefinite" />
                      </circle>
                    </svg>
                    <svg viewBox="0 0 16 24" className="sm:hidden w-4 h-5 mx-auto overflow-visible" aria-hidden="true">
                      <line x1="8" y1="0" x2="8" y2="24" stroke="rgba(192,160,128,0.25)" strokeWidth="2" />
                      <circle cx="8" r="2.5" fill="#c0a080">
                        <animate attributeName="cy" values="2;22;2" dur="1.8s" repeatCount="indefinite" />
                      </circle>
                    </svg>

                    {/* Node 2: Agent Core */}
                    <div className="min-w-0 rounded-xl border border-accent/50 bg-accent/10 px-3 py-2.5 text-center shadow-[0_0_20px_rgba(192,160,128,0.15)]">
                      <div className="font-mono text-[9px] uppercase tracking-widest text-accent mb-0.5">
                        Engine
                      </div>
                      <div className="flex items-center justify-center gap-1.5 font-display font-bold text-xs sm:text-sm text-white truncate">
                        <ActiveIcon size={14} className="text-accent shrink-0" />
                        <span className="truncate">AI Core</span>
                      </div>
                    </div>

                    {/* Signal Line 2 */}
                    <svg viewBox="0 0 48 16" className="hidden sm:block w-8 md:w-12 h-4 overflow-visible" aria-hidden="true">
                      <line x1="0" y1="8" x2="48" y2="8" stroke="rgba(192,160,128,0.25)" strokeWidth="2" />
                      <circle cy="8" r="3" fill="#c0a080">
                        <animate attributeName="cx" values="2;46;2" dur="2s" begin="0.5s" repeatCount="indefinite" />
                      </circle>
                    </svg>
                    <svg viewBox="0 0 16 24" className="sm:hidden w-4 h-5 mx-auto overflow-visible" aria-hidden="true">
                      <line x1="8" y1="0" x2="8" y2="24" stroke="rgba(192,160,128,0.25)" strokeWidth="2" />
                      <circle cx="8" r="2.5" fill="#c0a080">
                        <animate attributeName="cy" values="2;22;2" dur="1.8s" begin="0.4s" repeatCount="indefinite" />
                      </circle>
                    </svg>

                    {/* Node 3: Output */}
                    <div className="min-w-0 rounded-xl border border-white/10 bg-[#121216] px-3 py-2.5 text-center">
                      <div className="font-mono text-[9px] uppercase tracking-widest text-white/40 mb-0.5">
                        Output
                      </div>
                      <div className="font-display font-semibold text-xs sm:text-sm text-accent truncate">
                        {activeEngine.output}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className="text-3xl sm:text-5xl font-display font-black text-white tracking-tight leading-none mb-4">
                  {activeEngine.name}
                </h3>
                <p className="text-base sm:text-xl text-white/70 font-light leading-relaxed mb-7">
                  {activeEngine.description}
                </p>

                {/* ROI Callout */}
                <div className="p-5 sm:p-6 rounded-2xl bg-accent/[0.06] border border-accent/25 mb-6">
                  <div className="font-mono text-xs uppercase tracking-[0.25em] text-accent font-bold mb-1.5">
                    The Result
                  </div>
                  <p className="text-base sm:text-lg text-white/90 font-medium">
                    "{activeEngine.roi}"
                  </p>
                </div>

                {/* Stat Tags */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.07]">
                  <div className="flex flex-wrap gap-2">
                    {activeEngine.stats.map((st, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-white/75 font-mono text-xs flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                        {st}
                      </span>
                    ))}
                  </div>
                  <a
                    href="mailto:peerbros.official@gmail.com"
                    className="font-mono text-xs uppercase tracking-widest text-accent hover:text-white transition-colors"
                  >
                    Deploy This Engine →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AutomationPortfolio;
