import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const LETTERS = [
  { char: 'P', accent: false },
  { char: 'E', accent: false },
  { char: 'E', accent: false },
  { char: 'R', accent: false },
  { char: 'B', accent: true },
  { char: 'R', accent: true },
  { char: 'O', accent: true },
  { char: 'S', accent: true },
];

const PageLoader = ({ onComplete, subtitle = '' }) => {
  const loaderRef = useRef(null);
  const accentBgRef = useRef(null);
  const darkBgRef = useRef(null);
  const logoWrapRef = useRef(null);
  const ribbonRef = useRef(null);
  const letterRefs = useRef([]);
  const subRef = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onCompleteRef.current?.();
      return;
    }

    const loader = loaderRef.current;
    const accentPath = accentBgRef.current;
    const darkPath = darkBgRef.current;
    const ribbonPath = ribbonRef.current;
    const logoWrap = logoWrapRef.current;

    if (!loader || !accentPath || !darkPath) {
      const raf = requestAnimationFrame(() => {
        setVisible(false);
        onCompleteRef.current?.();
      });
      return () => cancelAnimationFrame(raf);
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let finished = false;
    const finishLoader = () => {
      if (finished) return;
      finished = true;
      document.body.style.overflow = originalOverflow;
      setVisible(false);
      ScrollTrigger.refresh();
      onCompleteRef.current?.();
    };

    const ctx = gsap.context(() => {
      const BG_STROKE_START = 3000;
      const BG_STROKE_END = 1000;

      const lenAccent = accentPath.getTotalLength ? accentPath.getTotalLength() : 3000;
      const lenDark = darkPath.getTotalLength ? darkPath.getTotalLength() : 3000;

      gsap.set(accentPath, {
        x: 0,
        y: 0,
        strokeWidth: BG_STROKE_START,
        strokeDasharray: lenAccent,
        strokeDashoffset: 0,
      });

      gsap.set(darkPath, {
        x: 0,
        y: 0,
        strokeWidth: BG_STROKE_START,
        strokeDasharray: lenDark,
        strokeDashoffset: 0,
      });

      // Setup kinetic tracer ribbon
      const lenRibbon = ribbonPath?.getTotalLength ? ribbonPath.getTotalLength() : 1600;
      if (ribbonPath) {
        gsap.set(ribbonPath, {
          strokeDasharray: `${lenRibbon * 0.24} ${lenRibbon}`,
          strokeDashoffset: lenRibbon,
          strokeWidth: 0,
          opacity: 1,
        });
      }

      // Setup staggered letter initial states (random tilt + scale 0)
      const validLetters = letterRefs.current.filter(Boolean);
      validLetters.forEach((el) => {
        gsap.set(el, {
          scale: 0,
          opacity: 0,
          rotation: gsap.utils.random(-22, 22),
          transformOrigin: 'center center',
        });
      });

      if (subRef.current) {
        gsap.set(subRef.current, { opacity: 0, y: 8 });
      }

      if (logoWrap) {
        gsap.set(logoWrap, { visibility: 'visible', opacity: 1 });
      }

      // 1. Kinetic Logo Reveal Timeline
      const tl = gsap.timeline({ delay: 0.08 }).timeScale(1.25);

      if (ribbonPath) {
        tl.to(
          ribbonPath,
          {
            strokeWidth: 14,
            duration: 0.45,
            ease: 'power2.in',
          },
          0
        )
          .to(
            ribbonPath,
            {
              strokeDashoffset: -lenRibbon * 0.3,
              duration: 1.15,
              ease: 'power2.inOut',
            },
            0
          )
          .to(
            ribbonPath,
            {
              strokeWidth: 0,
              duration: 0.35,
              ease: 'power2.in',
            },
            0.82
          );
      }

      tl.to(
        validLetters,
        {
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 0.55,
          stagger: 0.05,
          ease: 'back.out(3)',
        },
        0.35
      );

      if (subRef.current) {
        tl.to(
          subRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out',
          },
          0.75
        );
      }

      // 2. Two-Phase Diagonal Stroke Exit Sequence (Dark -> Champagne -> Reveal)
      const SWEEP_DURATION = 0.6;
      const exitStart = '+=0.15';

      tl.addLabel('exitStart', exitStart);

      tl.to(
        darkPath,
        {
          strokeDashoffset: -lenDark * 0.5,
          strokeWidth: BG_STROKE_END,
          y: 1800,
          x: 900,
          duration: SWEEP_DURATION,
          ease: 'power2.inOut',
        },
        'exitStart'
      );

      if (logoWrap) {
        tl.to(
          logoWrap,
          {
            opacity: 0,
            duration: 0.15,
            ease: 'power1.out',
          },
          `exitStart+=${SWEEP_DURATION * 0.2}`
        );
      }

      tl.to(
        accentPath,
        {
          strokeDashoffset: -lenAccent * 0.5,
          strokeWidth: BG_STROKE_END,
          y: 1800,
          x: -900,
          duration: SWEEP_DURATION,
          ease: 'power2.inOut',
        },
        `exitStart+=${SWEEP_DURATION * 0.25}`
      );

      tl.call(finishLoader);
    }, loaderRef);

    // Hard safety fallback in case GSAP or fonts stall
    const safetyTimer = setTimeout(finishLoader, 4500);

    return () => {
      clearTimeout(safetyTimer);
      ctx.revert();
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={loaderRef}
      className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden pointer-events-auto"
      style={{ width: '100%', height: '100dvh' }}
      aria-hidden="true"
    >
      {/* Two-Layer Diagonal Stroke Curtain */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-[1]">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1500 1093"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          className="w-full h-full block"
        >
          <path
            ref={accentBgRef}
            d="M1500 0C687.437 32.0206 767.477 1069.1 4.43459e-05 1093"
            stroke="#c0a080"
            strokeWidth="3000"
            strokeLinecap="round"
          />
          <path
            ref={darkBgRef}
            d="M0 0C812.563 32.0206 732.523 1069.1 1500 1093"
            stroke="#0a0a0a"
            strokeWidth="3000"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Centered Kinetic Logo + Tracer Ribbon */}
      <div
        ref={logoWrapRef}
        className="relative z-[2] flex flex-col items-center justify-center px-6 pointer-events-none select-none"
        style={{ visibility: 'hidden' }}
      >
        {/* Tracer Ribbon Path */}
        <svg
          viewBox="0 0 900 220"
          fill="none"
          className="w-[min(86vw,680px)] h-auto absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none overflow-visible"
        >
          <path
            ref={ribbonRef}
            d="M-60 175 C 140 15, 310 215, 455 110 C 600 5, 760 195, 960 45"
            stroke="#c0a080"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Staggered Bouncy Letters */}
        <div className="relative flex items-center justify-center font-display font-black tracking-tighter text-[clamp(2.5rem,7vw,5.25rem)] leading-none">
          {LETTERS.map((item, i) => (
            <span
              key={i}
              ref={(el) => (letterRefs.current[i] = el)}
              className={`inline-block will-change-transform ${item.accent ? 'text-accent' : 'text-white'}`}
            >
              {item.char}
            </span>
          ))}
        </div>

        {subtitle && (
          <span
            ref={subRef}
            className="mt-3 font-mono text-xs sm:text-sm tracking-[0.4em] uppercase text-white/50"
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default PageLoader;
