import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const Footer = () => {
    const containerRef = useRef(null);

    useEffect(() => {
        if (!containerRef.current) return;
        const ctx = gsap.context(() => {
            gsap.fromTo('.footer-reveal',
                { y: 100, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 1.5, stagger: 0.2, ease: 'power4.out',
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: 'top 70%',
                    }
                }
            );
        }, containerRef);
        return () => ctx.revert();
    }, []);

    return (
        <footer ref={containerRef} className="relative bg-black pt-32 pb-12 px-6 overflow-hidden md:min-h-screen flex flex-col justify-between" style={{ transform: 'translateZ(0)', WebkitTransform: 'translateZ(0)' }}>
            {/* Massive Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] md:w-[1000px] h-[600px] md:h-[1000px] bg-accent/20 blur-[60px] md:blur-[200px] rounded-full pointer-events-none opacity-50 will-change-transform" style={{ transform: 'translate(-50%, -50%) translateZ(0)' }} />

            <div className="max-w-7xl mx-auto w-full relative z-10 flex-grow flex flex-col items-center justify-center text-center">

                <h2 className="text-5xl md:text-8xl lg:text-[10rem] font-display font-bold text-white tracking-tighter leading-[0.85] mb-8 md:mb-12 footer-reveal">
                    Stop <span className="italic font-light text-white/50">Losing</span> <br />
                    Time and Money.
                </h2>

                <p className="text-lg md:text-4xl text-white/60 max-w-sm md:max-w-4xl mx-auto mb-10 md:mb-16 font-light leading-relaxed footer-reveal px-4">
                    The market rewards fast, efficient businesses. We build the systems to get you there. Ready to grow?
                </p>

                <div className="footer-reveal flex flex-wrap items-center justify-center gap-3.5">
                    <a
                        href="mailto:sayem@peerbros.com"
                        className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-black font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-accent transition-colors duration-300 shadow-[0_0_40px_rgba(255,255,255,0.08)] hover:shadow-[0_0_50px_rgba(192,160,128,0.25)]"
                    >
                        <span>Contact Us</span>
                        <span className="w-2 h-2 rounded-full bg-black" />
                    </a>
                </div>
            </div>

            <div className="w-full relative z-10 pt-12 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-white/40 text-sm footer-reveal mt-auto max-w-7xl mx-auto gap-8 md:gap-0">
                <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 mb-2 md:mb-0 text-center md:text-left">
                    <span className="text-2xl font-display font-bold tracking-tighter text-white">PEER<span className="text-accent">BROS</span></span>
                    <span className="tracking-widest uppercase text-[10px] md:text-sm">&copy; {new Date().getFullYear()} Architected for Scale.</span>
                </div>


            </div>
        </footer>
    );
};

export default Footer;
