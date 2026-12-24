# BAID: streetwear and custom prints from Siquijor × Negros Oriental

![BAID homepage at night: a moon-like coin with the BAID mark above the word BAID standing on the sea, with Negros Oriental and Siquijor on the horizon](docs/preview.jpg)

**BAID** is Bisaya for *sharpen*, and it doubles as **Build · Automate · Iterate · Deploy**. It's a new clothing brand from Siquijor and Negros Oriental that makes dev-culture streetwear and takes small-batch custom print orders. This is its website.

## The brief

- A site for a Visayan clothing label that is just starting: a shirt supplier, small-batch printing and online selling, not a print factory.
- Celebrate Bisaya roots and show that Bisaya and Tagalog are equals: different words, same meaning.
- Make room for custom orders without pretending to have industrial machines.
- Keep it fast. An earlier version felt heavy and laggy, so this one was rebuilt from scratch with performance as a requirement.
- Look like a brand, not a template.

## The idea: two sides of a coin

The hero is a coin above the sea between Negros Oriental and Siquijor. One face is the moon: **BAID Wear**, the brand, at night. Flip it and it becomes the sun: **BAID Print**, custom orders, by day. The whole site turns with it (colours, navigation and content), and either side can be linked to directly.

## What's on each side

**Wear: the brand**

- **Drop 01**, organised by version codes (CORE T-V1, LIKHA T-V1, SURI T-V1, LUTAS T-V1). Every design has its own title, story, colourways, front and back views, and one clear buy or reserve action.
- **Three lines**, each named in Tagalog with its Bisaya twin on the tag: LIKHA (to create · *himo*) for builders, SURI (to examine · *susi*) for security, data and QA people, and LUTAS (to solve · *sulbad*) for backend engineers and late-night debuggers.
- **How to read a BAID piece**: version codes, theme titles, the dictionary-style neck print and the master mark on the woven hem tag.
- **Pareho ra**, a Bisaya / Tagalog / English dictionary of the brand words: *baid* = *hasa*, *himo* = *likha*, *susi* = *suri*, *sulbad* = *lutas*.
- **A git-style release log** for upcoming capsules, and links to the official stores.

**Print: custom orders**

- Small-batch services from one piece: barkada, family, event and team shirts.
- A price list with quantity tiers and add-ons, and a quick-quote calculator that copies the quote for pasting into Messenger.
- A **shirt preview tool**: type a line or pick a Bisaya or Tagalog phrase, upload a logo, choose the shirt colour, drag the design into place and download the mockup.
- Ordering explained as a Messenger-style chat, with turnaround, shipping, payment and an FAQ.

## Screenshots

| | |
| --- | --- |
| ![The Print side by day: a sun coin above PA-PRINT TA on a bright sea](docs/print-hero.jpg) | ![Drop 01 product cards with mockups of the CORE and LIKHA tees](docs/drop.jpg) |
| ![Three hang-tag cards for the LIKHA, SURI and LUTAS lines](docs/lines.jpg) | ![How to read a BAID piece: version code, theme title, neck print and master mark](docs/read-the-tag.jpg) |
| ![Pareho ra: Bisaya and Tagalog words side by side](docs/pareho.jpg) | ![Release log with Drop 01 and the upcoming SALAG and HULMA capsules](docs/release-log.jpg) |
| ![Price list and quick-quote calculator](docs/prices.jpg) | ![Ordering explained as a Messenger-style chat](docs/order.jpg) |

![Shirt preview tool with a Bisaya phrase on a black tee](docs/preview-tool.jpg)

![Mobile views: the Wear hero, a Drop 01 product card and the Print hero](docs/mobile.jpg)

## Design and build notes

- **Product photos without a photo shoot.** The tees are vector drawings with folds, stitching, washes and printed neck labels, rendered once to small WebP images. The browser loads pictures instead of drawing shirts live.
- **One design system for both sides.** Every section uses the same header, cards, controls, spacing and type scale; only the colours change between night and day, so the two sides feel like one brand.
- **Light by design.** No animation or smooth-scroll libraries: CSS transitions, a 3D CSS coin flip and one IntersectionObserver for reveals. The production build ships about 9 KB of gzipped JavaScript and 9 KB of gzipped CSS, and in Chromium testing there were no long tasks while loading or scrolling.
- **Accessible.** Semantic sections, keyboard support for the side switch, filters, colour pickers and the preview canvas, visible focus states, and a reduced-motion mode.

## Tech

Vite, vanilla JavaScript, hand-written CSS, SVG and Canvas 2D, self-hosted Unbounded, Geist and Geist Mono fonts, a static build set up for Cloudflare Workers, and unit tests (node:test) for the quote calculator.

## Status

The site is ready to launch while the brand's stores open. Prices, print rates, store links and contact details are placeholders until then.
