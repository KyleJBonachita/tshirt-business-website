# BAID: tees from Siquijor about getting better

**Live site:** https://baidph.siquijor.workers.dev

![BAID home page: an illustrated Siquijor beach by day, with the four Drop 01 tees pegged on a clothesline between two coconut palms and a paper card reading "Four tees, hung out to dry."](docs/preview.jpg)

**BAID** is Bisaya for *to sharpen*. It's the clothing brand I'm starting: black tees with one idea printed on the back, for anyone getting better at what they do. It started on Siquijor, across the strait from Negros Oriental, and it's made for everyone. This is its website, plus **BAID Print**, its custom-shirt side (from 1 piece).

## Why I made it

*Baid* is Bisaya for "to sharpen". Nobody is born sharp: you get there by making things, breaking them and trying again, and I wanted something I could wear that says that. Read as letters, it's also Build · Automate · Iterate · Deploy, which is how I work.

I didn't want a shop template that looks like every other clothing store. I wanted the site to feel like Siquijor: warm, illustrated and full of texture, with a story behind every tee. The tees still had to be the star, shown on a model front and back with the price, sizes and where to buy. And the site had to explain what BAID is, where it came from and what its lines mean: LIKHA, SURI and LUTAS.

## What's on the site

1. **A night-to-day hero.** An illustrated Siquijor plays out one night to the next day in four moments, with step chips to replay one and a Skip button:
   - **Night:** fireflies and a moon carrying the BAID mark. "An island known for small lights."
   - **First light:** the sun comes up over Cuernos de Negros. "*baid* means to sharpen."
   - **Morning:** a bangka goes out. "Nobody is born sharp."
   - **Drop 01:** the four tees drop onto a clothesline between the coconut palms.
2. **The tees, front and back.** Each tee gets a shop card with:
   - a drag slider between the model's front (small BAID logo on the chest) and back (the full print), like a before/after photo
   - the status, price, sizes and where to buy, with pre-order by email
   - the idea behind the design, and a size table
3. **What is BAID.**
   - An index card for the word *baid*, with its Tagalog twin *hasa*.
   - The origin story.
   - The name read as letters: Build · Automate · Iterate · Deploy.
   - What the three parts of the logo mean.
4. **The lines.** Flip cards turn each Tagalog line name over to its Bisaya twin: LIKHA → HIMO, SURI → SUSI, LUTAS → SULBAD.
5. **Lookbook.** Polaroids of every tee, front and back, each captioned with where it was set.
6. **BAID Print.** Custom shirts from 1 piece:
   - prices and a quick-quote calculator
   - a shirt preview tool with Bisaya and Tagalog phrases
   - how to order, and an FAQ

## Drop 01

| Tee | The idea on the back |
| --- | --- |
| BAID T-V1 · Island of Fire | Siquijor's old name, Isla del Fuego, from the fireflies in its molave trees |
| LIKHA T-V1 · Create the Best Version of You | A tree's rings as a life: day one, the hard years, what broke you, the year you almost quit, today |
| LIKHA T-V2 · You Are Your Greatest Likha | Someone carving themselves out of the stone they sit on |
| LIKHA T-V3 · Make It First. Fix It Later. | Half a builder's drawing, half a bangka already at sea; the LIKHA oath *himo-a una, ayoha unya* |

## Screenshots

| | |
| --- | --- |
| ![The hero at night: a dark sea, Cuernos de Negros, fireflies around the palms and the moon with the BAID mark](docs/hero-night.jpg) | ![The hero at first light: the sun rising behind Negros and a bangka setting out](docs/hero-dawn.jpg) |
| ![Tee cards with front/back sliders, price, sizes and where to buy](docs/tees.jpg) | ![What is BAID: the word card, origin, B·A·I·D and the three parts of the logo](docs/about.jpg) |
| ![Line cards: LIKHA flipped to HIMO, SURI and LUTAS](docs/lines.jpg) | ![Lookbook polaroids of the tees on a green band](docs/lookbook.jpg) |

![BAID Print: custom shirts from 1 piece](docs/print.jpg)

![Mobile: the hero at night, the tees on the clothesline, and a tee card](docs/mobile.jpg)

## How the photos were made

The first batch isn't printed yet, so I made the model photos as composites:

1. **Same model, front and back.** Each model comes from a free Pexels turntable video of someone in a plain black tee. Front and back are two frames of one turn, so the pose, light and framing match, which is what the slider needs.
2. **Prints to spec.** The real print files go where the print spec puts them, bent to follow the folds and light:
   - the logo on the left chest, 3 in below the collar
   - the back print 11 in wide, 3.5 in below the collar
3. **Real places.** I cut the models out (hair edges cleaned, faces protected) and set them into Pexels photos:
   - a Siquijor beach facing Negros
   - old trees on a Visayas beach
   - a rocky Philippine coast
   - a bangka under coconut palms

   Each scene has lens blur, matched colour and grain.

The site labels them as mockups. Real photos of the first batch will replace them.

## Design and build notes

- **Hand-built illustration.**
  - The hero is layered SVG (Negros, sea, shore, palms, a bangka) under CSS sky, sun, moon, clouds and fireflies.
  - One GSAP timeline moves every colour through the day by tweening CSS variables.
  - The scene is drawn in its own coordinate space, so the sun, horizon and clothesline line up on any screen.
- **Textures, not effects.**
  - Paper grain, sand speckles and water ripples are painted once on canvas and used as CSS backgrounds.
  - Bands meet along wave-shaped edges.
- **Type.** Bricolage Grotesque for headings and Figtree for text, with Unbounded (the logo face) for the BAID wordmark and the line names.
- **Smooth.** In Chromium testing the hero animation and scrolling both held a steady 60 fps, with no long tasks while scrolling. The first visit loads about 840 KB on desktop and 710 KB on phones, mostly the tee photos.
- **Accessible.**
  - The front/back slider is a real range input, so it works with a keyboard.
  - Buttons jump straight to Front or Back.
  - Reduced-motion mode shows the finished day scene without animation.

## Tech

Vite (two pages), vanilla JavaScript, hand-written CSS, inline SVG, Canvas 2D, GSAP and Lenis, a static build on Cloudflare Workers, and unit tests (node:test) for the quote calculator. Photos and videos are from Pexels.

## Status

Drop 01 is open for pre-order. Prices, store links and contact details are placeholders until the shops open.
