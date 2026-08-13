/* =========================
UTILITY
========================= */
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

/* =========================
INIT
========================= */
document.getElementById('year').textContent = new Date().getFullYear();

/* =========================
NAV CLICK -> SCROLL TO SECTION
========================= */
function scrollToTarget(targetSel){
  const el = document.querySelector(targetSel);
  if(!el) return;
  // account for sticky header
  const y = el.getBoundingClientRect().top + window.pageYOffset - 86;
  window.scrollTo({ top: y, behavior: 'smooth' });
}

function attachNavHandlers(){
  const buttons = $$('.nav-btn[data-target]');
  buttons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      scrollToTarget(btn.getAttribute('data-target'));
      // close mobile dropdown if open
      if (btn.closest('.mobile-dropdown')) closeMobileMenu();
    });
  });
}
attachNavHandlers();

/* =========================
MOBILE DROPDOWN TOGGLE
========================= */
const hamburgerBtn = $('#hamburgerBtn');
const mobileDropdown = $('#mobileDropdown');

function closeMobileMenu(){
  if(!mobileDropdown) return;
  mobileDropdown.hidden = true;
  hamburgerBtn?.setAttribute('aria-expanded', 'false');
}

function openMobileMenu(){
  if(!mobileDropdown) return;
  mobileDropdown.hidden = false;
  hamburgerBtn?.setAttribute('aria-expanded', 'true');
}

hamburgerBtn?.addEventListener('click', ()=>{
  const isHidden = mobileDropdown.hidden;
  if(isHidden) openMobileMenu();
  else closeMobileMenu();
});

document.addEventListener('click', (e)=>{
  if(!mobileDropdown || mobileDropdown.hidden) return;
  const clickedInside = e.target.closest('.nav-mobile');
  if(!clickedInside) closeMobileMenu();
});

/* =========================
HERO VIDEO PAUSE/PLAY BASED ON VISIBILITY (video only)
- Endless loop
- No pausing on desktop load
- If you scroll "halfway down the video area", it pauses until you scroll back up.
========================= */
function setupHeroVideoAutopause(){
  const heroVideos = $$('[data-hero]');
  heroVideos.forEach(v=>{
    // Ensure play starts (autoplay muted should work)
    v.play().catch(()=>{ /* ignore autoplay restrictions */ });

    const observer = new IntersectionObserver((entries)=>{
      const entry = entries[0];
      if(!entry) return;

      // If less than 40% visible => pause
      // If more => play
      if(entry.intersectionRatio < 0.4){
        v.pause();
      }else{
        v.play().catch(()=>{});
      }
    }, { threshold: [0, 0.1, 0.25, 0.4, 0.6, 0.8, 1] });

    observer.observe(v);
  });
}
setupHeroVideoAutopause();

/* =========================
SAMPLES: two-row horizontal scroll tied to page scroll
Specs:
- offset = (window.scrollY - sectionTop + window.innerHeight) * 0.3
- Row 1: first 11 images, tripled, moves RIGHT: translateX(offset - 200)
- Row 2: remaining 10 images, tripled, moves LEFT: translateX(-(offset - 200))
- tile 420x270, rounded-2xl, object-cover, lazy loaded
- will-change: transform
- scroll listener passive
========================= */
const SAMPLE_GIFS = [
  "https://motionsites.ai/assets/hero-space-voyage-preview-eECLH3Yc.gif",
  "https://motionsites.ai/assets/hero-codenest-preview-Cgppc2qV.gif",
  "https://motionsites.ai/assets/hero-vex-ventures-preview-BczMFIiw.gif",
  "https://motionsites.ai/assets/hero-stellar-ai-v2-preview-DjvxjG3C.gif",
  "https://motionsites.ai/assets/hero-asme-preview-B_nGDnTP.gif",
  "https://motionsites.ai/assets/hero-transform-data-preview-Cx5OU29N.gif",
  "https://motionsites.ai/assets/hero-vitara-preview-Cjz2QYyU.gif",
  "https://motionsites.ai/assets/hero-terra-preview-BFjrCr7T.gif",
  "https://motionsites.ai/assets/hero-skyelite-preview-DHaZIgUv.gif",
  "https://motionsites.ai/assets/hero-aethera-preview-DknSlcTa.gif",
  "https://motionsites.ai/assets/hero-designpro-preview-D8c5_een.gif",
  "https://motionsites.ai/assets/hero-stellar-ai-preview-D3HL6bw1.gif",
  "https://motionsites.ai/assets/hero-xportfolio-preview-D4A8maiC.gif",
  "https://motionsites.ai/assets/hero-orbit-web3-preview-BXt4OttD.gif",
  "https://motionsites.ai/assets/hero-nexora-preview-cx5HmUgo.gif",
  "https://motionsites.ai/assets/hero-evr-ventures-preview-DZxeVFEX.gif",
  "https://motionsites.ai/assets/hero-planet-orbit-preview-DWAP8Z1P.gif",
  "https://motionsites.ai/assets/hero-new-era-preview-CocuDUm9.gif",
  "https://motionsites.ai/assets/hero-wealth-preview-B70idl_u.gif",
  "https://motionsites.ai/assets/hero-luminex-preview-CxOP7ce6.gif",
  "https://motionsites.ai/assets/hero-celestia-preview-0yO3jXO8.gif"
];

