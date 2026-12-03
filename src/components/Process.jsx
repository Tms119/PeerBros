import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    number: '01',
    title: 'Discovery & Audit',
    metric: 'Finding Friction',
    pct: 25,
    description:
      'First we look through your current setup, ask a bunch of honest questions, and spot where time and good leads are getting lost.',
  },
  {
    number: '02',
    title: 'System Blueprint',
    metric: 'The Plan',
    pct: 50,
    description:
      'Before we build anything, we map out the exact screens, CRM flow, and which manual chores an AI workflow can take off your team.',
  },
  {
    number: '03',
    title: 'Fast Execution',
    metric: 'Shipping Code',
    pct: 75,
    description:
      'We build in weekly drops you can actually click through, and test every button and webhook before it ever touches a real customer.',
  },
  {
    number: '04',
    title: 'Launch & Scale',
    metric: 'Going Live',
    pct: 100,
    description:
      'We push it live, walk your team through everything without making them read a 40-page doc, and stick around while traffic ramps up.',
  },
];

const RADIUS = 112;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const Process = () => {
  const sectionRef = useRef(null);
  const stepRefs = useRef([]);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      stepRefs.current.forEach((el, idx) => {
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        });
      });

      ScrollTrigger.refresh();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const current = steps[activeStep];
  const strokeDashoffset = CIRCUMFERENCE * (1 - current.pct / 100);
  const angleRad = ((current.pct / 100) * 360 - 90) * (Math.PI / 180);
  const markerX = 140 + RADIUS * Math.cos(angleRad);
  const markerY = 140 + RADIUS * Math.sin(angleRad);

  const jumpToStep = (idx) => {
    setActiveStep(idx);
    stepRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-obsidian border-y border-white/[0.06] py-20 sm:py-28 lg:py-36"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Column: Walton-inspired Radial Orbital Ring */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-accent/60" />
              <span className="text-accent font-mono text-xs tracking-[0.35em] uppercase">
                The Architecture
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-display font-black text-white uppercase tracking-tighter leading-[0.92] mb-8">
              How A Project
              <br />
              <span className="text-accent">Actually Runs</span>
            </h2>

            {/* Radial Orbital Progress Canvas */}
            <div className="relative w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] flex items-center justify-center mb-8">
              <svg
                viewBox="0 0 280 280"
                className="w-full h-full overflow-visible"
                aria-hidden="true"
              >
                {/* Faint outer dashed orbit */}
                <circle
                  cx="140"
                  cy="140"
                  r="130"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                {/* Main base track */}
                <circle
                  cx="140"
                  cy="140"
                  r={RADIUS}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="3"
                />
                {/* Active champagne sweep arc */}
                <circle
                  cx="140"
                  cy="140"
                  r={RADIUS}
                  fill="none"
                  stroke="#c0a080"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 140 140)"
                  style={{
                    transition: 'stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                    filter: 'drop-shadow(0 0 8px rgba(192,160,128,0.45))',
                  }}
                />
                {/* Orbital Marker Dot */}
                <circle
                  cx={markerX}
                  cy={markerY}
                  r="7"
                  fill="#c0a080"
                  stroke="#0a0a0a"
                  strokeWidth="2.5"
                  style={{
                    transition: 'cx 0.65s cubic-bezier(0.22, 1, 0.36, 1), cy 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </svg>

              {/* Center Walton-style Pill & Active Phase */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
                <span className="px-3.5 py-1 rounded-full bg-accent text-black font-mono text-xs font-bold tracking-wider mb-2 shadow-[0_0_20px_rgba(192,160,128,0.35)]">
                  {current.number} / 04
                </span>
                <span className="font-display font-bold text-lg sm:text-xl text-white tracking-tight">
                  {current.metric}
                </span>
                <span className="font-mono text-[11px] text-white/40 mt-1">
                  {current.pct}% COMPLETE
                </span>
              </div>
            </div>

            {/* Interactive Chapter Pills */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2">
              {steps.map((step, idx) => (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => jumpToStep(idx)}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-xs transition-all duration-300 border ${
                    activeStep === idx
                      ? 'bg-accent/15 border-accent text-accent'
                      : 'bg-white/[0.02] border-white/10 text-white/45 hover:text-white/80 hover:border-white/25'
                  }`}
                >
                  {step.number}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: 4 Progressive Illuminated Chapters */}
          <div className="lg:col-span-7 flex flex-col gap-6 sm:gap-10">
            {steps.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={step.number}
                  ref={(el) => (stepRefs.current[idx] = el)}
                  onClick={() => setActiveStep(idx)}
                  className={`group relative rounded-2xl border p-7 sm:p-10 lg:p-12 cursor-pointer transition-all duration-500 ${
                    isActive
                      ? 'bg-[#131317] border-accent/50 opacity-100 translate-x-0 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_30px_rgba(192,160,128,0.08)]'
                      : 'bg-[#0b0b0d] border-white/[0.06] opacity-40 hover:opacity-75 lg:translate-x-2'
                  }`}
                >
                  {/* Background Giant Index */}
                  <span
                    className={`absolute top-4 right-6 font-display font-black text-6xl sm:text-8xl leading-none tracking-tighter pointer-events-none select-none transition-colors duration-500 ${
                      isActive ? 'text-accent/15' : 'text-white/[0.04]'
                    }`}
                  >
                    {step.number}
                  </span>

                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                      <span
                        className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                          isActive ? 'bg-accent shadow-[0_0_10px_rgba(192,160,128,0.8)]' : 'bg-white/25'
                        }`}
                      />
                      <span className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
                        Phase {step.number} // {step.metric}
                      </span>
                    </div>

                    <h3
                      className={`text-2xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight leading-none mb-4 transition-colors duration-500 ${
                        isActive ? 'text-white' : 'text-white/60'
                      }`}
                    >
                      {step.title}
                    </h3>

                    <p
                      className={`text-base sm:text-lg lg:text-xl font-light leading-relaxed max-w-2xl transition-colors duration-500 ${
                        isActive ? 'text-white/75' : 'text-white/35'
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Process;
