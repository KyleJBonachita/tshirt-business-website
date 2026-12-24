# Tinta & Tela: a Metro Manila T-shirt print studio website

![Tinta & Tela hero: a black heavyweight tee with a Maynila sunset print, set in a textured paper collage](docs/preview.jpg)

**Tinta & Tela** ("ink & fabric" in Filipino) is a concept brand and website for a premium T-shirt printing studio that only serves Metro Manila. The site is built to sell the two things that make a printed shirt worth keeping: the quality of the blank and the quality of the print.

## The brief

Create a website for a Manila-only printing business that highlights the shirt and the print, with strong UI/UX and structure, plenty of motion, and a Canva-like, textured look.

## What I built

- **A textured, collage-style design system.** Paper grain, fibres, halftone dots, torn-paper seams, washi tape, die-cut stickers, rubber stamps, registration and crop marks. Every texture is generated in code (canvas, CSS and SVG), so the site uses no stock photos.
- **Vector shirt mockups.** Three fits (classic, regular, boxy) drawn in SVG with folds, double-needle stitching, a ribbed collar and a printed neck label. Prints sit under the fabric shading, so they look printed rather than pasted on.
- **A hero that prints itself.** An animated squeegee pulls the print onto the shirt, then a wet-ink sheen sweeps across. Tap the shirt to re-print it in another colourway.
- **The shirt, up close.** Blank and colour pickers, a guided hotspot tour of the construction details, a draggable loupe that magnifies the actual knit, a GSM gauge, a size chart and a "hold it to the light" comparison.
- **The print, compared.** Macro close-ups of screen print, DTF and DTG with ratings, plus a wash-test slider that cracks and fades a typical print beside a well-cured one (labelled as an illustration).
- **A scroll-driven process story.** One stage walks through upload, the proof and its approval stamp, the screen and squeegee, curing and quality checks, then bagging and delivery across Manila.
- **A Canva-style design studio.** Templates, text in five fonts with ink colours and curved text, Manila-themed stickers (jeepney, sampaguita, halo-halo, kape and more), logo uploads, drag/resize/rotate with snapping guides, layers, undo/redo, keyboard shortcuts, front and back, live pricing and autosave.
- **Honest pricing.** An estimate builder covering quantity tiers, screen setup, rush orders and delivery, summarised on a thermal-receipt card.
- **Manila only, on purpose.** A hex map of Metro Manila's 16 cities and 1 municipality, with an area checker that understands districts and landmarks (Cubao, BGC, Alabang) and politely turns away addresses outside the metro.
- **A complete order flow.** A validated request form (Philippine mobile numbers) that picks up the studio design and flips into an order ticket, ready to email or copy.
- **One shared state.** Pick a blank or colour anywhere and the studio, pricing, order form and floating summary all follow.

## Screenshots

| The shirt | The print |
| --- | --- |
| ![Shirt section with hotspot tour and a loupe magnifying the knit](docs/shirt.jpg) | ![Screen print, DTF and DTG macro close-ups](docs/print-methods.jpg) |
| ![Wash test: a typical print cracked and faded beside a crisp one](docs/wash-test.jpg) | ![Process stage mid-scroll: curing, checks and a printed shirt](docs/process.jpg) |

| Design studio | Sample designs |
| --- | --- |
| ![Canva-style studio with a selected sticker on a black tee](docs/studio.jpg) | ![Gallery of sample designs pinned on a halftone board](docs/gallery.jpg) |
| ![Pricing builder with a thermal-receipt estimate](docs/pricing.jpg) | ![Metro Manila hex map with a delivery route to Taguig](docs/coverage.jpg) |

![Mobile views: hero, design studio and coverage map](docs/mobile.jpg)

## Tech

- Vite and vanilla JavaScript modules
- GSAP (ScrollTrigger, SplitText) and Lenis smooth scrolling for motion
- Hand-built SVG for shirts, stickers, prints and the map; canvas-painted textures
- Lucide icons and self-hosted variable fonts (Archivo, Fraunces, Caveat, Space Mono)
- Unit tests (node:test) for the pricing model and the Metro Manila area lookup
- Static build, set up for Cloudflare Workers static assets

## Accessibility and performance

Semantic landmarks and headings, full keyboard support (tabs, radio groups, the area combobox, the FAQ accordion and studio shortcuts), visible focus states, live regions for results, and a reduced-motion mode that shows everything without animation. Textures are painted once at load, and every graphic is vector, so the page stays sharp at any size.

## Status

Concept site and portfolio piece. The brand, prices, turnaround times and contact details were written for the concept and are not a real business.
