import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Compass, Globe, Layers, Cpu } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    id: '01',
    tab: 'IDENTITY',
    title: 'Brand Consultation',
    description:
      'We help you figure out what actually makes your brand stand out so people pick you instead of scrolling past.',
    tag: 'Strategy & Voice',
    Icon: Compass,
  },
  {
    id: '02',
    tab: 'WEB',
    title: 'Website Building',
    description:
      'Clean, fast websites that load quick, look legit, and make it dead simple for people to buy or book a call.',
    tag: 'Design & Dev',
    Icon: Globe,
  },
  {
    id: '03',
    tab: 'SYSTEMS',
    title: 'Custom Apps & CRM',
    description:
      'Portals, dashboards, and internal tools built around how your team actually works, not some template you have to fight with.',
    tag: 'Full-Stack Software',
    Icon: Layers,
  },
  {
    id: '04',
    tab: 'AUTOMATION',
    title: 'Business Automation',
    description:
      "AI agents and backend setups that handle the boring daily tasks so your team isn't stuck copy-pasting all week.",
    tag: 'AI & Workflows',
    Icon: Cpu,
  },
];

// Coordinates along the high orbital arch (viewBox 0 0 1000 360) so center text never overlaps dots
const ORBIT_NODES = [
  { cx: 105, cy: 255 },
  { cx: 300, cy: 86 },
  { cx: 700, cy: 86 },
  { cx: 895, cy: 255 },
];

const FolderTabNotch = ({ active }) => (
  <svg
    width="104"
    height="26"
    viewBox="0 0 104 26"
    fill="none"
    className="block -mb-[1px] ml-5"
    aria-hidden="true"
  >
    <path
      d="M0 26C4.5 26 7.5 23 8.5 18.5L11.2 7.5C12.3 3 16 0 20.6 0H83.4C88 0 91.7 3 92.8 7.5L95.5 18.5C96.5 23 99.5 26 104 26H0Z"
      fill={active ? '#c0a080' : '#1b1b1f'}
      className="transition-colors duration-300"
    />
  </svg>
);

