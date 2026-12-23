'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const stillness = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Analytics: same IDs and event names as before, live site only ---------- */
  const production = /(^|\.)(themoongoddess\.in|deekshawitch\.(com|in|org|shop))$/.test(location.hostname);
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  function trackEvent(name, params = {}) {
    if (!production) return;
    window.gtag('event', name, params);
    window.clarity('event', name);
  }
  if (production) {
    window.gtag('js', new Date());
    window.gtag('config', 'G-V34S4BBNSP');
    const loadAnalytics = () => ['https://www.googletagmanager.com/gtag/js?id=G-V34S4BBNSP', 'https://www.clarity.ms/tag/wkr2484om9'].forEach(src => {
      const s = document.createElement('script'); s.src = src; s.async = true; document.head.appendChild(s);
    });
    addEventListener('load', () => 'requestIdleCallback' in window ? requestIdleCallback(loadAnalytics, {timeout: 3500}) : setTimeout(loadAnalytics, 2000), {once: true});
  }

  /* ---------- The two living photographs ---------- */
  const HERO = [
    [800,464,56,0],[915,73,28,0],      [849,497,40,1],[922,157,31,1],
    [928,446,42,2],[987,137,26,2],     [883,640,46,3],[954,107,23,3],
    [942,521,46,4],                    [1058,405,38,5],[1041,82,24,5],
    [988,592,60,6],[966,166,38,6],     [1067,507,38,7],[1033,150,30,7],
    [1049,725,50,8],[1012,112,16,8],   [1117,630,48,9],
    [1166,440,42,10],[1193,60,28,10],  [1145,317,50,11],[1107,198,40,11],
    [1198,408,58,12],[1084,138,27,12], [1307,489,50,13],[1125,120,28,13],
    [1294,577,48,14],[1090,107,22,14]
  ];
  const BLUE = [
    [275,53,46,0],[382,98,70,1],[556,96,74,2],[232,205,96,3],[638,284,46,4],[17,366,46,4],[360,530,345,5]
  ];
  const live = [];
  const whenReady = img => img.complete && img.naturalWidth ? Promise.resolve() : img.decode().catch(() => new Promise(r => img.addEventListener('load', r, {once: true})));
  const root = document.documentElement;

  if (!stillness.matches && window.LivingPhoto) {
    const heroBox = $('.hero-photo'), all = $('#hero-candles');
    whenReady(heroBox.querySelector('img')).then(() => {
      const altar = new LivingPhoto(heroBox, {
        flames: HERO,
        onChange: n => { all.textContent = n ? 'Put them all out' : 'Light them all'; }
      });
      if (!altar.start()) { root.classList.remove('lighting'); return; }
      live.push(altar);
      root.classList.remove('lighting');
      $('.hero-play').hidden = false;
      all.addEventListener('click', () => { const on = !altar.lit(); altar.all(on); trackEvent('altar_candles', {action: on ? 'light_all' : 'snuff_all'}); });
      heroBox.addEventListener('click', e => { const c = altar.at(e.clientX, e.clientY); if (c >= 0) { altar.set(c, altar.target[c] ? 0 : 1); trackEvent('altar_candle_tapped'); } });
      heroBox.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') heroBox.style.cursor = altar.at(e.clientX, e.clientY) >= 0 ? 'pointer' : ''; });
    }).catch(() => root.classList.remove('lighting'));

    const closeBox = $('.closing-photo');
    const near = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      near.disconnect();
      const img = closeBox.querySelector('img'); img.loading = 'eager';
      whenReady(img).then(() => { const last = new LivingPhoto(closeBox, {flames: BLUE, delay: 300, gap: 260}); if (last.start()) live.push(last); });
    }, {rootMargin: '600px'});
    near.observe(closeBox);
    addEventListener('candles-wake', () => live.forEach(p => p.visible && p.loop()));
  } else root.classList.remove('lighting');

  /* ---------- Menu on phones and tablets ---------- */
  const header = $('.site-header'), menuButton = $('.menu-button');
  function setMenu(open) {
    header.classList.toggle('menu-open', open);
    root.classList.toggle('menu-on', open);
    menuButton.setAttribute('aria-expanded', open);
    menuButton.textContent = open ? 'Close' : 'Menu';
  }
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  $('.site-nav').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('menu-open')) { setMenu(false); menuButton.focus(); } });
  addEventListener('pointerdown', e => { if (header.classList.contains('menu-open') && !e.target.closest('.header-row')) setMenu(false); });
  matchMedia('(min-width: 1081px)').addEventListener('change', () => setMenu(false));

  /* Which part of the page is being read, shown in the menu. Every section is watched,
     so the mark goes out over the parts that have no link (the altar, the students, the last candle). */
  if ('IntersectionObserver' in window) {
    const links = $$('.site-nav a[href^="#"]'), onLine = new Set();
    const parts = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? onLine.add(e.target) : onLine.delete(e.target));
      const here = [...onLine].pop();
      links.forEach(a => here && a.getAttribute('href') === '#' + here.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }, {rootMargin: '-45% 0px -54% 0px'});
    $$('main > section').forEach(sec => parts.observe(sec));
  }

  /* ---------- The cabinet: light a colour, read what it is worked for ---------- */
  const pairs = $$('.pair'), cabinet = $('.cabinet');
  function lightPair(btn, byHand) {
    pairs.forEach(p => {
      const was = p.getAttribute('aria-pressed') === 'true', on = p === btn;
      if (was === on) return;
      p.querySelectorAll('.wax').forEach(wax => {
        /* Put out: it stays as short as it burned. Lit again: it starts as a fresh candle. */
        if (was) { wax.style.transform = getComputedStyle(wax).transform; return; }
        wax.style.transition = 'none'; wax.style.transform = 'none'; wax.offsetHeight;
        wax.style.transition = ''; requestAnimationFrame(() => { wax.style.transform = ''; });
      });
      p.setAttribute('aria-pressed', on);
    });
    if ($('#colour-name').textContent !== btn.dataset.name) {   /* only speak when the colour changes */
      $('#colour-name').textContent = btn.dataset.name;
      $('#colour-work').textContent = btn.dataset.work;
    }
    const c = cabinet.getBoundingClientRect(), b = btn.getBoundingClientRect();
    cabinet.style.setProperty('--gx', `${b.left - c.left + b.width * .32}px`);
    cabinet.style.setProperty('--gy', `${b.top - c.top + 20}px`);
    if (byHand) trackEvent('candle_colour', {colour: btn.dataset.name});
  }
  pairs.forEach(btn => btn.addEventListener('click', () => lightPair(btn, true)));
  const relight = () => lightPair($('.pair[aria-pressed="true"]') || pairs[0]);
  relight();
  new ResizeObserver(relight).observe(cabinet);
  /* The first pair waits at full height and starts burning when the shelf is seen. */
  if ('IntersectionObserver' in window) {
    const first = $$('.pair[aria-pressed="true"] .wax');
    first.forEach(w => { w.style.transition = 'none'; w.style.transform = 'none'; });
    const shelf = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      shelf.disconnect();
      first.forEach(w => { w.style.transition = ''; if (w.closest('.pair').getAttribute('aria-pressed') === 'true') w.style.transform = ''; });
    }, {threshold: .35});
    shelf.observe($('.candles'));
  }

  /* ---------- Three days, one candle ----------
     The drawing shows the latest day whose text has come up past the reading line. */
  const stage = $('.stage'), days = $$('.day');
  let dayNow = 0;
  function readDays() {
    const line = innerHeight * .62;
    let now = 1;
    days.forEach(d => { if (d.getBoundingClientRect().top < line) now = +d.dataset.day; });
    if (now === dayNow) return;
    dayNow = now;
    stage.dataset.day = now;
  }

  /* ---------- How far down the page: a line under the header, a candle at the edge of wide screens ---------- */
  const readLine = $('.read-line i'), burn = $('.burn'), burnWax = $('.burn-wax'), burnFlame = $('.burn-flame');
  function readProgress() {
    const max = root.scrollHeight - innerHeight;
    const done = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    readLine.style.transform = `scaleX(${done.toFixed(4)})`;
    const left = 1 - done * .8;
    burnWax.style.transform = `scaleY(${left.toFixed(4)})`;
    burnFlame.style.transform = `translateY(${(150 * (1 - left)).toFixed(1)}px)`;
  }

  /* ---------- The Grimoire: tap, swipe or use the buttons to turn a page ---------- */
  const book = $('#book'), leaf = $('.leaf'), pages = $$('#book .page'), narrow = matchMedia('(max-width: 760px)');
  const back = $('#page-back'), next = $('#page-next');
  let page = 0, swipeFrom = null, swiped = false;
  pages.forEach((p, i) => { p.style.zIndex = pages.length - i; if (i < 3) p.insertAdjacentHTML('beforeend', '<i class="curl"></i>'); });
  function showPage() {
    if (!narrow.matches) page = page < 2 ? 0 : 2;
    pages.forEach((p, i) => p.classList.toggle('over', i < page));
    leaf.classList.toggle('over', page > 1);
    const end = narrow.matches ? 3 : 2;
    back.disabled = page === 0; next.disabled = page >= end;
    $('#page-count').textContent = narrow.matches ? `Page ${page + 1} of 4` : page ? 'Pages 3 and 4 of 4' : 'Pages 1 and 2 of 4';
    $('#turn-hint').textContent = page >= end ? 'That is the last page' : matchMedia('(pointer: coarse)').matches ? 'Tap the page to turn it' : 'Click the page to turn it';
  }
  function turn(way) {
    const to = page + way * (narrow.matches ? 1 : 2);
    if (to < 0 || to > 3) return;
    page = to; showPage(); trackEvent('grimoire_page_turned', {page: page + 1});
  }
  book.classList.add('turns'); $('.book-turn').hidden = false; showPage();
  narrow.addEventListener('change', showPage);
  back.addEventListener('click', () => turn(-1)); next.addEventListener('click', () => turn(1));
  book.addEventListener('pointerdown', e => { swipeFrom = e.clientX; swiped = false; });
  book.addEventListener('pointermove', e => {
    if (swipeFrom === null || swiped || Math.abs(e.clientX - swipeFrom) < 36 || (e.pointerType === 'mouse' && !e.buttons)) return;
    swiped = true; turn(e.clientX < swipeFrom ? 1 : -1);
  });
  ['pointerup', 'pointercancel'].forEach(n => book.addEventListener(n, () => { swipeFrom = null; }));
  book.addEventListener('click', e => {
    if (swiped) { swiped = false; return; }
    const b = book.getBoundingClientRect();
    turn(e.clientX - b.left < b.width * (narrow.matches ? .28 : .5) ? -1 : 1);
  });

  /* ---------- Dialogs ---------- */
  const videoDialog = $('.video-dialog'), reviewDialog = $('.review-dialog'), videoMount = $('#video-mount'), reviewImage = $('#review-full');
  /* Each screenshot: what it is, its size, and its words exactly as the student typed them
     (emoji left out, and the one signed name left out). Screen readers get the words. */
  const REVIEWS = [
    ['A student shares the candle from a working, and how it felt', 795, 1280,
      ['A seven second video of a red candle burning on a handwritten petition, with rose petals.',
       'Incredible Flame I feel the power in me Mam Thanks a ton',
       'Mam i have an magical experience which I want to share when I started with spell so the wick was on right side',
       'The spirit m working with i told him to show your presence to me',
       'Now the wick is on left side']],
    ['A student who already cast spells, part one of the message', 762, 1280,
      ['Dear Deeksha,',
       'I rarely connect with anyone on the internet for anything t with you it just feels right!',
       'I have seen kind people and then comes you as the kindest of all!',
       'Thank you for teaching Me so wisely... Your knowledge towards the craft really tells how passionate you truly are towards working with it!',
       'I have casted many many spells earlier and with gods grace they have shown excellent results...',
       'But let me honestly tell you, after learning it from you it feels like God was kind to me hence the results!',
       'Cz there were so many things in deapth that were "unknown" to me... and you cleared ALLLLLLLLLLLL the doubts so so so patiently!',
       'I can\'t wait to cast spells once again with the new learnings... i feel even more confident now! Thank you is a']],
    ['A student who already cast spells, part two of the message', 810, 1280,
      ['I have casted many many spells earlier and with gods grace they have shown excellent results...',
       'But let me honestly tell you, after learning it from you it feels like God was kind to me hence the results!',
       'Cz there were so many things in deapth that were "unknown" to me... and you cleared ALLLLLLLLLLLL the doubts so so so patiently!',
       'I can\'t wait to cast spells once again with the new learnings... i feel even more confident now! Thank you is a very small word for this whole experience Dear Deeksha!',
       'I wish you so much of love and happiness! Thank you for sharing your PRO knowledge with us in the most righteous way and intention...',
       'Thank you for inspiring and being there']],
    ['A thank you from a student who works with clients, part one', 763, 1280,
      ['A Heartfelt Thank You to My Mentor Deeksha Mam',
       'I am truly grateful for such a beautiful and enlightening Candle Magick Workshop.',
       'Your way of teaching, explaining every detail with patience, and sharing your knowledge so generously made the entire experience incredibly special. It wasn\'t just a workshop, it felt like a beautiful journey of learning, energy, intention, and self-discovery and fun too I love the way you speak (Bhaut pyara)',
       'I especially appreciate the practical guidance and the little details you shared from your experience. They made everything so much easier to understand and gave me the confidence to explore candle work with a deeper understanding and respect for my own growth as well as for my clients & students',
       'Thank you for being such a wonderful mentor and for creating']],
    ['A thank you from a student who works with clients, part two', 628, 1212,
      ['beautiful journey of learning, energy, intention, and self-discovery and fun too I love the way you speak (Bhaut pyara)',
       'I especially appreciate the practical guidance and the little details you shared from your experience. They made everything so much easier to understand and gave me the confidence to explore candle work with a deeper understanding and respect for my own growth as well as for my clients & students',
       'Thank you for being such a wonderful mentor and for creating such a positive and inspiring learning space. I feel blessed to have learned from you. I am looking forward to have a session soon Actually I am desperate',
       'Thank you for sharing your wisdom, your experience, and your beautiful energy with us.',
       'With immense gratitude and respect.',
       'The message ends with the student\'s name, left out here.']],
    ['A student who did not know they were capable of this', 1084, 686,
      ['Thanku so much for ma\'am for sharing a scared knowledge I didn\'t even know I was capable of this as I told you before I felt very powerful i don\'t know how you explained so easily and in so much detail I am truly grateful']],
    ['A student on the whole course', 1078, 395,
      ['The candle magic course was really insightful and easy to understand. I learned so much and loved the whole experience']]
  ];
  const reviewText = $('#review-text');
  let reviewIndex = 0, previousFocus;
  function openDialog(d) {
    previousFocus = document.activeElement;
    /* Hold the page still behind the dialog, and keep the room its scrollbar took so nothing jumps sideways. */
    root.style.setProperty('--bar', `${innerWidth - root.clientWidth}px`);
    root.classList.add('locked');
    d.showModal();
  }
  $$('[data-video]').forEach(b => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/3xPYEyk8kXU?autoplay=1&rel=0&playsinline=1';
    f.title = 'A word from Deeksha about the Candle Magick Workshop';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    /* The player stays hidden until it has loaded, so the box never flashes white. */
    videoMount.classList.remove('ready');
    const ready = () => videoMount.classList.add('ready');
    f.addEventListener('load', ready, {once: true});
    setTimeout(ready, 4000);
    videoMount.replaceChildren(f);
    openDialog(videoDialog);
    trackEvent('video_opened');
  }));
  [videoDialog, reviewDialog].forEach(d => {
    d.querySelector('[data-close]').addEventListener('click', () => d.close());
    d.addEventListener('click', e => {
      const r = d.getBoundingClientRect();
      if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
    });
    d.addEventListener('close', () => { root.classList.remove('locked'); if (d === videoDialog) videoMount.replaceChildren(); previousFocus?.focus({preventScroll: true}); });
  });
  function showReview(i) {
    reviewIndex = (i + REVIEWS.length) % REVIEWS.length;
    const [about, w, h, lines] = REVIEWS[reviewIndex];
    reviewImage.width = w; reviewImage.height = h;
    reviewImage.src = `assets/review-${reviewIndex + 1}.webp`;
    reviewImage.alt = `Screenshot of a message. ${about}. Its words follow.`;
    reviewText.replaceChildren(...lines.map(line => { const p = document.createElement('p'); p.textContent = line; return p; }));
    reviewImage.parentNode.scrollTop = 0;
    $('#review-counter').textContent = `Message ${reviewIndex + 1} of ${REVIEWS.length}`;
  }
  $$('[data-review]').forEach(b => b.addEventListener('click', () => { showReview(b.dataset.review - 1); openDialog(reviewDialog); trackEvent('review_opened', {review: b.dataset.review}); }));
  $('#review-prev').addEventListener('click', () => showReview(reviewIndex - 1));
  $('#review-next').addEventListener('click', () => showReview(reviewIndex + 1));
  reviewDialog.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); showReview(reviewIndex + (e.key === 'ArrowRight' ? 1 : -1));
  });

  /* ---------- Phone booking bar: after the hero, away over the prices and the end ---------- */
  const bar = $('.sticky-buy');
  if ('IntersectionObserver' in window) {
    const busy = new Set([$('.hero')]);
    const w = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? busy.add(e.target) : busy.delete(e.target)); bar.hidden = busy.size > 0; });
    /* The page candle steps aside for the two photographs and the footer. */
    const photos = new Set([$('.hero')]);
    const w2 = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? photos.add(e.target) : photos.delete(e.target)); burn.classList.toggle('away', photos.size > 0); });
    [$('.hero'), $('.closing'), $('.site-footer')].forEach(el => w2.observe(el));
    [$('.hero'), $('.tier-grid'), $('.closing'), $('.site-footer')].forEach(el => w.observe(el));
  }

  /* ---------- The same events as before ---------- */
  $$('[data-tier]').forEach(a => a.addEventListener('click', () => trackEvent('razorpay_click', {tier: a.dataset.tier, location: a.dataset.loc || 'tier_card', link_url: a.href})));
  $$('a[href*="instagram.com"]').forEach(a => a.addEventListener('click', () => trackEvent('instagram_click', {link_url: a.href})));
  $$('.faq-list details').forEach(d => d.addEventListener('toggle', () => { if (d.open) trackEvent('faq_opened', {question: d.querySelector('summary').textContent.trim()}); }));
  const seen = new Set(); let queued = false;
  addEventListener('scroll', () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => {
      readDays(); readProgress();
      const pct = (scrollY + innerHeight) / root.scrollHeight * 100;
      [25, 50, 75, 100].forEach(d => { if (pct >= d && !seen.has(d)) { seen.add(d); trackEvent('scroll_depth', {depth_percent: d}); } });
      queued = false;
    });
  }, {passive: true});
  readDays(); readProgress();
  addEventListener('resize', () => { readDays(); readProgress(); });
  const began = Date.now();
  addEventListener('pagehide', () => trackEvent('time_on_page', {seconds: Math.round((Date.now() - began) / 1000)}));
})();
