'use strict';
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const videoDialog = document.querySelector('.video-dialog');
  const reviewDialog = document.querySelector('.review-dialog');
  const videoMount = document.querySelector('#video-mount');
  const reviewImage = document.querySelector('#review-full');
  const reviewCards = [...document.querySelectorAll('[data-review]')];
  let reviewIndex = 0;
  let previousFocus;

  function openDialog(dialog) {
    previousFocus = document.activeElement;
    dialog.showModal();
  }
  document.querySelectorAll('[data-video]').forEach(button => button.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/3xPYEyk8kXU?autoplay=1&rel=0&playsinline=1';
    iframe.title = 'A word from Deeksha · Candle Magick Workshop';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    videoMount.replaceChildren(iframe);
    openDialog(videoDialog);
    trackEvent('video_opened');
  }));
  [videoDialog, reviewDialog].forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const r = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (dialog === videoDialog) videoMount.replaceChildren();
      previousFocus?.focus({preventScroll:true});
    });
  });
  function showReview(index) {
    reviewIndex = (index + reviewCards.length) % reviewCards.length;
    reviewImage.src = `assets/review-${reviewIndex + 1}.webp`;
    reviewImage.alt = reviewCards[reviewIndex].querySelector('img').alt;
    document.querySelector('#review-counter').textContent = `Review ${reviewIndex + 1} of ${reviewCards.length}`;
  }
  reviewCards.forEach((card,index) => card.addEventListener('click', () => {
    showReview(index);
    openDialog(reviewDialog);
  }));
  document.querySelector('#review-prev').addEventListener('click', () => showReview(reviewIndex - 1));
  document.querySelector('#review-next').addEventListener('click', () => showReview(reviewIndex + 1));
  reviewDialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showReview(reviewIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  const track = document.querySelector('.review-track');
  const prev = document.querySelector('#reviews-prev');
  const next = document.querySelector('#reviews-next');
  function updateGallery() {
    prev.disabled = track.scrollLeft < 3;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 3;
  }
  [[prev,-1],[next,1]].forEach(([button,direction]) => button.addEventListener('click', () => {
    track.scrollBy({left:direction * (reviewCards[0].getBoundingClientRect().width + 20), behavior:reducedMotion.matches ? 'instant' : 'smooth'});
  }));
  track.addEventListener('scroll', updateGallery, {passive:true});
  window.addEventListener('resize', updateGallery, {passive:true});
  updateGallery();

  // A quiet mobile shortcut appears only after the hero, away from the pricing section.
  const mobileCTA = document.querySelector('.mobile-enroll');
  let heroVisible = true, pricingVisible = false, footerVisible = false;
  const updateCTA = () => { mobileCTA.hidden = heroVisible || pricingVisible || footerVisible; };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {heroVisible = entries[0].isIntersecting;updateCTA();}).observe(document.querySelector('.hero'));
    new IntersectionObserver(entries => {pricingVisible = entries[0].isIntersecting;updateCTA();}).observe(document.querySelector('#tiers'));
    new IntersectionObserver(entries => {footerVisible = entries[0].isIntersecting;updateCTA();}).observe(document.querySelector('.footer'));
  }

  // Retain the original site's analytics IDs, but keep third-party scripts off the critical render path.
  const production = /^https?:$/.test(location.protocol) && !['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
  window.clarity = window.clarity || function(){(window.clarity.q = window.clarity.q || []).push(arguments);};
  function trackEvent(name, params = {}) {
    if (!production) return;
    window.gtag('event', name, params);
    window.clarity('event', name);
  }
  if (production) {
    window.gtag('js', new Date());
    window.gtag('config', 'G-V34S4BBNSP');
    const loadAnalytics = () => {
      ['https://www.googletagmanager.com/gtag/js?id=G-V34S4BBNSP','https://www.clarity.ms/tag/wkr2484om9'].forEach(src => {
        const script = document.createElement('script');script.src = src;script.async = true;document.head.appendChild(script);
      });
    };
    window.addEventListener('load', () => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(loadAnalytics,{timeout:3500});
      else window.setTimeout(loadAnalytics,2000);
    },{once:true});
  }
  document.querySelectorAll('[data-tier]').forEach(link => link.addEventListener('click', () => trackEvent('razorpay_click',{tier:link.dataset.tier,location:'tier_card',link_url:link.href})));
  document.querySelectorAll('a[href*="instagram.com"]').forEach(link => link.addEventListener('click', () => trackEvent('instagram_click',{link_url:link.href})));
  document.querySelectorAll('.faq-list details').forEach(item => item.addEventListener('toggle', () => {
    if (item.open) trackEvent('faq_opened',{question:item.querySelector('summary').firstChild.textContent.trim()});
  }));
  const milestones = new Set();
  let scrollQueued = false;
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      const percent = (scrollY + innerHeight) / document.documentElement.scrollHeight * 100;
      [25,50,75,100].forEach(depth => {if (percent >= depth && !milestones.has(depth)) {milestones.add(depth);trackEvent('scroll_depth',{depth_percent:depth});}});
      scrollQueued = false;
    });
  },{passive:true});
  const started = Date.now();
  window.addEventListener('pagehide', () => trackEvent('time_on_page',{seconds:Math.round((Date.now()-started)/1000)}));
})();
