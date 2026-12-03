import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import PageLoader from './PageLoader';

gsap.registerPlugin(ScrollTrigger);

// Two26-inspired sweeping side ribbon strokes (recolored to PeerBros champagne)
const LEFT_HERO_PATH =
  'M33.502 584.112C104.502 557.112 147.911 474.964 143.002 393.612C139.502 335.612 106.002 281.612 59.0025 252.612C7.82072 221.032 -4.20053 385.572 52.5031 405.612C140.218 436.612 225.002 369.112 212.002 252.612C208.376 220.111 192.539 178.612 152.002 121.612C117.866 73.6124 42.0029 11.6124 42.0029 11.6124';

const RIGHT_HERO_PATH =
  'M250.687 12.2982C192.69 52.7982 114.69 199.814 245.687 315.798C376.684 431.783 364.19 140.889 235.187 83.2982C153.19 46.6926 54.8365 106.798 30.1893 172.298C-59.5565 410.798 277.687 471.798 277.687 471.798';

const CURVED_MARQUEE_PATH = 'M-80 96 Q 720 12 1520 96';

const HERO_PILLS = [
  {
    text: 'Web & AI studio',
    desktopPos: '-top-9 left-[6%] md:left-[10%] -rotate-[5deg]',
    bg: 'bg-[#121216] border-accent/60 text-white',
  },
  {
    text: 'Built in house',
    desktopPos: 'top-[42%] -right-4 md:-right-10 rotate-[5deg]',
    bg: 'bg-accent border-accent text-black',
  },
  {
    text: 'Smooth from day one',
    desktopPos: '-bottom-6 left-[2%] md:left-[6%] -rotate-[4deg]',
    bg: 'bg-[#121216] border-white/25 text-accent',
  },
];

