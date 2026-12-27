# BAID: tees about sharpening your craft

**Live site:** https://tinta-tela.siquijor.workers.dev

![The BAID intro: the word "baid" with its Bisaya meaning next to the whetstone from the logo, with step chips and a Skip intro button](docs/preview.jpg)

**BAID** is Bisaya for *to sharpen*. It's a new clothing brand that makes black tees with one idea printed on the back, for anyone getting better at what they do. It started between Siquijor and Negros Oriental and is made for everyone. This is its website. It has two sides: **BAID Wear**, the brand's own tees, and **BAID Print**, custom shirts from 1 piece.

## The brief

- Make the tees the star, with the story behind every design, models in real Siquijor places, sizes, price and pre-order.
- Explain what BAID is, where it came from and why it's called that, along with its lines: LIKHA, SURI and LUTAS.
- Feel crafted and specific to this brand, not like a template.
- Keep it smooth on an everyday laptop and phone.

## The experience

1. **The intro builds the logo.** As you scroll, the BAID mark is built one piece at a time while the words explain it: the whetstone (*baid*, to sharpen), two strokes cutting across it ("one stroke at a time"), then the three orange sparks ("then, sparks"), and finally the name. It's pinned for three screens, with step chips and a Skip intro button.
2. **Drop 01 as a campaign index.** The five tee names sit in a list; hovering one swaps the full-screen photo to that tee on a model at a Siquijor spot.
3. **Two sides to every tee.** Flip cards show the back of each tee and turn over to the front. Paper hang tags show the code and price.
4. **The prints, up close.** A pinned gallery shows each print file at full size with its story. A loupe follows the mouse so you can see the halftones and line work.
5. **Lookbook.** The model photos run sideways as a film strip, with edge numbers and the place each one was set.
6. **The lines.** A split-flap board flips each line name between Tagalog and Bisaya: LIKHA↔HIMO, SURI↔SUSI and LUTAS↔SULBAD.
7. **Where it came from.** A Siquijor sunset sits behind the origin story, and the name unfolds into Build · Automate · Iterate · Deploy.
8. **The other side of the coin.** A spinning BAID coin flips over and takes you to BAID Print, a light page with prices, a quick-quote calculator, a shirt preview tool, how to order and an FAQ.

A grit gauge on the side (220 rough to 8000 polish) tracks how far down the page you are. The film grain fades as you go, so the page itself gets sharper. Clicks throw a few orange sparks.

## Screenshots

| | |
| --- | --- |
| ![Intro step three: the two strokes and orange sparks with the line "Then, sparks."](docs/intro-spark.jpg) | ![Drop 01 index over a full-screen photo of a model by a beach hut in Siquijor](docs/drop.jpg) |
| ![Flip cards with hang tags: the backs of three tees, one turned to its front](docs/tees.jpg) | ![The prints gallery: the tree-ring artwork at full size with its story](docs/prints.jpg) |
| ![Lookbook film strip of models at a Siquijor beach, a beach hut and Cambugahay Falls](docs/film.jpg) | ![Split-flap board flipping the line names between Tagalog and Bisaya](docs/lines.jpg) |
| ![Origin over a Siquijor sunset, with Build, Automate, Iterate, Deploy](docs/origin.jpg) | ![BAID Print: custom shirts from 1 piece](docs/print.jpg) |

![Mobile: the intro, the Drop 01 index and a product view](docs/mobile.jpg)

## How the photos were made

The first batch hadn't been printed yet, so the model photos are composites built from free Pexels photos:

- **Models.** Studio shots of two models in plain black tees, from behind.
- **Prints.** Each print file was placed on the centre of the back, 3.5 in below the collar and 11 in wide, and bent to follow the fabric's folds and light.
- **Places.** The models were cut out and set into real Siquijor photos: a beach facing Negros, a palm-swing beach, a beach hut and Cambugahay Falls. Each scene has lens blur behind the model, matched colour, light wrap and grain.

The site labels them as mockups. Real photos of the first batch will replace them.

## Design and build notes

- **One brand system.** The site uses the same inks and type as the tees: cream and spark orange on black, Unbounded (the logo face) for display and Geist Mono for labels.
- **Motion with a job.** GSAP ScrollTrigger pins the intro, the print gallery and the film strip, and Lenis smooths the scroll. Everything else uses CSS transitions and the Web Animations API.
- **Light enough.** The first screen loads about 150 KB on desktop and 270 KB on phones. Photos load as you approach them. In Chromium testing, scrolling stayed at a steady 60 fps with no long tasks.
- **Accessible.** Keyboard support, focus states and alt text throughout, a native dialog for product details, and a reduced-motion mode that shows the whole story without pinning or animation.

## Tech

Vite (two pages), vanilla JavaScript, hand-written CSS, SVG, GSAP ScrollTrigger and Lenis, Canvas 2D for the preview tool, a static build on Cloudflare Workers, and unit tests (node:test) for the quote calculator. Photos are from Pexels.

## Status

Drop 01 is open for pre-order. LIKHA T-V4 is still being designed and is marked "Coming soon". Prices, store links and contact details are placeholders until the shops open.
