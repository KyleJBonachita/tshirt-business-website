# BAID: streetwear and custom prints from Siquijor × Negros Oriental

![BAID homepage at night: the BAID wordmark beside an arch-shaped lookbook, with a model wearing the LIKHA tree-ring tee under a moon-like coin](docs/preview.jpg)

**BAID** is Bisaya for *sharpen*, and it doubles as **Build · Automate · Iterate · Deploy**. It's a new clothing brand from Siquijor and Negros Oriental that makes black tees with a story on the back, and takes small-batch custom print orders. This is its website.

## The brief

- Put the tees first, the way local streetwear merch pages do: model photos, the story behind each design, sizes, price and where to buy.
- Celebrate Bisaya roots and show that Bisaya and Tagalog are equals: different words, same meaning.
- Make room for custom orders without pretending to have industrial machines.
- Stay fast. An earlier version felt heavy, so performance was a requirement from the start.
- Look like a brand, not a template.

## The idea: two sides of a coin

At night, a moon-like coin sits on top of an arch-shaped lookbook: that's **BAID Wear**, the brand. Flip it and the site turns to day: the sun rises over the sea between Negros Oriental and Siquijor, and you're on **BAID Print**, the custom-order side. Colours, navigation and content all change with it, and either side can be linked to directly.

## What's on each side

**Wear: the brand**

- **A lookbook hero**: model photos inside an arch (the same window as the Island of Fire print), with thumbnails and a slow slideshow. Each photo links to its tee.
- **A featured story**: *Isla del Fuego*, the old Spanish name for Siquijor, from the fireflies that lit up its molave trees.
- **Drop 01**, four black tees with the same left-chest logo and a different story on the back:
  - **CORE T-V1 · Island of Fire**
  - **LIKHA T-V1 · Make It First. Fix It Later.**
  - **LIKHA T-V2 · One Ring at a Time**
  - **LIKHA T-V3 · You Are Your Greatest Likha**

  Every tee gets an on-model photo, flat back and front views, its concept, print details, sizes, price and a pre-order button.
- **Start collecting**: how lines (LIKHA now, SURI and LUTAS next) and version codes work, and how to read a BAID piece.
- **A size guide**, the **Pareho ra** Bisaya/Tagalog dictionary, and the official stores.

**Print: custom orders**

- Small-batch services from one piece: barkada, family, event and team shirts.
- A price list with quantity tiers and add-ons, and a quick-quote calculator that copies the quote for pasting into Messenger.
- A **shirt preview tool**: type a line or pick a Bisaya or Tagalog phrase, upload a logo, choose the shirt colour, drag the design into place and download the mockup.
- Ordering explained as a Messenger-style chat, with turnaround, shipping, payment and an FAQ.

## Screenshots

| | |
| --- | --- |
| ![Featured story: Isla del Fuego, with a model on a cliff wearing the Island of Fire tee](docs/story.jpg) | ![Drop 01 product row for CORE T-V1 Island of Fire: model photo, concept, sizes and pre-order](docs/product-island-of-fire.jpg) |
| ![Product row for LIKHA T-V3 You Are Your Greatest Likha, showing the flat back view](docs/product-greatest-likha.jpg) | ![Start collecting: the LIKHA, SURI and LUTAS lines as hang tags](docs/collect.jpg) |
| ![Size guide with chest width and length in inches](docs/sizes.jpg) | ![The Print side by day: a sun coin above PA-PRINT TA on a bright sea](docs/print-hero.jpg) |
| ![Price list and quick-quote calculator](docs/prices.jpg) | ![Ordering explained as a Messenger-style chat](docs/order.jpg) |

![Shirt preview tool with a Bisaya phrase on a black tee](docs/preview-tool.jpg)

![Mobile views: the lookbook hero, a Drop 01 product row and the Print hero](docs/mobile.jpg)

## Design and build notes

- **Model photos before the first batch.** The print-ready design files are composited onto free-to-use Pexels photos of plain black tees, all back views. The print bends with the fabric's folds, picks up its light and shows the knit through the ink. The flat back and front views come from a vector shirt renderer. Both are made once and saved as small WebP images, and they're labelled as mockups until real photos exist.
- **One design system for both sides.** Every section uses the same header, cards, controls, spacing and type scale; only the colours change between night and day.
- **Light by design.** No animation or smooth-scroll libraries: CSS transitions, a 3D CSS coin flip and one IntersectionObserver for reveals. The production build ships about 10 KB of gzipped JavaScript and 9 KB of gzipped CSS. Photos load only when they're about to be shown, and in Chromium testing there were no long tasks while scrolling.
- **Accessible.** Semantic sections, keyboard support for the side switch, filters, views and the preview canvas, visible focus states, and a reduced-motion mode.

## Tech

Vite, vanilla JavaScript, hand-written CSS, SVG and Canvas 2D, self-hosted Unbounded, Geist and Geist Mono fonts, a static build set up for Cloudflare Workers, and unit tests (node:test) for the quote calculator. Lookbook photos from Pexels by Raša St, Cahyo Rizki Pramudya and Namfon Sasimaporn.

## Status

Drop 01 is in pre-order while the brand's stores open. Prices, print rates, store links and contact details are placeholders until then, and the product photos are mockups until the first batch is printed.
