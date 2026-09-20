# The Moon Goddess: redesigned workshop page

Open `index.html` in a browser to view the finished page. To upload it to a website, keep `index.html`, `styles.css`, `script.js`, and the entire `assets` folder together. No installation, build process, or framework is required.

The original HTML was not modified.

## What changed

- An edited version of Deeksha’s own altar photograph in the hero, her blue candle photograph in the kit section, warm gold accents, elegant serif typography, and alternating dark and parchment sections.
- Singular teaching voice throughout, no em dashes, and FAQ rows that turn gold on hover or keyboard focus.
- Larger enrollment announcement and batch-status badges, with no Explore link in the top bar. International kit shipping is available at a nominal extra cost, as confirmed by the owner; the kit section, Initiation tier, and FAQ reflect this.
- A clear three-session journey, expandable kit contents, founder profile, student review gallery, and side-by-side enrollment choices.
- Responsive layouts and a contextual mobile enrollment shortcut.
- Native FAQ disclosures; keyboard-accessible dialogs; Escape to close; restored focus; reduced-motion support.
- Compressed responsive WebP images, locally hosted fonts, lazy-loaded below-the-fold images, and no autoplaying video on page load.
- Original Razorpay payment destinations, prices, YouTube video, seven student reviews, portrait, analytics IDs, and material workshop terms retained.

## Verification

Checked in Chrome at widths of 320, 390, 768, 1024, and 1440 pixels. No horizontal overflow, broken image references, invalid internal anchors, or JavaScript errors were found.

Checked pricing navigation, all three payment link destinations, FAQ and kit expansion, review navigation, Escape dismissal, focus return, video creation/removal, and contextual mobile enrollment visibility. Payment transactions were not submitted. Video embed lifecycle was tested with a mocked YouTube response; real playback needs a normal internet connection and a served page. A direct YouTube link is available in the player dialog.

Local performance measurement with the altar hero: 390 × 844 mobile viewport, empty browser cache, approximately 1.6 Mbps download throughput, 150 ms network latency, and 4× CPU slowdown. Largest Contentful Paint: 1.592 seconds. Cumulative Layout Shift: 0. Initial transfer: approximately 262 KB across 8 requests. These are simulated local measurements, not a guarantee of production performance. Hosting, caching, third-party analytics, and network conditions affect live results.

Analytics retain GA4 `G-V34S4BBNSP` and Clarity `wkr2484om9`. They load after the main page during idle time on hosted HTTP(S) pages and remain disabled on local-file and localhost previews. Batch availability is carried over from the supplied page; update it when enrollment changes.

## Files

- `index.html`: page content
- `styles.css`: responsive design
- `script.js`: lightweight interactions and deferred analytics
- `assets/`: images and fonts
- `desktop-preview.png` and `mobile-preview.png`: visual previews

## Image and font notes

Original portrait and review screenshots were reused from the provided HTML. The altar and blue candle photographs were supplied by the user. The altar was artistically edited with the built-in image-generation tool to improve lighting and create a landscape composition, with the phone reflection removed. The blue candle photograph is preserved and compressed for the web. Neither image represents an exact inventory of the physical kit.

Final visual assets: `assets/altar-hero.webp`, `assets/altar-hero-small.webp`, and `assets/blue-candle.webp`.

Altar editing prompt:

> Edit target: the attached altar photograph. Create a mesmerizing yet photographic, cinematic website hero based faithfully on THIS real altar, not a generic new altar. Landscape 3:2. Preserve the distinctive circular ring of herbs and rose petals edged in pale grains, the arrangement of brass bowls with red/orange and blue sculptural candles and tall ivory tapers, the small central brass deity figure, dark wooden tabletop, and the ornate mirror with the repeated candle reflection. Remove the reflection of the person holding a phone from the mirror; replace only that area with a natural dark room reflection. Remove distracting bright wall edges and peripheral household clutter. Reframe and extend the dark surroundings horizontally so the full main circular altar occupies the RIGHT 60% of the landscape, with its near rim and beautiful brass bowls visible, and the LEFT 40% is atmospheric near-black warm charcoal negative space for website text. Keep the composition visually coherent, preserve real object identities and the altar's recognizable arrangement. Rich warm amber flame light, controlled highlights retaining flame shape, lustrous antique brass, deeply textured petals, cooler jewel-blue candles, natural deep shadows, subtle wisps of incense smoke, refined luxurious chiaroscuro. Make it look like the same altar professionally photographed for an exquisite editorial. Restrained magical atmosphere, no fantasy beams, no sparkles, no extra invented objects, no text, no logos, no people. A clean, crisp, immersive image with visual depth and a subtle warm glow, not oversaturated or aggressively HDR.

Fonts: Cormorant Garamond and DM Sans, obtained through Google Fonts. Their SIL Open Font License files are included in `assets`.
