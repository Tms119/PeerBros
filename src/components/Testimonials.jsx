import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    id: '01',
    shortName: 'THEMESZOO',
    quote:
      'Running a digital store can get messy fast with seller payouts and file delivery. PeerBros made the whole buying and selling experience so much easier for us and our creators.',
    author: 'Founder, ThemesZoo',
    metric: 'Marketplace Build',
  },
  {
    id: '02',
    shortName: 'EAROSE',
    quote:
      'Best in class. Just tell them what issues you are having and I can guarantee they will solve it. Our product site and quote setup came out super clean.',
    author: 'Earose Ltd',
    metric: 'Catalog & Quote Flow',
  },
  {
    id: '03',
    shortName: 'CLIENT 03',
    quote:
      'Our team used to waste hours every day replying to the same DMs and updating sheets by hand. They wired up the automation in a couple weeks and it just works.',
    author: 'Operations Lead (SaaS Client)',
    metric: 'Workflow Automation',
  },
];

const Testimonials = () => {
  const sectionRef = useRef(null);
  const frontCardRef = useRef(null);
  const quoteRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  // Entrance animation on scroll
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.proof-reveal',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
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

  // Elastic spring toss whenever active testimonial switches (always opaque)
  useEffect(() => {
    if (frontCardRef.current) {
      gsap.fromTo(
        frontCardRef.current,
        { scale: 0.95, rotate: -2.5, y: 14 },
        { scale: 1, rotate: 0, y: 0, duration: 0.5, ease: 'back.out(1.6)' }
      );
    }
    if (quoteRef.current) {
      gsap.fromTo(
        quoteRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, delay: 0.06, ease: 'power2.out' }
      );
    }
  }, [activeIdx]);

  // Subtle auto-cycle when not hovered
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % testimonials.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const handlePrev = () =>
    setActiveIdx((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  const handleNext = () =>
    setActiveIdx((prev) => (prev + 1) % testimonials.length);

  // Position cards in stacked deck relative to activeIdx
  const getDeckStyle = (index) => {
    const offset = (index - activeIdx + testimonials.length) % testimonials.length;
    if (offset === 0) {
      return {
        zIndex: 30,
        transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
        opacity: 1,
      };
    }
    if (offset === 1) {
      return {
        zIndex: 20,
        transform: 'translate3d(14px, 14px, 0) rotate(3deg) scale(0.96)',
        opacity: 0.72,
      };
    }
    return {
      zIndex: 10,
      transform: 'translate3d(-12px, 26px, 0) rotate(-2.5deg) scale(0.92)',
      opacity: 0.45,
    };
  };

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full bg-obsidian border-y border-white/[0.06] py-20 sm:py-28 lg:py-36 overflow-hidden"
    >
      {/* Subtle champagne background halo */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[380px] opacity-[0.06]"
        style={{ background: 'radial-gradient(ellipse at center, #c0a080 0%, transparent 70%)' }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="proof-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px w-8 bg-accent/60" />
              <span className="text-accent font-mono text-xs tracking-[0.35em] uppercase">
                The Proof
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-7xl font-display font-black text-white uppercase tracking-tighter leading-[0.9]">
              What Clients <span className="text-accent">Actually Say</span>
            </h2>
          </div>

          {/* Directional Arrow Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="w-11 h-11 rounded-full border border-white/15 bg-[#121216] hover:border-accent hover:bg-accent hover:text-black text-white transition-all duration-300 flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="w-11 h-11 rounded-full border border-accent/40 bg-accent/10 hover:bg-accent hover:text-black text-accent transition-all duration-300 flex items-center justify-center cursor-pointer"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* DontBoardMe-Inspired Horizontal Numbered Client Dot Timeline */}
        <div className="proof-reveal relative mb-12 sm:mb-16">
          <div className="relative flex items-center justify-between max-w-2xl mx-auto pt-2 pb-1">
            {/* Base horizontal line */}
            <div className="absolute left-4 right-4 top-[19px] h-[1px] bg-white/10" />
            {/* Animated active progress line */}
            <div
              className="absolute left-4 top-[19px] h-[1.5px] bg-accent transition-all duration-500"
              style={{
                width:
                  activeIdx === 0
                    ? '0%'
                    : activeIdx === 1
                    ? 'calc(50% - 16px)'
                    : 'calc(100% - 32px)',
              }}
            />

            {testimonials.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className="relative z-10 flex flex-col items-center gap-2.5 group cursor-pointer px-2"
                >
                  <div
                    className={`w-4 h-4 rounded-full transition-all duration-300 flex items-center justify-center ${
                      isActive
                        ? 'bg-accent ring-4 ring-accent/25 scale-115 shadow-[0_0_14px_rgba(192,160,128,0.7)]'
                        : 'bg-[#1a1a1f] border border-white/25 group-hover:border-accent'
                    }`}
                  >
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-black" />}
                  </div>
                  <div className="text-center">
                    <div
                      className={`font-mono text-[10px] tracking-widest transition-colors ${
                        isActive ? 'text-accent font-bold' : 'text-white/35'
                      }`}
                    >
                      {item.id}
                    </div>
                    <div
                      className={`font-mono text-[10px] sm:text-xs uppercase tracking-wider transition-colors ${
                        isActive ? 'text-white' : 'text-white/40 group-hover:text-white/70'
                      }`}
                    >
                      {item.shortName}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Two26-Inspired Rotating Stacked Card Deck */}
        <div className="proof-reveal relative max-w-4xl mx-auto px-2 sm:px-6 pb-8">
          <div className="relative min-h-[340px] sm:min-h-[370px] lg:min-h-[390px]">
            {testimonials.map((item, idx) => {
              const isFront = idx === activeIdx;
              const deckStyle = getDeckStyle(idx);

              return (
                <div
                  key={item.id}
                  ref={isFront ? frontCardRef : null}
                  onClick={() => !isFront && setActiveIdx(idx)}
                  className={`absolute inset-0 rounded-[2rem] border p-7 sm:p-12 lg:p-14 transition-[transform,border-color,box-shadow] duration-500 ease-out flex flex-col justify-between overflow-hidden ${
                    isFront
                      ? 'bg-[#131318] border-accent/45 shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_40px_rgba(192,160,128,0.08)] cursor-default'
                      : 'bg-[#0c0c0f] border-white/10 cursor-pointer'
                  }`}
                  style={deckStyle}
                >
                  <div className={isFront ? 'flex flex-col justify-between h-full' : 'opacity-0 pointer-events-none flex flex-col justify-between h-full'}>
                    {/* Decorative Quote Watermark */}
                    <div className="pointer-events-none select-none absolute -top-10 -left-4 font-serif text-[14rem] sm:text-[18rem] leading-none text-accent/[0.05]">
                      "
                    </div>

                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
                      <div className="text-accent font-mono text-xl sm:text-3xl font-bold tracking-tight">
                        {item.metric}
                      </div>
                      <span className="px-3 py-1 rounded-full border border-accent/30 bg-accent/10 font-mono text-[11px] uppercase tracking-widest text-accent">
                        {item.id} / 03
                      </span>
                    </div>

                    <p
                      ref={isFront ? quoteRef : null}
                      className="relative z-10 text-lg sm:text-2xl lg:text-[1.95rem] text-white font-display font-light leading-[1.3] tracking-tight my-6"
                    >
                      "{item.quote}"
                    </p>

                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 sm:w-12 h-[1px] bg-accent/60" />
                        <span className="uppercase tracking-widest text-xs sm:text-sm text-white/65 font-semibold">
                          {item.author}
                        </span>
                      </div>

                      {isFront && (
                        <button
                          type="button"
                          onClick={handleNext}
                          className="font-mono text-[11px] uppercase tracking-widest text-accent/80 hover:text-accent transition-colors hidden sm:inline-flex items-center gap-1.5"
                        >
                          Next <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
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

export default Testimonials;
