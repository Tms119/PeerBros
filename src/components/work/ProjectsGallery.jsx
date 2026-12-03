import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '../../data/projects';
import { ProjectEmblem } from './ProjectIcons';

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_PATH =
  'M1601 15C1241.24 56.6913 1025.14 308.977 1139.71 377.393C1191.45 408.29 1240.74 339.444 1181.39 282.059C1075.45 179.627 937.582 215.243 741.458 298.287C701.638 315.147 622.383 350.59 552.298 410.201C487.298 465.486 487.725 549.018 534.765 563.77C581.804 578.523 632.714 579.634 681.058 587.392C729.731 595.202 767.011 617.17 797.836 657.756C833.766 705.065 838.864 772.034 862.127 825.767C890.491 891.283 966.341 911.2 1033.5 915.638C1130.56 922.052 1195.74 891.215 1286.16 899.069C1347.7 904.414 1457.75 932.208 1466.92 1059.42C1477.81 1210.68 1340.4 1252.99 1221.76 1286.05C1118.2 1314.91 997.775 1397.54 862.127 1334.5C757.468 1285.86 666.411 1293.34 650.401 1384.21C634.391 1475.07 710.968 1532.13 837.283 1542.81C963.598 1553.5 1146.44 1534.93 1181.39 1676C1226.53 1858.21 954.075 1839.5 797.836 1839.5C661.891 1839.5 422.283 1807.72 385.5 1700C340.427 1568 635.939 1584.37 465.5 1917C414.516 2016.5 310 2165.31 15 2165.31';

const MOBILE_PATH =
  'M542.705 10C465.727 48.981 92.8237 79.5116 92.8237 185.592C92.8237 291.673 352.712 336 346.322 440.868C339.933 545.736 104.278 543.251 92.8237 652.131C79.6013 777.82 353.287 765.564 346.322 898.5C339.358 1031.44 63.9084 911.5 68 1046C72.0916 1180.5 335.245 1170.41 328.309 1279.59C320.5 1402.5 -37.4522 1513.46 -135.704 1545.09';

// Layout coordinates & split typography tokens matching the winding SVG curves
const PROJECT_LAYOUT = {
  '01': {
    prefix: 'OUTREACH',
    suffix: 'OS',
    hasSpace: false,
    desktopOffset: 'translateX(21%)',
    pillSide: 'right-0',
    mobileOffset: 'translate-x-[12%]',
  },
  '02': {
    prefix: 'THEMES',
    suffix: 'ZOO',
    hasSpace: false,
    desktopOffset: 'translateX(-18%)',
    pillSide: '-right-10',
    mobileOffset: '-translate-x-[12%]',
  },
  '03': {
    prefix: 'WHOGO',
    suffix: 'HOST',
    hasSpace: false,
    desktopOffset: 'translateX(4%)',
    pillSide: '-right-12',
    mobileOffset: 'translate-x-[14%]',
  },
  '04': {
    prefix: 'EAROSE',
    suffix: 'LTD',
    hasSpace: true,
    desktopOffset: 'translateX(24%)',
    pillSide: 'right-0',
    mobileOffset: '-translate-x-[4%]',
  },
  '05': {
    prefix: 'RRS',
    suffix: 'TEK',
    hasSpace: true,
    desktopOffset: 'translateX(-11%)',
    pillSide: '-right-12',
    mobileOffset: 'translate-x-[12%]',
  },
  '06': {
    prefix: 'TRIXX',
    suffix: 'WARE',
    hasSpace: false,
    desktopOffset: 'translateX(17%)',
    pillSide: 'right-0',
    mobileOffset: 'translate-x-[10%]',
  },
  '07': {
    prefix: 'DAR AL',
    suffix: 'NAJAH',
    hasSpace: true,
    desktopOffset: 'translateX(-20%)',
    pillSide: '-right-14',
    mobileOffset: '-translate-x-[8%]',
  },
};

const titleCutoutDesktop = {
  paintOrder: 'stroke fill',
  WebkitTextStroke: '8px #0a0a0a',
};

const titleCutoutMobile = {
  paintOrder: 'stroke fill',
  WebkitTextStroke: '6px #0a0a0a',
};

const PortalDiscStart = () => (
  <svg viewBox="0 0 33 38" fill="none" className="w-full h-auto" aria-hidden="true">
    <ellipse cx="20.5" cy="34.5" rx="12.5" ry="3.5" fill="#000000" />
    <ellipse
      cx="12.4585"
      cy="18.0159"
      rx="12.4357"
      ry="18"
      transform="rotate(0.0733968 12.4585 18.0159)"
      fill="#c0a080"
      stroke="#0a0a0a"
      strokeWidth="1.5"
    />
  </svg>
);

