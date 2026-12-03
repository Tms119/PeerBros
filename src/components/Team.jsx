import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Briefcase, Code2, Layers, Rocket, TrendingUp } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const leaders = [
  {
    id: '01',
    name: 'Mohammad Sayem',
    role: 'CEO & CTO',
    badge: '6+ Years in Industry',
    bio: 'Founder of PeerBros and OutreachOS. Built multiple businesses over 6+ years and previously worked at two multi billion dollar international companies, building SaaS tools, stores, and AI automation systems.',
    note: 'Leads team, system architecture, product UX, hands on engineering, and acquisition.',
    highlights: [
      { label: 'Management & Infra', Icon: Layers },
      { label: 'Creator · OutreachOS', href: 'https://outreachos.tech', Icon: Rocket },
      { label: 'Full Stack & Acquisition', Icon: Code2 },
    ],
  },
  {
    id: '02',
    name: 'Md. Sugadullah Chowdhury',
    role: 'Managing Director',
    badge: '18+ Years Building Businesses',
    bio: 'Over 18 years starting, running, and scaling real businesses from the ground up. Brings grounded commercial sense so nothing gets built just for show.',
    note: 'Leads operations, client growth, and business strategy.',
    highlights: [
      { label: '18+ Years Experience', Icon: Briefcase },
      { label: 'Business Scaling & Ops', Icon: TrendingUp },
      { label: 'Client Strategy', Icon: Layers },
    ],
  },
];

const Team = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.leader-reveal',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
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

  return (
    <section
      id="team"
      ref={sectionRef}
      className="relative w-full bg-[#050505] py-20 sm:py-28 lg:py-36 border-t border-white/[0.06] overflow-hidden"
    >
      {/* Subtle champagne radial glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[420px] opacity-[0.06]"
        style={{ background: 'radial-gradient(ellipse at center, #c0a080 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="leader-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px w-8 bg-accent/60" />
              <span className="text-accent font-mono text-xs tracking-[0.35em] uppercase">
                Leadership
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-7xl font-display font-black text-white uppercase tracking-tighter leading-[0.9]">
              Who Runs <span className="text-accent">PeerBros</span>
            </h2>
          </div>

          <p className="text-white/50 text-sm sm:text-base max-w-sm leading-relaxed">
            No bloated layers of account managers. You work directly with the two people running the company and shipping the work.
          </p>
        </div>

        {/* Two Executive Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {leaders.map((person) => (
            <div
              key={person.id}
              className="leader-reveal group relative rounded-3xl border border-white/10 hover:border-accent/45 bg-[#0d0d10] p-7 sm:p-10 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
            >
              {/* Watermark index */}
              <span className="pointer-events-none select-none absolute top-4 right-7 font-display font-black text-7xl sm:text-8xl leading-none text-white/[0.03] group-hover:text-accent/10 transition-colors duration-300">
                {person.id}
              </span>

              <div className="relative z-10">
                {/* Role & Tenure Badges */}
                <div className="flex flex-wrap items-center gap-2.5 mb-6">
                  <span className="px-3.5 py-1.5 rounded-full bg-accent text-black font-mono text-xs font-bold uppercase tracking-wider">
                    {person.role}
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full border border-accent/35 bg-accent/10 text-accent font-mono text-xs uppercase tracking-wider">
                    {person.badge}
                  </span>
                </div>

                {/* Name */}
                <h3 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-display font-black text-white tracking-tight leading-[1.02] mb-5">
                  {person.name}
                </h3>

                {/* Bio */}
                <p className="text-base sm:text-lg text-white/75 font-light leading-relaxed mb-4">
                  {person.bio}
                </p>

                <p className="text-sm text-white/45 leading-relaxed mb-8">
                  {person.note}
                </p>
              </div>

              {/* Credential Chips */}
              <div className="relative z-10 pt-5 border-t border-white/[0.08] flex flex-wrap gap-2.5">
                {person.highlights.map((item, idx) => {
                  const Icon = item.Icon;
                  if (item.href) {
                    return (
                      <a
                        key={idx}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-accent/10 border border-accent/30 text-accent hover:bg-accent hover:text-black font-mono text-xs transition-colors duration-300"
                      >
                        <Icon size={13} />
                        <span>{item.label}</span>
                        <ArrowUpRight size={12} />
                      </a>
                    );
                  }
                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.04] border border-white/10 text-white/75 font-mono text-xs"
                    >
                      <Icon size={13} className="text-accent" />
                      <span>{item.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Team;
