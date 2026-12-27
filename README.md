# BAID: tees about sharpening your craft

**Live site:** https://tinta-tela.siquijor.workers.dev

![BAID home page: a man on a Siquijor beach, back to the camera, wearing the black Island of Fire tee, beside the headline “Sharpen your craft.”](docs/preview.jpg)

**BAID** is Bisaya for *to sharpen*. It's a new clothing brand that makes black tees with a story on the back, for anyone getting better at what they do. It started in the Visayas, between Siquijor and Negros Oriental, and it's made for everyone. This is its website. It has two sides: **BAID Wear**, the brand's own tees, and **BAID Print**, custom shirts from 1 piece.

## The brief

- Show the tees first, the way a real streetwear shop does: models, the story behind each design, sizes, price and where to buy.
- Explain what BAID is, where it came from and why it's called that, along with its lines: LIKHA, SURI and LUTAS.
- Put the models in real places on Siquijor.
- Look like a real brand, not a template, and fit the whole first screen without zooming out.
- Stay light and fast.

## What's on the site

**BAID Wear (the home page)**

- **A photo hero.** CORE T-V1 *Island of Fire* on a Siquijor beach that looks across to Negros, sized to the window so the first screen is always complete.
- **Drop 01.** Four tees:
  - CORE T-V1 · *Island of Fire*
  - LIKHA T-V1 · *Make It First. Fix It Later.*
  - LIKHA T-V2 · *Create the Best Version of You*
  - LIKHA T-V3 · *One Ring at a Time*

  Each tee opens a product view with:
  - photos on a model and flat back and front views
  - sizes and a size guide
  - the story behind the design and print details
  - a pre-order button
- **What is BAID?** The word and its meaning, where the brand came from, and why it has that name. The name also reads as Build · Automate · Iterate · Deploy. A short guide explains how to read the logo: whetstone, two strokes, three sparks.
- **The lines:**
  - LIKHA (to create)
  - SURI (to examine)
  - LUTAS (to solve)
  - CORE, the brand's own tees

  Each line name is Tagalog, with its Bisaya twin.

**BAID Print**

- Custom shirts from 1 piece, for barkada, family, events, teams and small brands.
- A price list with quantity tiers and add-ons, and a quick-quote calculator. The calculator copies a ready-to-paste Messenger message.
- A shirt preview tool:
  - type your own text, or pick a Bisaya or Tagalog phrase
  - upload a logo
  - pick the shirt and ink colours
  - drag the design into place and download the mockup
- How to order, and an FAQ.

## Screenshots

| | |
| --- | --- |
| ![Drop 01 grid: four black tees on models at a Siquijor beach, a beach hut, a palm-swing beach and Cambugahay Falls](docs/shop.jpg) | ![Product view for LIKHA T-V3 One Ring at a Time: photo, sizes, pre-order and the story](docs/product.jpg) |
| ![What is BAID: the word baid, its meaning, and where the brand came from](docs/about.jpg) | ![The lines LIKHA, SURI and LUTAS with their Tagalog, Bisaya and English meanings](docs/lines.jpg) |
| ![BAID Print home: custom shirts from 1 piece, with starting price, minimum and turnaround](docs/print.jpg) | ![BAID Print price tiers, add-ons and the quick-quote calculator](docs/print-prices.jpg) |

![BAID Print preview tool with a Tagalog phrase on a black tee](docs/print-preview.jpg)

![Mobile: the home page, the Drop 01 grid and a product view](docs/mobile.jpg)

## How the model photos were made

The first batch hadn't been printed yet, so the model photos are composites built from free Pexels photos:

1. **Studio photos.** Studio shots of models in plain black tees, all from behind.
2. **The print.** Each print-ready design was placed on the centre of the back, 3.5 in below the collar, and bent to follow the fabric's folds and light.
3. **The location.** The models were cut out and set into real Siquijor photos: a beach facing Negros, a palm-swing beach, a beach hut and Cambugahay Falls. Each scene got a soft lens blur behind the model, matched colour and grain.

The site labels them as mockups, and they'll be replaced with real photos of the first batch.

## Design and build notes

- **Two sides, two pages.** Wear is dark and Print is light. The same header switch moves between them.
- **Photo-first and editorial.** The BAID logo face, Unbounded, is used for the wordmark and Anton for headlines; body text uses system fonts. Corners are sharp, colour is restrained, and there are no effects.
- **Light.**
  - About 4 KB of gzipped JavaScript on the home page and 6 KB on Print.
  - Two font files per page.
  - About 485 KB on the first desktop visit, mostly photos.
  - Photos load only as they're needed.
  - No long tasks while scrolling in Chromium testing.
- **Accessible.** A native dialog for product views that returns focus when it closes, keyboard support, descriptive alt text and a reduced-motion mode.

## Tech

Vite (two pages), vanilla JavaScript, hand-written CSS, Canvas 2D for the preview tool, a static build on Cloudflare Workers, and unit tests (node:test) for the quote calculator. Photos are from Pexels.

## Status

Drop 01 is open for pre-order. Prices, store links and contact details are placeholders until the shops open, and the product photos are mockups until the first batch is printed.