const PortalDiscEnd = () => (
  <svg viewBox="0 0 33 38" fill="none" className="w-full h-auto" aria-hidden="true">
    <ellipse cx="12.5" cy="3.5" rx="12.5" ry="3.5" transform="matrix(-1 0 0 1 25 31)" fill="#000000" />
    <ellipse
      cx="12.4357"
      cy="18"
      rx="12.4357"
      ry="18"
      transform="matrix(-0.999999 0.00128102 0.00128102 0.999999 32.9541 0)"
      fill="#c0a080"
      stroke="#0a0a0a"
      strokeWidth="1.5"
    />
  </svg>
);

const ProjectsGallery = () => {
  const desktopBodyRef = useRef(null);
  const desktopPathRef = useRef(null);
  const mobileBodyRef = useRef(null);
  const mobilePathRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // ── Desktop & Tablet (md+): Scrubbed path draw + split-word elastic reveal ──
    mm.add('(min-width: 768px)', () => {
      const container = desktopBodyRef.current;
      const path = desktopPathRef.current;
      if (!container || !path) return;

      const totalLen = path.getTotalLength();
      gsap.set(path, {
        strokeDasharray: totalLen,
        strokeDashoffset: totalLen,
      });

      const layers = gsap.utils.toArray('.desktop-work-layer', container);
      layers.forEach((layer) => {
        const iconSlot = layer.querySelector('.work-inline-icon');
        const pill = layer.querySelector('.work-pill-wrapper');
        const hasSpace = layer.dataset.hasSpace === 'true';

        if (iconSlot) {
          gsap.set(iconSlot, {
            width: hasSpace ? '0.26em' : 0,
            marginLeft: 0,
            marginRight: 0,
            scale: 0,
            opacity: 0,
          });
        }
        if (pill) {
          gsap.set(pill, {
            scale: 0,
            rotation: 0,
            opacity: 0,
          });
        }
      });

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 70%',
          end: 'bottom 70%',
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });

      // Draw active champagne stroke across full scrub duration
      masterTl.to(
        path,
        {
          strokeDashoffset: 0,
          ease: 'none',
          duration: 1,
        },
        0
      );

      // Proximity expansion for each project layer along the path
      const total = layers.length;
      layers.forEach((layer, index) => {
        const iconSlot = layer.querySelector('.work-inline-icon');
        const pill = layer.querySelector('.work-pill-wrapper');
        const point = total > 1 ? index / (total - 1) : 0;
        const stepDuration = 0.14;
        const startTime = Math.max(0, point * 0.84);

        if (iconSlot) {
          masterTl.to(
            iconSlot,
            {
              width: 'clamp(44px, 4.4vw, 66px)',
              marginLeft: '0.22em',
              marginRight: '0.22em',
              scale: 1,
              opacity: 1,
              duration: stepDuration,
              ease: 'back.out(3.5)',
            },
            startTime
          );
        }

        if (pill) {
          masterTl.to(
            pill,
            {
              scale: 1,
              rotation: -5,
              opacity: 1,
              duration: stepDuration,
              ease: 'back.out(3.5)',
            },
            startTime + 0.02
          );
        }
      });
    });

    // ── Mobile (< 768px): S-curve path draw + stacked elastic icon reveal ──
    mm.add('(max-width: 767px)', () => {
      const container = mobileBodyRef.current;
      const path = mobilePathRef.current;
      if (!container || !path) return;

      const totalLen = path.getTotalLength();
      gsap.set(path, {
        strokeDasharray: totalLen,
        strokeDashoffset: totalLen,
      });

      const layers = gsap.utils.toArray('.mobile-work-layer', container);
      layers.forEach((layer) => {
        const iconSlot = layer.querySelector('.work-inline-icon-mobile');
        const tag = layer.querySelector('.work-mobile-tag');
        if (iconSlot) {
          gsap.set(iconSlot, { width: 0, marginLeft: 0, scale: 0, opacity: 0 });
        }
        if (tag) {
          gsap.set(tag, { scale: 0, opacity: 0 });
        }
      });

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 72%',
          end: 'bottom 75%',
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });

      masterTl.to(
        path,
        {
          strokeDashoffset: 0,
          ease: 'none',
          duration: 1,
        },
        0
      );

      const total = layers.length;
      layers.forEach((layer, index) => {
        const iconSlot = layer.querySelector('.work-inline-icon-mobile');
        const tag = layer.querySelector('.work-mobile-tag');
        const point = total > 1 ? index / (total - 1) : 0;
        const stepDuration = 0.14;
        const startTime = Math.max(0, point * 0.84);

        if (iconSlot) {
          masterTl.to(
            iconSlot,
            {
              width: '44px',
              marginLeft: '0.25em',
              scale: 1,
              opacity: 1,
              duration: stepDuration,
              ease: 'back.out(3.5)',
            },
            startTime
          );
        }

        if (tag) {
          masterTl.to(
            tag,
            {
              scale: 1,
              opacity: 1,
              duration: stepDuration,
              ease: 'back.out(2.5)',
            },
            startTime + 0.02
          );
        }
      });
    });

    // Header reveal
    const headerCtx = gsap.context(() => {
      gsap.fromTo(
        '#recent-work-header',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#recent-work-header', start: 'top 85%' },
        }
      );
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    return () => {
      window.removeEventListener('load', onLoad);
      mm.revert();
      headerCtx.revert();
    };
  }, []);

  return (
    <section id="projects" className="relative w-full bg-background pt-24 sm:pt-28 lg:pt-32 pb-20 sm:pb-32 overflow-x-clip">
      {/* Top divider glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Section header (Two26-style asymmetric header in PeerBros styling) */}
      <div id="recent-work-header" className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 mb-10 sm:mb-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-16 lg:gap-28">
            <div className="flex items-center gap-3 md:pt-3">
              <div className="h-px w-8 bg-accent/60" />
              <span className="text-accent font-mono text-xs sm:text-sm tracking-[0.3em] uppercase whitespace-nowrap">
                Client Work
              </span>
            </div>
            <h2 className="text-5xl sm:text-6xl lg:text-8xl font-display font-black text-white tracking-tighter leading-[0.88] uppercase">
              Recent
              <br />
              Work
            </h2>
          </div>
          <p className="text-white/45 text-sm sm:text-base max-w-xs leading-relaxed">
            Real clients, messy problems, and what we actually built to fix them.
          </p>
        </div>
      </div>

      {/* ── DESKTOP & TABLET PATHWAY (md+) ─────────────────────────────────── */}
      <div ref={desktopBodyRef} className="hidden md:block relative w-full max-w-[1440px] mx-auto px-4">
        {/* Base Track + Scroll-Drawn Active Path */}
        <div className="relative w-full">
          {/* Base faint track */}
          <svg
            viewBox="0 0 1616 2187"
            fill="none"
            className="w-full h-auto block opacity-20 pointer-events-none"
            style={{ overflow: 'visible' }}
            aria-hidden="true"
          >
            <path
              d={DESKTOP_PATH}
              stroke="#c0a080"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Active scrubbed stroke */}
          <svg
            viewBox="0 0 1616 2187"
            fill="none"
            className="w-full h-auto block absolute inset-0 pointer-events-none z-[3]"
            style={{
              overflow: 'visible',
              filter: 'drop-shadow(0 0 14px rgba(192, 160, 128, 0.22))',
            }}
            aria-hidden="true"
          >
            <path
              ref={desktopPathRef}
              d={DESKTOP_PATH}
              stroke="#c0a080"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Start & End Portal Discs */}
          <div className="absolute top-0 right-1 z-[4] w-[clamp(22px,2.1vw,33px)] pointer-events-none">
            <PortalDiscStart />
          </div>
          <div className="absolute bottom-0 left-1 z-[4] w-[clamp(22px,2.1vw,33px)] pointer-events-none">
            <PortalDiscEnd />
          </div>

          {/* 7 Staggered Project Layers */}
          <div className="absolute inset-0 z-[10] flex flex-col justify-between py-[8.5%]">
            {projects.map((project) => {
              const cfg = PROJECT_LAYOUT[project.id] || {
                prefix: project.name.toUpperCase(),
                suffix: '',
                hasSpace: false,
                desktopOffset: 'translateX(0)',
                pillSide: 'right-0',
              };

              return (
                <div
                  key={project.id}
                  data-has-space={String(cfg.hasSpace)}
                  className="desktop-work-layer w-full flex items-center justify-center relative"
                >
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative inline-flex items-center justify-center cursor-pointer interactive-hover select-none"
                    style={{ transform: cfg.desktopOffset }}
                  >
                    {/* Prefix Title Token */}
                    <span
                      className="font-display font-black uppercase text-accent group-hover:text-white transition-colors duration-300 text-[clamp(2.25rem,4.5vw,4.3rem)] leading-[0.85] tracking-tight whitespace-nowrap"
                      style={titleCutoutDesktop}
                    >
                      {cfg.prefix}
                    </span>

                    {/* Expanding Inline Animated Emblem */}
                    <span
                      className="work-inline-icon inline-flex items-center justify-center overflow-hidden flex-shrink-0 align-middle"
                      style={{
                        height: 'clamp(44px, 4.4vw, 66px)',
                        transformOrigin: 'center center',
                        willChange: 'transform, width, opacity',
                      }}
                    >
                      <ProjectEmblem projectId={project.id} />
                    </span>

                    {/* Suffix Title Token */}
                    {cfg.suffix && (
                      <span
                        className="font-display font-black uppercase text-accent group-hover:text-white transition-colors duration-300 text-[clamp(2.25rem,4.5vw,4.3rem)] leading-[0.85] tracking-tight whitespace-nowrap"
                        style={titleCutoutDesktop}
                      >
                        {cfg.suffix}
                      </span>
                    )}

                    {/* Tilted Capsule Description Pill */}
                    <div
                      className={`work-pill-wrapper absolute top-[calc(100%+6px)] ${cfg.pillSide} z-20 pointer-events-auto`}
                      style={{
                        maxWidth: 'clamp(230px, 21vw, 310px)',
                        width: 'max-content',
                        transformOrigin: 'center center',
                        willChange: 'transform, opacity',
                      }}
                    >
                      <div className="rounded-full border border-accent/70 group-hover:border-accent bg-obsidian/95 backdrop-blur-md px-4 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.75)] transition-all duration-300 group-hover:-translate-y-0.5 flex items-center gap-2.5">
                        <p className="text-[11px] lg:text-xs font-medium text-foreground/90 leading-snug">
                          {project.tagline}
                        </p>
                        <ArrowUpRight
                          size={14}
                          className="text-accent flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                        />
                      </div>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── MOBILE PATHWAY (< 768px) ───────────────────────────────────────── */}
      <div ref={mobileBodyRef} className="md:hidden relative w-full overflow-hidden">
        <div className="relative w-full">
          {/* Base faint mobile S-curve */}
          <svg
            viewBox="0 0 407 1556"
            fill="none"
            className="w-full h-auto block opacity-20 pointer-events-none"
            style={{ overflow: 'visible' }}
            aria-hidden="true"
          >
            <path
              d={MOBILE_PATH}
              stroke="#c0a080"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Active scrubbed mobile S-curve */}
          <svg
            viewBox="0 0 407 1556"
            fill="none"
            className="w-full h-auto block absolute inset-0 pointer-events-none z-[3]"
            style={{
              overflow: 'visible',
              filter: 'drop-shadow(0 0 10px rgba(192, 160, 128, 0.25))',
            }}
            aria-hidden="true"
          >
            <path
              ref={mobilePathRef}
              d={MOBILE_PATH}
              stroke="#c0a080"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* 7 Stacked Mobile Project Blocks */}
          <div className="absolute inset-0 z-[10] flex flex-col justify-between py-[11%] px-4">
            {projects.map((project) => {
              const cfg = PROJECT_LAYOUT[project.id] || {
                prefix: project.name.toUpperCase(),
                suffix: '',
                mobileOffset: 'translate-x-0',
              };
              const cleanHost = project.url.replace(/^https?:\/\//, '');

              return (
                <div
                  key={project.id}
                  className="mobile-work-layer w-full flex justify-center"
                >
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex flex-col items-center text-center ${cfg.mobileOffset}`}
                  >
                    <span className="inline-flex items-center justify-center">
                      <span
                        className="font-display font-black uppercase text-accent text-[2.45rem] leading-[0.88] tracking-tight"
                        style={titleCutoutMobile}
                      >
                        {cfg.prefix}
                      </span>
                      <span
                        className="work-inline-icon-mobile inline-flex items-center justify-center overflow-hidden flex-shrink-0"
                        style={{
                          height: '44px',
                          transformOrigin: 'center center',
                          willChange: 'transform, width, opacity',
                        }}
                      >
                        <ProjectEmblem projectId={project.id} />
                      </span>
                    </span>
                    {cfg.suffix && (
                      <span
                        className="font-display font-black uppercase text-accent text-[2.45rem] leading-[0.88] tracking-tight"
                        style={titleCutoutMobile}
                      >
                        {cfg.suffix}
                      </span>
                    )}
                    <span className="work-mobile-tag mt-2 inline-flex items-center gap-1 rounded-full border border-accent/60 bg-obsidian/95 px-3 py-1 text-[11px] font-mono text-foreground/85">
                      {cleanHost}
                      <ArrowUpRight size={11} className="text-accent" />
                    </span>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectsGallery;
