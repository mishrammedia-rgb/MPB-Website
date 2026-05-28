/* =========================================================
   MPB College — interactions
   ========================================================= */

/* ---------- sticky / glass nav on scroll + floating CTA + scroll-top ---------- */
const header = document.querySelector('.header');
const floatingCTA = document.querySelector('.floating-cta');
const scrollTop = document.querySelector('.scroll-top');
const onScroll = () => {
  const y = window.scrollY;
  if (header) header.classList.toggle('scrolled', y > 40);
  if (floatingCTA) floatingCTA.classList.toggle('show', y > 500);
  if (scrollTop) scrollTop.classList.toggle('show', y > 800);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (scrollTop) {
  scrollTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------- mobile nav toggle ---------- */
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    nav.classList.toggle('open');
    toggle.classList.toggle('active');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.classList.remove('active');
    document.body.style.overflow = '';
  }));
}

/* ---------- FAQ accordion ---------- */
document.querySelectorAll('.faq-item').forEach(item => {
  const q = item.querySelector('.faq-q');
  const a = item.querySelector('.faq-a');
  if (!q || !a) return;
  q.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(o => {
      o.classList.remove('open');
      const ans = o.querySelector('.faq-a');
      if (ans) ans.style.maxHeight = null;
    });
    if (!isOpen) {
      item.classList.add('open');
      a.style.maxHeight = a.scrollHeight + 'px';
    }
  });
});

/* ---------- scroll reveal ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- animated counters ---------- */
const counters = document.querySelectorAll('[data-count]');
const countIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = parseFloat(el.dataset.count);
    const duration = 1800;
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const v = target * ease(t);
      el.textContent = target >= 100 ? Math.floor(v).toLocaleString() : v.toFixed(target % 1 ? 1 : 0);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target >= 100 ? Math.floor(target).toLocaleString() : target.toString();
    };
    requestAnimationFrame(tick);
    countIO.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => countIO.observe(c));

/* ---------- hero slider (background images + dots) ---------- */
const slides = document.querySelectorAll('.hero-bg img');
const heroDots = document.querySelectorAll('.hero-dots button');
if (slides.length > 1) {
  let i = 0, timer;
  const go = (n) => {
    slides[i].classList.remove('on');
    if (heroDots[i]) heroDots[i].classList.remove('on');
    i = (n + slides.length) % slides.length;
    slides[i].classList.add('on');
    if (heroDots[i]) heroDots[i].classList.add('on');
  };
  const start = () => { timer = setInterval(() => go(i + 1), 5000); };
  heroDots.forEach((d, n) => d.addEventListener('click', () => { clearInterval(timer); go(n); start(); }));
  start();
}

/* ---------- testimonials slider ---------- */
const tSlider = document.querySelector('.testi-slider');
if (tSlider) {
  const track = tSlider.querySelector('.testi-track');
  const slidesT = tSlider.querySelectorAll('.testi-slide');
  const prevBtn = tSlider.querySelector('.testi-prev');
  const nextBtn = tSlider.querySelector('.testi-next');
  const dotsWrap = tSlider.querySelector('.testi-dots');
  let idx = 0;
  let auto;

  // build dots
  if (dotsWrap) {
    slidesT.forEach((_, n) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', `Testimonial ${n + 1}`);
      b.addEventListener('click', () => { go(n); restart(); });
      dotsWrap.appendChild(b);
    });
  }
  const dotEls = dotsWrap ? dotsWrap.querySelectorAll('button') : [];

  const go = (n) => {
    idx = (n + slidesT.length) % slidesT.length;
    track.style.transform = `translateX(-${idx * 100}%)`;
    dotEls.forEach((d, k) => d.classList.toggle('on', k === idx));
  };
  const start = () => { auto = setInterval(() => go(idx + 1), 6000); };
  const restart = () => { clearInterval(auto); start(); };

  if (prevBtn) prevBtn.addEventListener('click', () => { go(idx - 1); restart(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { go(idx + 1); restart(); });

  // touch swipe
  let startX = 0, dragging = false;
  track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; dragging = true; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (!dragging) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); restart(); }
    dragging = false;
  });

  go(0);
  start();
}

