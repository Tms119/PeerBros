import React from 'react';

/**
 * Bespoke animated SVG emblems for each recent work item,
 * rendered inline between split title tokens in PeerBros' champagne palette.
 */
export const ProjectEmblem = ({ projectId }) => {
  switch (projectId) {
    case '01': // OutreachOS — pulsing signal + paper plane
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <circle cx="32" cy="32" r="28" fill="#141416" stroke="#c0a080" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="20" stroke="#c0a080" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.55">
            <animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="8s" repeatCount="indefinite" />
          </circle>
          <path d="M18 33L46 19L37 46L30 35L18 33Z" fill="#c0a080" stroke="#0a0a0a" strokeWidth="1.5" strokeLinejoin="round">
            <animateTransform attributeName="transform" type="translate" values="0 0; 2 -2; 0 0" dur="2.2s" repeatCount="indefinite" />
          </path>
        </svg>
      );

    case '02': // ThemesZoo — animated isometric storefront blocks
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <rect x="6" y="6" width="52" height="52" rx="14" fill="#141416" stroke="#c0a080" strokeWidth="2.5" />
          <rect x="16" y="16" width="14" height="14" rx="3" fill="#c0a080">
            <animate attributeName="opacity" values="1;0.5;1" dur="2.4s" repeatCount="indefinite" />
          </rect>
          <rect x="34" y="16" width="14" height="14" rx="3" stroke="#c0a080" strokeWidth="2.5" />
          <rect x="16" y="34" width="14" height="14" rx="3" stroke="#c0a080" strokeWidth="2.5" />
          <rect x="34" y="34" width="14" height="14" rx="3" fill="#c0a080">
            <animate attributeName="opacity" values="0.5;1;0.5" dur="2.4s" repeatCount="indefinite" />
          </rect>
        </svg>
      );

    case '03': // WhoGoHost — orbital globe + live node
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <circle cx="32" cy="32" r="26" fill="#141416" stroke="#c0a080" strokeWidth="2.5" />
          <ellipse cx="32" cy="32" rx="12" ry="26" stroke="#c0a080" strokeWidth="2">
            <animate attributeName="rx" values="12;16;12" dur="3.5s" repeatCount="indefinite" />
          </ellipse>
          <line x1="6" y1="32" x2="58" y2="32" stroke="#c0a080" strokeWidth="2" />
          <circle cx="44" cy="20" r="4" fill="#c0a080">
            <animate attributeName="r" values="3.5;5;3.5" dur="1.8s" repeatCount="indefinite" />
          </circle>
        </svg>
      );

    case '04': // Earose Ltd — rotating geometric cube package
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <rect x="6" y="6" width="52" height="52" rx="26" fill="#141416" stroke="#c0a080" strokeWidth="2.5" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-6 32 32; 6 32 32; -6 32 32" dur="3s" repeatCount="indefinite" />
            <path d="M32 15L47 23.5V40.5L32 49L17 40.5V23.5L32 15Z" stroke="#c0a080" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M17 23.5L32 32L47 23.5M32 32V49" stroke="#c0a080" strokeWidth="2" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case '05': // RRS Tek — security shield with active scan line
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <circle cx="32" cy="32" r="27" fill="#141416" stroke="#c0a080" strokeWidth="2.5" />
          <path d="M32 14L46 20V32C46 41 39.5 47.5 32 50C24.5 47.5 18 41 18 32V20L32 14Z" fill="#0a0a0a" stroke="#c0a080" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="21" y1="26" x2="43" y2="26" stroke="#c0a080" strokeWidth="2.5" strokeLinecap="round">
            <animate attributeName="y1" values="23;40;23" dur="2.2s" repeatCount="indefinite" />
            <animate attributeName="y2" values="23;40;23" dur="2.2s" repeatCount="indefinite" />
          </line>
        </svg>
      );

    case '06': // Trixxware — digital bolt / instant drop badge
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <rect x="6" y="6" width="52" height="52" rx="14" fill="#141416" stroke="#c0a080" strokeWidth="2.5" />
          <path d="M35 13L19 35H31L28 51L45 28H33L35 13Z" fill="#c0a080" stroke="#0a0a0a" strokeWidth="1.5" strokeLinejoin="round">
            <animate attributeName="opacity" values="1;0.65;1" dur="1.6s" repeatCount="indefinite" />
          </path>
        </svg>
      );

    case '07': // Dar Al Najah — spinning print swatch / registration mark
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
          <circle cx="32" cy="32" r="27" fill="#141416" stroke="#c0a080" strokeWidth="2.5" />
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="10s" repeatCount="indefinite" />
            <rect x="24" y="14" width="16" height="36" rx="8" stroke="#c0a080" strokeWidth="2" />
            <rect x="14" y="24" width="36" height="16" rx="8" stroke="#c0a080" strokeWidth="2" />
          </g>
          <circle cx="32" cy="32" r="5" fill="#c0a080" />
        </svg>
      );
  }
};
