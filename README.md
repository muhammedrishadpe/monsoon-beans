# Monsoon Beans website

React, TypeScript, Three.js (React Three Fiber), GSAP ScrollTrigger, Tailwind CSS.

    npm install
    npm run dev            # local development
    npm run build          # the site to upload, in dist/
    npm run build:single   # everything in one HTML file, in dist-single/

Every push to `main` publishes the site to https://muhammedrishadpe.github.io/monsoon-beans/ (needs Settings > Pages > Source: GitHub Actions, once).

Where things are:

- `src/data.ts`: every text, address, phone number and video link
- `src/pages/score.ts`: the scroll timeline (colours, camera, when things open)
- `src/three/Cherry.tsx`: coffee cherry, rain, and the three bean species
- `src/three/Machine.tsx`: espresso machine. `MOVES` says where each part goes
- `src/pages/Pages.tsx`: founder story and Impressum
- `src/index.css`: colours and type sizes
- `scripts/render_stills.py`: re-renders the still images for reduced motion

Before going live:

1. Privacy and cookie pages still link to the current WordPress pages. If WordPress goes away, move those texts over first.
2. The contact form opens the visitor's mail app. Connect it to a form service if messages should arrive without that.
3. The nine team films load from monsoonbeans.de/wp-content/uploads. Keep that folder or move the files and change the links in `src/data.ts`.
4. The logo was traced from a screenshot. Replace `src/assets/logo.ts` with the original vector if you have it.

Rights: the 3D models, textures, drawings and stills were made for this project. The founder photo, film stills and texts come from monsoonbeans.de.
Fonts: Manjari and Anek Latin, SIL Open Font License. GSAP: gsap.com/standard-license.