/* ---------- enquiry forms → email and/or Google Sheet ----------
   Paste ONE endpoint URL below. Three options (see SETUP-FORM.md):

   Option A — Apps Script (Sheet + email):
     "https://script.google.com/macros/s/AKfycb.../exec"
   Option B — FormSubmit (email only, no signup):
     "https://formsubmit.co/ajax/your-email@example.com"
   Option C — Formspree (email + dashboard, free 50/mo):
     "https://formspree.io/f/xxxxxxxx"

   While this is empty the form still works for visitors — they get the
   "thank you" message — but the data isn't sent anywhere. */
const FORM_ENDPOINT = "";

document.querySelectorAll('form[data-enquiry]').forEach(form => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const note = form.querySelector('.form-note');
    const btn = form.querySelector('button[type="submit"]');
    const originalBtnHTML = btn ? btn.innerHTML : '';

    // collect all named fields
    const data = {};
    form.querySelectorAll('[name]').forEach(el => { data[el.name] = el.value || ''; });
    data.source = location.pathname.split('/').pop() || 'index.html';
    data.timestamp = new Date().toISOString();

    if (note) { note.textContent = 'Submitting...'; note.style.color = ''; }
    if (btn) { btn.disabled = true; btn.style.opacity = '.75'; }

    try {
      if (FORM_ENDPOINT && FORM_ENDPOINT.startsWith('http')) {
        // Apps Script doesn't return CORS headers; FormSubmit & Formspree do.
        // Pick the right mode + content-type for each.
        const isAppsScript = FORM_ENDPOINT.includes('script.google.com');
        const opts = isAppsScript ? {
          method: 'POST',
          mode: 'no-cors',                              // can't read response but request goes through
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(data)
        } : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data)
        };
        await fetch(FORM_ENDPOINT, opts);
      }
      if (note) note.textContent = 'Thank you! Our team will contact you shortly on the number you provided.';
      form.reset();
    } catch (err) {
      if (note) { note.textContent = 'Submission failed. Please call us at +91 9410324768.'; note.style.color = '#c0392b'; }
    } finally {
      if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.innerHTML = originalBtnHTML; }
    }
  });
});

/* ---------- smooth-scroll for in-page anchors ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  const href = a.getAttribute('href');
  if (!href || href === '#' || href.length < 2) return;
  a.addEventListener('click', (e) => {
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ---------- gallery lightbox ---------- */
(() => {
  const grid = document.querySelector('.gallery-grid');
  if (!grid) return;
  const links = [...grid.querySelectorAll('a')];
  if (!links.length) return;

  // Build lightbox lazily on first open
  let lb, img, counter, idx = 0;
  function build() {
    if (lb) return;
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = `
      <button class="lightbox-close" aria-label="Close (Esc)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
      <button class="lightbox-prev" aria-label="Previous (←)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <img class="lightbox-image" alt="">
      <button class="lightbox-next" aria-label="Next (→)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg></button>
      <div class="lightbox-counter"></div>
    `;
    document.body.appendChild(lb);
    img = lb.querySelector('.lightbox-image');
    counter = lb.querySelector('.lightbox-counter');

    lb.querySelector('.lightbox-close').addEventListener('click', close);
    lb.querySelector('.lightbox-prev').addEventListener('click', () => go(-1));
    lb.querySelector('.lightbox-next').addEventListener('click', () => go(1));
    // Click backdrop to close (but not the image or controls)
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });

    // Touch swipe
    let touchX = 0;
    img.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    });
  }

  function open(n) {
    build();
    idx = n;
    show();
    lb.classList.add('open');
    document.body.classList.add('lightbox-open');
  }
  function close() {
    if (!lb) return;
    lb.classList.remove('open');
    document.body.classList.remove('lightbox-open');
  }
  function go(d) {
    idx = (idx + d + links.length) % links.length;
    show();
  }
  function show() {
    img.classList.add('loading');
    const src = links[idx].getAttribute('href');
    const alt = links[idx].querySelector('img')?.alt || '';
    const next = new Image();
    next.onload = () => { img.src = src; img.alt = alt; img.classList.remove('loading'); };
    next.src = src;
    counter.textContent = `${idx + 1} / ${links.length}`;
  }

  links.forEach((a, n) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      open(n);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });
})();
