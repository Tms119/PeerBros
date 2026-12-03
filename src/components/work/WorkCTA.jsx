import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const WorkCTA = () => {
  const sectionRef = useRef(null);
  const headlineRef = useRef(null);
  const subRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (!sectionRef.current || !headlineRef.current || !subRef.current || !btnRef.current)
      return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
      });

      tl.fromTo(
        headlineRef.current,
        { y: 60, opacity: 0, skewY: 3 },
        { y: 0, opacity: 1, skewY: 0, duration: 1, ease: 'power4.out' }
      )
        .fromTo(
          subRef.current,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
          '-=0.5'
        )
        .fromTo(
          btnRef.current,
          { y: 20, opacity: 0, scale: 0.95 },
          { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.5)' },
          '-=0.4'
        );

      // Ambient glow pulse
      gsap.to('.cta-glow', {
        scale: 1.1,
        opacity: 0.08,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-20 sm:py-32 lg:py-40 px-4 sm:px-6 bg-background overflow-hidden"
    >
      {/* Glow */}
      <div className="cta-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-accent rounded-full blur-[120px] opacity-[0.06] pointer-events-none will-change-transform" style={{ transform: 'translate(-50%, -50%) translateZ(0)' }} />

      {/* Top border */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Label */}
        <div className="flex items-center justify-center gap-3 mb-8 sm:mb-12">
          <div className="h-px w-8 sm:w-12 bg-accent/50" />
          <span className="text-accent/70 font-mono text-xs tracking-[0.4em] uppercase">
            Work With Us
          </span>
          <div className="h-px w-8 sm:w-12 bg-accent/50" />
        </div>

        {/* Headline */}
        <div className="overflow-hidden mb-4 sm:mb-6">
          <h2
            ref={headlineRef}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-display font-black text-white tracking-tighter leading-none will-change-transform"
            style={{ opacity: 0 }}
          >
            Want to be<br />
            <span className="text-accent">Next?</span>
          </h2>
        </div>

        <p
          ref={subRef}
          className="text-white/50 text-base sm:text-lg lg:text-xl max-w-xl mx-auto leading-relaxed mb-10 sm:mb-14"
          style={{ opacity: 0 }}
        >
          We'd rather build a few things well than rush through a dozen unfinished sites.
          Got a project that actually needs doing? Hit us up.
        </p>

        <div
          ref={btnRef}
          className="flex flex-wrap items-center justify-center gap-3.5"
          style={{ opacity: 0 }}
        >
          <a
            href="mailto:sayem@peerbros.com"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-black font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-accent transition-colors duration-300"
          >
            <span>Book a Call</span>
            <span className="w-2 h-2 rounded-full bg-black" />
          </a>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-accent/45 bg-accent/10 text-accent font-mono text-xs sm:text-sm uppercase tracking-wider hover:bg-accent hover:text-black transition-colors duration-300"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default WorkCTA;
