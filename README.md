# Candle Magick Workshop, Deeksha.witch

The page at workshop.themoongoddess.in. Plain HTML, CSS and JavaScript: nothing to install or build. Upload the whole folder together.

## Changing things

- **New batch:** in `index.html`, search for "Batch 9" and "Batch 8" and move the numbers on.
- **Prices:** search for `12,999`, `6,999` and `3,499`. Also change the plain numbers (`12999` and so on) in the block near the top marked `application/ld+json`, which is what Google reads.
- **Questions:** each one is a `<details>` line under `faq-list`. The same questions are in the `application/ld+json` block.
- **After editing a .css or .js file:** raise its number in `index.html` (`styles.css?v=8` to `?v=9`) so returning visitors get the new one.

## Files

- `altar.js` relights the two photographs flame by flame. If a photo is replaced, its list of flame positions in `script.js` must be replaced too.
- `script.js` runs the cabinet, the three-day candle, the dialogs and analytics. Google Analytics, Clarity and all earlier event names are unchanged, and only run on the real domains.
- `assets/share.jpg` is the picture WhatsApp and Instagram show when the link is shared.
- Fonts are free to use under the SIL Open Font License. Deeksha Fraktur is based on UnifrakturMaguntia, with a k from Germania One.
- Student messages: the words of each screenshot are typed out in `script.js` (the `REVIEWS` list) for people using a screen reader. If a screenshot is replaced, replace its words too.
- The phone menu, the line under the header and the small candle at the edge of wide screens are in `script.js` and `styles.css`.
