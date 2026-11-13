# PeerBros

Agency website for PeerBros, featuring client case studies, service breakdowns, and an AI-powered lead qualification chat.

**Live:** https://peerbros.com

---

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS
- **Motion & 3D:** Three.js (@react-three/fiber, @react-three/drei), GSAP ScrollTrigger, Lenis smooth scroll
- **Backend & Database:** Convex (real-time database and serverless functions)
- **APIs:** Google Gemini API, Groq SDK, Resend
- **Deployment:** Vercel

---

## Features

- Interactive 3D graphics and custom cursor micro-interactions
- Scroll-driven animations across portfolio and process sections
- AI chat widget that qualifies inbound client leads and stores transcripts in Convex
- Responsive portfolio showcasing web apps, CRMs, and SaaS deliverables

---

## Run Locally

```bash
git clone https://github.com/Tms119/PeerBros.git
cd PeerBros
npm install
npx convex dev   # starts Convex backend
npm run dev      # starts Vite dev server
```