function buildSampleTiles(containerId, urls){
  const track = document.getElementById(containerId);
  if(!track) return;

  const frag = document.createDocumentFragment();
  urls.forEach(src=>{
    const tile = document.createElement('div');
    tile.className = 'sample-tile';

    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Sample motion preview';
    img.loading = 'lazy';

    tile.appendChild(img);
    frag.appendChild(tile);
  });

  track.innerHTML = '';
  track.appendChild(frag);
}

function initSamples(){
  // Row 1: first 11, tripled
  const row1 = SAMPLE_GIFS.slice(0, 11);
  const row1Tripled = [...row1, ...row1, ...row1];
  buildSampleTiles('samplesTrack1', row1Tripled);

  // Row 2: remaining 10, tripled
  const row2 = SAMPLE_GIFS.slice(11); // 10 left
  const row2Tripled = [...row2, ...row2, ...row2];
  buildSampleTiles('samplesTrack2', row2Tripled);
}
initSamples();

function initSampleScroll(){
  const section = document.querySelector('.samples');
  const track1 = document.getElementById('samplesTrack1');
  const track2 = document.getElementById('samplesTrack2');
  if(!section || !track1 || !track2) return;

  const onScroll = () => {
    const rect = section.getBoundingClientRect();
    const sectionTop = rect.top + window.pageYOffset;

    const offset = (window.scrollY - sectionTop + window.innerHeight) * 0.3;
    const x1 = (offset - 200);
    const x2 = -(offset - 200);

    track1.style.transform = `translate3d(${x1}px,0,0)`;
    track2.style.transform = `translate3d(${x2}px,0,0)`;
  };

  // passive listener
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
initSampleScroll();

/* =========================
TICKER (editable speed + distance via CSS var)
Specs: divider thats a horizontal ticker, easy to change distance/speed
We'll implement repeating halves for smooth wrap.
========================= */
function initTicker(){
  const ticker = $('#ticker');
  if(!ticker) return;

  // EDIT HERE: speed (seconds)
  const speedSeconds = 18; // change here
  ticker.style.setProperty('--ticker-speed', `${speedSeconds}s`);

  // Duplicate content for seamless loop
  const items = $$('.ticker-item', ticker);
  const html = items.map(n => n.outerHTML).join('');
  ticker.innerHTML = `<div class="ticker-move">${html}${html}</div>`;
}
initTicker();

/* =========================
BEFORE/AFTER drag
- centered
- drag back & forth
========================= */
function initBeforeAfter(){
  const stage = $('#baStage');
  const frontWrap = $('#baFrontWrap');
  const handle = $('#baHandle');
  if(!stage || !frontWrap || !handle) return;

  let dragging = false;

  function setPosition(clientX){
    const r = stage.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - r.left, 0), r.width);
    const pct = (x / r.width) * 100;
    frontWrap.style.width = `${pct}%`;
    handle.style.left = `${pct}%`;
  }

  stage.addEventListener('pointerdown', (e)=>{
    dragging = true;
    stage.setPointerCapture(e.pointerId);
    setPosition(e.clientX);
  });

  stage.addEventListener('pointermove', (e)=>{
    if(!dragging) return;
    setPosition(e.clientX);
  });

  stage.addEventListener('pointerup', (e)=>{
    dragging = false;
    try { stage.releasePointerCapture(e.pointerId); } catch {}
  });

  // initial
  setPosition(stage.getBoundingClientRect().left + stage.getBoundingClientRect().width * 0.5);
}
initBeforeAfter();

/* =========================
TESTIMONIALS carousel:
- 12 pictures, star rating, name
- text displayed on the right: For simplicity on this starter,
  each card contains image + quote + stars (easy to customize).
- every 3 seconds slide over one image at a time to the right
- display 3 images at a time
- user doesn't control scroll
- editable speed/distance
========================= */
const TEST_DATA = [
  { name: "John T.", stars: 5, quote: "My customers can finally read everything clearly. Looks great on my phone too.", img: "./assets/test-1.jpg" },
  { name: "Mike R.", stars: 5, quote: "The walkthrough made it easy. I knew exactly what to do next.", img: "./assets/test-2.jpg" },
  { name: "Dave S.", stars: 5, quote: "This is the first site that feels like it was built for older folks.", img: "./assets/test-3.jpg" },
  { name: "Robert K.", stars: 5, quote: "Fast, clean, and the CTA works. We got more calls within days.", img: "./assets/test-4.jpg" },
  { name: "Gary W.", stars: 4, quote: "The FAQ and testimonials built trust instantly. Visitors stick around.", img: "./assets/test-5.jpg" },
  { name: "Tom B.", stars: 5, quote: "No complicated jargon. Everything was explained in plain English.", img: "./assets/test-6.jpg" },
  { name: "Steve P.", stars: 5, quote: "Mobile looks perfect. Buttons are big and easy to tap.", img: "./assets/test-7.jpg" },
  { name: "Chris D.", stars: 5, quote: "I loved the before & after. It convinced me right away.", img: "./assets/test-8.jpg" },
  { name: "Frank L.", stars: 4, quote: "Great design and the process was smooth from start to finish.", img: "./assets/test-9.jpg" },
  { name: "Bill M.", stars: 5, quote: "The site is quick and the layout is super readable.", img: "./assets/test-10.jpg" },
  { name: "Paul N.", stars: 5, quote: "The systems part was surprisingly helpful.", img: "./assets/test-11.jpg" },
  { name: "Ed J.", stars: 5, quote: "Everything looks professional. The CTA gets clicks.", img: "./assets/test-12.jpg" }
];