const Hero = () => {
  const [loaded, setLoaded] = useState(false);
  const sectionRef = useRef(null);
  const leftFloatRef = useRef(null);
  const rightFloatRef = useRef(null);
  const leftScrollRef = useRef(null);
  const rightScrollRef = useRef(null);
  const leftPathRef = useRef(null);
  const rightPathRef = useRef(null);
  const marqueePathRef = useRef(null);
  const textPathRef = useRef(null);

  // Trigger Hero entrance + Option B (cursor parallax + scroll unwind + smooth float)
  useEffect(() => {
    if (!loaded || !sectionRef.current) return;

    const section = sectionRef.current;

    const ctx = gsap.context(() => {
      // 1. Setup side looping SVG strokes
      [leftPathRef.current, rightPathRef.current].forEach((path) => {
        if (!path) return;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, opacity: 1 });
      });

      // 2. Setup curved bottom marquee ribbon draw
      if (marqueePathRef.current) {
        const mLen = marqueePathRef.current.getTotalLength();
        gsap.set(marqueePathRef.current, { strokeDasharray: mLen, strokeDashoffset: mLen });
      }

      const tl = gsap.timeline();

      // Masked display headline lines slide up cleanly
      tl.fromTo(
        '.hero-line-inner',
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.75, stagger: 0.12, ease: 'power4.out' },
        0
      );

      // Draw left & right curved champagne ribbons
      tl.to(
        [leftPathRef.current, rightPathRef.current].filter(Boolean),
        { strokeDashoffset: 0, duration: 1.25, ease: 'power2.out' },
        0.1
      );

      // Pop tilted pills in with elastic overshoot
      tl.fromTo(
        '.hero-tilted-pill',
        { scale: 0, opacity: 0, y: 16 },
        { scale: 1, opacity: 1, y: 0, duration: 0.65, stagger: 0.1, ease: 'back.out(2.4)' },
        0.25
      );

      // Fade up subcopy + action buttons
      tl.fromTo(
        '.hero-sub-actions',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
        0.38
      );

      // Draw bottom curved marquee stroke
      if (marqueePathRef.current) {
        tl.to(
          marqueePathRef.current,
          { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out' },
          0.35
        );
      }

      // Gentle ambient breathing drift on inner wrappers
      if (leftFloatRef.current) {
        gsap.to(leftFloatRef.current, {
          y: -10,
          rotation: 1.8,
          duration: 3.8,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }
      if (rightFloatRef.current) {
        gsap.to(rightFloatRef.current, {
          y: 10,
          rotation: -1.8,
          duration: 4.3,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }

      // Option B: Scroll-scrubbed unwind/parting as user scrolls down hero
      if (leftScrollRef.current && rightScrollRef.current) {
        gsap.to(leftScrollRef.current, {
          xPercent: -22,
          y: -48,
          rotation: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
        gsap.to(rightScrollRef.current, {
          xPercent: 22,
          y: 48,
          rotation: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }

      // Smooth continuous marquee text along curved SVG path
      if (textPathRef.current) {
        gsap.fromTo(
          textPathRef.current,
          { attr: { startOffset: '0%' } },
          { attr: { startOffset: '-50%' }, duration: 22, ease: 'none', repeat: -1 }
        );
      }
    }, sectionRef);

    // Option B: Cursor parallax on desktop pointer devices
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const handleMouseMove = (e) => {
      if (isCoarsePointer) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      if (leftFloatRef.current) {
        gsap.to(leftFloatRef.current, {
          x: nx * -18,
          y: ny * -12,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
      if (rightFloatRef.current) {
        gsap.to(rightFloatRef.current, {
          x: nx * 18,
          y: ny * 12,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      ctx.revert();
    };
  }, [loaded]);

  const marqueeLoopText =
    'WEB APPS  •  CUSTOM CRMS  •  AI WORKFLOWS  •  BRAND SYSTEMS  •  DIRECT FOUNDER ACCESS  •  ';

  return (
    <>
      {!loaded && <PageLoader onComplete={() => setLoaded(true)} />}

      <section
        id="home"
        ref={sectionRef}
        className="relative min-h-[100svh] w-full bg-[#070709] overflow-hidden flex flex-col justify-between pt-24 pb-4"
      >
        {/* Subtle atmospheric backdrop grid + warm glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '84px 84px',
          }}
        />
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(85vw,760px)] h-[380px] rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(ellipse at center, #c0a080 0%, transparent 70%)' }}
        />

        {/* Option B: Responsive Sweeping Left & Right Ribbons (Cursor Parallax + Scroll Unwind) */}
        <div
          ref={leftScrollRef}
          className="pointer-events-none absolute left-[-26px] sm:left-[-20px] lg:left-0 top-[10%] sm:top-[14%] w-[86px] sm:w-[140px] lg:w-[210px] z-[2] opacity-55 md:opacity-85 will-change-transform"
        >
          <div ref={leftFloatRef} className="w-full will-change-transform">
            <svg viewBox="0 0 229 599" fill="none" className="w-full h-auto overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="left-ribbon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8c6f53" />
                  <stop offset="50%" stopColor="#d8be9e" />
                  <stop offset="100%" stopColor="#a98866" />
                </linearGradient>
              </defs>
              <path
                ref={leftPathRef}
                d={LEFT_HERO_PATH}
                stroke="url(#left-ribbon-grad)"
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div
          ref={rightScrollRef}
          className="pointer-events-none absolute right-[-28px] sm:right-[-24px] lg:right-0 top-[15%] sm:top-[18%] w-[96px] sm:w-[165px] lg:w-[270px] z-[2] opacity-55 md:opacity-85 will-change-transform"
        >
          <div ref={rightFloatRef} className="w-full will-change-transform">
            <svg viewBox="0 0 354 487" fill="none" className="w-full h-auto overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="right-ribbon-grad" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8c6f53" />
                  <stop offset="50%" stopColor="#d8be9e" />
                  <stop offset="100%" stopColor="#a98866" />
                </linearGradient>
              </defs>
              <path
                ref={rightPathRef}
                d={RIGHT_HERO_PATH}
                stroke="url(#right-ribbon-grad)"
                strokeWidth="24"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Spacer top */}
        <div />

        {/* Center Headline + Tilted Callout Pills */}
        <div className="relative z-20 max-w-5xl mx-auto px-5 sm:px-8 w-full text-center flex flex-col items-center">
          <div className="relative inline-block py-6 sm:py-8">
            {/* Desktop Tilted Pills */}
            {HERO_PILLS.map((pill, idx) => (
              <div
                key={idx}
                className={`hero-tilted-pill hidden md:inline-flex items-center px-4 py-1.5 rounded-full border font-mono text-xs uppercase tracking-wider shadow-[0_12px_30px_rgba(0,0,0,0.65)] absolute z-30 pointer-events-none select-none opacity-0 ${pill.desktopPos} ${pill.bg}`}
              >
                {pill.text}
              </div>
            ))}

            <h1 className="font-display font-black uppercase tracking-tighter leading-[0.88] text-[clamp(3rem,8.5vw,8.25rem)] text-white">
              <span className="block overflow-hidden">
                <span className="hero-line-inner block opacity-0">Stop Hiring</span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line-inner block text-accent opacity-0">Humans.</span>
              </span>
            </h1>
          </div>

          {/* Mobile Compact Pills */}
          <div className="hero-tilted-pill md:hidden flex flex-wrap justify-center gap-2 mt-2 mb-5 opacity-0">
            {HERO_PILLS.map((pill, idx) => (
              <span
                key={idx}
                className={`px-3 py-1 rounded-full border font-mono text-[10px] uppercase tracking-wider ${pill.bg}`}
              >
                {pill.text}
              </span>
            ))}
          </div>

          {/* Subcopy + Direct Action Buttons */}
          <div className="hero-sub-actions opacity-0 flex flex-col items-center mt-4 sm:mt-14">
            <p className="text-sm sm:text-base md:text-lg text-white/60 max-w-md leading-relaxed mb-7 px-2">
              Stop hiring around broken spreadsheets and slow sites. We build the software and AI workflows that do the busywork for you.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="mailto:sayem@peerbros.com"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-black font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-accent transition-colors duration-300"
              >
                <span>Book a Call</span>
                <span className="w-2 h-2 rounded-full bg-black" />
              </a>

              <Link
                to="/work"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-accent/45 bg-accent/10 text-accent font-mono text-xs sm:text-sm uppercase tracking-wider hover:bg-accent hover:text-black transition-colors duration-300"
              >
                <span>See Recent Work</span>
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Curved Champagne Ribbon Marquee (Two26-inspired) */}
        <div className="relative z-10 w-full mt-8 sm:mt-10 pointer-events-none select-none">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            className="w-full h-[58px] sm:h-[82px] overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <path id="peerbros-hero-ribbon" d={CURVED_MARQUEE_PATH} />
            </defs>
            <path
              ref={marqueePathRef}
              d={CURVED_MARQUEE_PATH}
              stroke="#c0a080"
              strokeWidth="34"
              strokeLinecap="round"
            />
            <text
              fill="#0a0a0a"
              fontSize="13"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fontWeight="700"
              letterSpacing="3"
              dy="4.5"
            >
              <textPath ref={textPathRef} href="#peerbros-hero-ribbon" startOffset="0%">
                {marqueeLoopText.repeat(4)}
              </textPath>
            </text>
          </svg>
        </div>
      </section>
    </>
  );
};

export default Hero;