const Services = () => {
  const sectionRef = useRef(null);
  const arcPathRef = useRef(null);
  const gridRef = useRef(null);
  const cardRefs = useRef([]);
  const scrollLockTimerRef = useRef(null);
  const isProgrammaticScrollRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleSelectService = (idx, shouldScrollCard = false) => {
    setActiveIndex(idx);
    if (shouldScrollCard && gridRef.current && cardRefs.current[idx]) {
      const container = gridRef.current;
      const card = cardRefs.current[idx];
      isProgrammaticScrollRef.current = true;
      clearTimeout(scrollLockTimerRef.current);
      const targetLeft = card.offsetLeft - (container.clientWidth - card.offsetWidth) / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      scrollLockTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 450);
    }
  };

  const handleCardsScroll = () => {
    if (isProgrammaticScrollRef.current || !gridRef.current) return;
    const container = gridRef.current;
    if (container.scrollWidth <= container.clientWidth + 4) return;
    const centerX = container.scrollLeft + container.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;
    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(centerX - cardCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
  };

  useEffect(() => {
    return () => clearTimeout(scrollLockTimerRef.current);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Draw the orbital arc on scroll entry
      if (arcPathRef.current) {
        const len = arcPathRef.current.getTotalLength();
        gsap.set(arcPathRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
        gsap.to(arcPathRef.current, {
          strokeDashoffset: 0,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 72%',
            once: true,
          },
        });
      }

      // Pop orbital dot markers in sequentially
      gsap.fromTo(
        '.arsenal-orbit-dot',
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.1,
          ease: 'back.out(2.2)',
          scrollTrigger: {
            trigger: section,
            start: 'top 70%',
            once: true,
          },
        }
      );

      // Folder-tab cards rise up with staggered elastic settle
      gsap.fromTo(
        '.arsenal-folder-card',
        { y: 56, opacity: 0, rotate: -1.5 },
        {
          y: 0,
          opacity: 1,
          rotate: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.arsenal-cards-grid',
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative w-full bg-[#070709] border-t border-white/[0.06] py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      {/* Concentric Semi-Circular Ambient Backdrop (dontboardme.com inspired) */}
      <div className="pointer-events-none absolute inset-x-0 top-12 flex justify-center">
        <div className="w-[min(92vw,980px)] aspect-[2/1] rounded-t-full border border-accent/15 bg-[radial-gradient(ellipse_at_bottom,rgba(192,160,128,0.09)_0%,rgba(192,160,128,0.02)_55%,transparent_75%)] relative">
          <div className="absolute inset-[14%] bottom-0 rounded-t-full border border-white/[0.05]" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Orbital Arc + Center Stage Headline */}
        <div className="relative pt-4 sm:pt-8 pb-10 sm:pb-14">
          {/* Desktop / Tablet Orbital Path + Clickable 01..04 Nodes */}
          <div className="hidden md:block relative w-full max-w-4xl mx-auto mb-6">
            <svg
              viewBox="0 0 1000 360"
              fill="none"
              className="w-full h-auto block overflow-visible"
              aria-hidden="true"
            >
              <path
                d="M 80 340 A 420 310 0 0 1 920 340"
                stroke="rgba(192, 160, 128, 0.14)"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <path
                ref={arcPathRef}
                d="M 80 340 A 420 310 0 0 1 920 340"
                stroke="rgba(192, 160, 128, 0.55)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Interactive Numbered Orbital Dots */}
            {services.map((srv, idx) => {
              const pos = ORBIT_NODES[idx];
              const isActive = activeIndex === idx;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => handleSelectService(idx, false)}
                  aria-label={`Select ${srv.title}`}
                  className={`arsenal-orbit-dot absolute z-30 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full font-mono text-xs font-semibold flex items-center justify-center transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-accent text-black scale-115 shadow-[0_0_24px_rgba(192,160,128,0.5)] ring-4 ring-accent/20'
                      : 'bg-[#121215] text-accent border border-accent/40 hover:border-accent hover:scale-105'
                  }`}
                  style={{
                    left: `${(pos.cx / 1000) * 100}%`,
                    top: `${(pos.cy / 360) * 100}%`,
                  }}
                >
                  {srv.id}
                </button>
              );
            })}

            {/* Center Stage Copy Inside the Orbital Dome (kept clear of outer arc & dots) */}
            <div className="md:absolute inset-x-0 bottom-2 z-10 flex flex-col items-center text-center max-w-sm lg:max-w-md mx-auto px-4 pointer-events-none">
              <h2 className="text-3xl lg:text-5xl font-display font-black text-white uppercase tracking-tighter leading-[0.9] mb-3">
                What We
                <br />
                <span className="text-accent">Actually Build</span>
              </h2>
              <p className="text-white/55 text-xs lg:text-sm max-w-xs lg:max-w-sm leading-relaxed mb-5">
                Four things we actually build for clients, no agency fluff or bloated retainers.
              </p>
              <a
                href="mailto:peerbros.official@gmail.com"
                className="pointer-events-auto inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-accent transition-colors duration-300"
              >
                <span>Book a Call</span>
                <span className="w-2 h-2 rounded-full bg-black" />
              </a>
            </div>
          </div>

          {/* Mobile Header + 01..04 Selector Dots */}
          <div className="md:hidden text-center flex flex-col items-center">
            <h2 className="text-4xl font-display font-black text-white uppercase tracking-tighter leading-[0.92] mb-4">
              What We
              <br />
              <span className="text-accent">Actually Build</span>
            </h2>
            <p className="text-white/55 text-sm max-w-xs leading-relaxed mb-6">
              Four things we actually build for clients, no agency fluff or bloated retainers.
            </p>
            <div className="flex items-center gap-3 mb-2">
              {services.map((srv, idx) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => handleSelectService(idx, true)}
                  className={`w-10 h-10 rounded-full font-mono text-xs font-semibold transition-all duration-300 ${
                    activeIndex === idx
                      ? 'bg-accent text-black shadow-[0_0_16px_rgba(192,160,128,0.45)]'
                      : 'bg-[#121215] text-accent/80 border border-accent/30'
                  }`}
                >
                  {srv.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Notched Folder-Tab Service Cards (dontboardme.com process-card style) */}
        <div
          ref={gridRef}
          onScroll={handleCardsScroll}
          className="arsenal-cards-grid flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0"
          style={{ scrollbarWidth: 'none' }}
        >
          {services.map((srv, idx) => {
            const isActive = activeIndex === idx;
            const Icon = srv.Icon;
            return (
              <div
                key={srv.id}
                ref={(el) => (cardRefs.current[idx] = el)}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => handleSelectService(idx, false)}
                className={`arsenal-folder-card shrink-0 w-[82vw] sm:w-[60vw] md:w-auto snap-center cursor-pointer transition-transform duration-500 ${
                  isActive ? 'md:-translate-y-3' : 'hover:-translate-y-1.5'
                }`}
              >
                {/* Notched Folder Tab SVG */}
                <div className="relative flex items-end">
                  <FolderTabNotch active={isActive} />
                  <span
                    className={`absolute left-5 bottom-1 w-[104px] text-center font-mono text-[10px] tracking-[0.2em] uppercase font-bold pointer-events-none transition-colors duration-300 ${
                      isActive ? 'text-black' : 'text-accent/80'
                    }`}
                  >
                    {srv.tab}
                  </span>
                </div>

                {/* Card Body */}
                <div
                  className={`relative rounded-2xl p-6 sm:p-7 h-[300px] sm:h-[320px] flex flex-col justify-between border transition-all duration-300 overflow-hidden ${
                    isActive
                      ? 'bg-[#131317] border-accent/60 shadow-[0_24px_60px_rgba(0,0,0,0.75),0_0_32px_rgba(192,160,128,0.12)]'
                      : 'bg-[#0e0e11] border-white/10 hover:border-accent/30'
                  }`}
                >
                  {/* Top Row: Index + Icon Badge */}
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-display font-black text-4xl sm:text-5xl text-accent leading-none tracking-tighter">
                      {srv.id}.
                    </span>
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-colors duration-300 ${
                        isActive
                          ? 'bg-accent text-black border-accent'
                          : 'bg-accent/10 text-accent border-accent/25'
                      }`}
                    >
                      <Icon size={20} strokeWidth={1.75} />
                    </div>
                  </div>

                  {/* Middle: Title + Description */}
                  <div>
                    <h3 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight leading-tight mb-2.5">
                      {srv.title}
                    </h3>
                    <p className="text-sm text-white/60 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>

                  {/* Bottom Pill Tag */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-accent/80">
                      {srv.tag}
                    </span>
                    <ArrowUpRight
                      size={15}
                      className={`transition-transform duration-300 ${
                        isActive ? 'text-accent translate-x-0.5 -translate-y-0.5' : 'text-white/30'
                      }`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;