function starsHtml(count){
  return '★'.repeat(count) + '☆'.repeat(5-count);
}

function initTestimonials(){
  const track = $('#testimonialTrack');
  if(!track) return;

  track.innerHTML = '';
  const frag = document.createDocumentFragment();

  TEST_DATA.forEach(item=>{
    const card = document.createElement('div');
    card.className = 't-card';

    card.innerHTML = `
      <div class="t-top">
        <div class="stars" aria-label="${item.stars} out of 5 stars">${starsHtml(item.stars)}</div>
        <div class="t-name">${item.name}</div>
      </div>
      <div class="t-img">
        <img src="${item.img}" alt="${item.name} testimonial photo" loading="lazy" />
      </div>
      <div class="t-quote">${item.quote}</div>
    `;
    frag.appendChild(card);
  });

  track.appendChild(frag);

  // Carousel motion
  const cardWidth = 360 + 16; // width + gap; keep in sync with CSS-ish
  const step = cardWidth;      // slide 1 at a time
  let idx = 0;

  // EDIT HERE: speed and visible count
  const intervalMs = 3000;

  // Make it loop smoothly by duplicating
  track.style.willChange = 'transform';
  const original = track.innerHTML;
  track.innerHTML = original + original; // duplicate

  const total = TEST_DATA.length;

  setInterval(()=>{
    idx = (idx + 1) % total;
    track.style.transform = `translate3d(${-idx * step}px,0,0)`;
  }, intervalMs);
}
initTestimonials();

/* =========================
AUDIENCE two-row carousel:
- top row slides LEFT (top row slides left)
- bottom row slides RIGHT
- each row: 12 images, display 3 at a time
- every 3 seconds slide the 3 images off and next 3
- user doesn't control scroll
- editable speed/distance
========================= */
const AUDIENCE = Array.from({length: 12}, (_, i)=>({
  title: ["Plumbers","Electricians","Roofers","HVAC","Landscapers","Auto","Cleaners","Remodelers","Painters","Carpenters","Handymen","Inspectors"][i] || `Trade ${i+1}`,
  img: `./assets/aud-${(i%12)+1}.jpg`
}));

function buildAudienceRow(trackElId, direction){
  const track = document.getElementById(trackElId);
  if(!track) return;

  track.innerHTML = '';
  const frag = document.createDocumentFragment();

  const rowItems = [...AUDIENCE, ...AUDIENCE]; // duplicate for looping
  rowItems.forEach(item=>{
    const card = document.createElement('div');
    card.className = 'aud-row-card';
    card.innerHTML = `
      <div class="aud-img">
        <img src="${item.img}" alt="${item.title}" loading="lazy" />
      </div>
      <div class="aud-footer">${item.title}</div>
    `;
    frag.appendChild(card);
  });

  track.appendChild(frag);

  // Motion
  const cardWidth = 300 + 16; // width + gap; align to CSS-ish
  const step = cardWidth * 3; // slide 3 at a time
  let idx = 0;

  const intervalMs = 3000; // EDIT HERE speed

  setInterval(()=>{
    idx = (idx + 1) % AUDIENCE.length; // step is 3 cards, but modulo can be forgiving for this starter
    const x = direction === 'left' ? -(idx * (cardWidth*3)) : (idx * (cardWidth*3));
    track.style.transform = `translate3d(${x}px,0,0)`;
  }, intervalMs);
}

function initAudience(){
  buildAudienceRow('audienceTopTrack', 'left');
  buildAudienceRow('audienceBottomTrack', 'right');
}
initAudience();

/* =========================
FAQ ACCORDION (single open)
========================= */
function initFAQ(){
  const list = $('#faqList');
  if(!list) return;

  const items = $$('.faq-item', list);

  items.forEach(item=>{
    const q = $('.faq-q', item);
    const a = $('.faq-a', item);
    q.addEventListener('click', ()=>{
      const isOpen = item.classList.contains('open');
      // close others
      items.forEach(other=>{
        if(other !== item) other.classList.remove('open');
        const oq = $('.faq-q', other);
        if(oq) oq.setAttribute('aria-expanded','false');
      });

      // toggle this
      if(isOpen){
        item.classList.remove('open');
        q.setAttribute('aria-expanded','false');
      }else{
        item.classList.add('open');
        q.setAttribute('aria-expanded','true');
      }
    });
  });
}
initFAQ();
