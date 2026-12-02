/* ═══ GOOGLE REVIEWS (via Featurable) — settings ═══
   The "Guest Reviews" section loads the latest Google reviews on every visit
   from Featurable (featurable.com), which syncs them from the Google Business
   Profile. Manage the widget there; the site only reads its review data and
   shows it in the site's own style. */
const REVIEWS = {
  featurableWidgetId: '0ee2d3cb-396c-483a-8f3f-d70e8910bb19',
  googleMapsUrl: 'https://maps.google.com/?cid=17283477358302962623', // "Read all reviews" link
  minRating: 4,   // show only reviews with at least this many stars
  maxReviews: 3   // newest first
};
const reviewsSection = document.getElementById('reviews');
const reviewsEnabled = Boolean(REVIEWS.featurableWidgetId && reviewsSection);
// Unhide before the reveal-on-scroll code below measures the page
if (reviewsEnabled) reviewsSection.hidden = false;

/* ─── CURSOR (desktop/mouse only — skipped on touch devices) ─── */
const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
if (!isTouchDevice) {
  const cur = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  let mx=0, my=0, rx=0, ry=0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function animCursor() {
    cur.style.transform = `translate(${mx-4}px,${my-4}px)`;
    rx += (mx-rx)*0.1; ry += (my-ry)*0.1;
    ring.style.transform = `translate(${rx-19}px,${ry-19}px)`;
    requestAnimationFrame(animCursor);
  })();
}

/* ─── SCROLL PROGRESS ─── */
const bar = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight);
  bar.style.transform = `scaleX(${pct})`;
}, { passive: true });

/* ─── NAVBAR SCROLL ─── */
const nav = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ─── CLEAN URLS ───
   1. Old section links (#pricing, #booking, #day — e.g. shared in old messages)
      jump to the renamed section and the address is corrected.
   2. "Home" links (logo, footer) scroll to the top and leave the address without a #. */
const LEGACY_HASHES = { pricing: 'services', booking: 'book', day: 'itinerary', home: '' };

function cleanUrl(hash) {
  history.replaceState(null, '', location.pathname + location.search + (hash ? '#' + hash : ''));
}
function redirectLegacyHash() {
  const old = location.hash.slice(1);
  if (!(old in LEGACY_HASHES)) return;
  const target = LEGACY_HASHES[old];
  cleanUrl(target);
  if (target) document.getElementById(target)?.scrollIntoView();
  else window.scrollTo(0, 0);
}
redirectLegacyHash();
window.addEventListener('hashchange', redirectLegacyHash);

document.querySelectorAll('[data-scroll-top]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    if (typeof closeMobile === 'function') closeMobile();
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    cleanUrl('');
  });
});

/* ─── REVEAL ON SCROLL ───
   Elements are hidden only while <html> has the "js" class (set in <head>).
   Anything that is on screen OR already scrolled past is revealed — so a fast
   scroll or an anchor jump (#services, #gallery) never leaves empty sections. */
let pendingReveals = Array.from(document.querySelectorAll('.reveal'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function revealInView() {
  const limit = window.innerHeight - 40;
  pendingReveals = pendingReveals.filter(el => {
    if (el.getBoundingClientRect().top < limit) { el.classList.add('in'); return false; }
    return true;
  });
  if (!pendingReveals.length) {
    window.removeEventListener('scroll', onRevealScroll);
    window.removeEventListener('resize', onRevealScroll);
  }
}
let revealTicking = false;
function onRevealScroll() {
  if (revealTicking) return;
  revealTicking = true;
  requestAnimationFrame(() => { revealTicking = false; revealInView(); });
}

if (reduceMotion) {
  pendingReveals.forEach(el => el.classList.add('in'));
  pendingReveals = [];
} else {
  window.addEventListener('scroll', onRevealScroll, { passive: true });
  window.addEventListener('resize', onRevealScroll, { passive: true });
  window.addEventListener('hashchange', revealInView);
  window.addEventListener('load', revealInView);
  revealInView();
}

/* ─── MOBILE MENU ─── */
const menu = document.getElementById('mobileMenu');
const burger = document.getElementById('hamburger');

function isMobileOpen() {
  return menu.classList.contains('open');
}

function toggleMobile() {
  menu.classList.toggle('open');
  burger.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(isMobileOpen()));
}
function closeMobile() {
  menu.classList.remove('open');
  burger.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}

document.addEventListener('click', e => {
  if (!isMobileOpen()) return;
  if (menu.contains(e.target) || burger.contains(e.target)) return;
  closeMobile();
});

document.addEventListener('keydown', e => {
  if (!isMobileOpen()) return;
  if (e.key === 'Escape') { closeMobile(); burger.focus(); return; }
  // Keep keyboard focus inside the open menu (hamburger + menu links)
  if (e.key === 'Tab') {
    const items = [burger, ...menu.querySelectorAll('a')];
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!items.includes(document.activeElement)) { e.preventDefault(); first.focus(); }
  }
});

// Close the menu when the window grows to the desktop layout (must match the CSS breakpoint)
const desktopNav = window.matchMedia('(min-width: 1025px)');
desktopNav.addEventListener('change', e => { if (e.matches) closeMobile(); });

/* ─── ACTIVE SECTION IN NAV ───
   Highlights the nav link of the section in the middle of the screen. */
const navSectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu a[href^="#"]'));
const spySections = ['about', 'services', 'itinerary', 'gallery', 'book', 'contact']
  .map(id => document.getElementById(id)).filter(Boolean);

function setActiveSection(id) {
  navSectionLinks.forEach(a => {
    const on = a.getAttribute('href') === '#' + id;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  });
}
if ('IntersectionObserver' in window) {
  const spyObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); });
  }, { rootMargin: '-45% 0px -54% 0px' });
  spySections.forEach(s => spyObs.observe(s));
  // Clear the highlight when back on the hero
  const hero = document.getElementById('home');
  if (hero) new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActiveSection(''); });
  }, { rootMargin: '-45% 0px -54% 0px' }).observe(hero);
}

/* ─── FULL GALLERY EXPAND ─── */
const fullGalleryBtn = document.getElementById('fullGalleryBtn');
const extraGallery = document.getElementById('extraGallery');

if (fullGalleryBtn && extraGallery) {
  fullGalleryBtn.addEventListener('click', e => {
    e.preventDefault();
    extraGallery.classList.add('open');
    extraGallery.setAttribute('aria-hidden', 'false');
    fullGalleryBtn.remove();

    const navBar = document.getElementById('navbar');
    const navOffset = navBar ? navBar.offsetHeight + 10 : 80;

    requestAnimationFrame(() => {
      const targetTop = extraGallery.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({ top: Math.max(targetTop, 0), behavior: 'smooth' });
    });
  });
}

/* ─── MOBILE BOOKING BAR ───
   Visible below 768px (CSS); slides away while "Reserve Your Voyage" is on screen. */
const mobileBookBar = document.getElementById('mobileBookBar');
const bookingSection = document.getElementById('book');
if (mobileBookBar && bookingSection && 'IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    entries.forEach(e => mobileBookBar.classList.toggle('is-away', e.isIntersecting));
  }).observe(bookingSection);
}

/* ─── GALLERY LIGHTBOX ───
   Click / Enter on a photo opens it in a <dialog>. Esc, click outside or ✕ closes;
   ← → (keys or buttons) move between photos; focus stays inside while open and
   returns to the photo afterwards. */
const lightbox = document.getElementById('lightbox');
const galleryItems = Array.from(document.querySelectorAll('#gallery .gallery-grid .g-item'));

if (lightbox && typeof lightbox.showModal === 'function' && galleryItems.length) {
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbCount = document.getElementById('lightboxCount');
  let lbIndex = 0;
  let lbOpener = null;

  function showPhoto(i) {
    const n = galleryItems.length;
    lbIndex = (i + n) % n;
    const item = galleryItems[lbIndex];
    const img = item.querySelector('img');
    const cap = item.querySelector('.g-caption');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = cap ? cap.textContent : '';
    lbCount.textContent = (lbIndex + 1) + ' / ' + n;
  }

  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => {
      lbOpener = item;
      showPhoto(i);
      lightbox.showModal();
    });
  });

  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('.lightbox-prev').addEventListener('click', () => showPhoto(lbIndex - 1));
  lightbox.querySelector('.lightbox-next').addEventListener('click', () => showPhoto(lbIndex + 1));

  // Click on the dark area around the photo closes
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-figure')) lightbox.close();
  });

  lightbox.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(lbIndex - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(lbIndex + 1); }
    else if (e.key === 'Tab') {
      // Focus trap: cycle between the dialog's buttons
      const focusables = Array.from(lightbox.querySelectorAll('button'));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!lightbox.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });

  // Esc fires "cancel" then "close" natively; return focus to the photo
  lightbox.addEventListener('close', () => {
    if (lbOpener) lbOpener.focus();
  });
}

/* ─── LANGUAGE TOGGLE (EN / ΕΛ) ─── */
const I18N = {
  en: {
    'nav.about': 'About',
    'nav.gallery': 'Gallery',
    'nav.pricing': 'Services',
    'nav.contact': 'Contact',
    'nav.book': 'Book Now',
    'nav.day': 'A Day on Board',
    'nav.skip': 'Skip to content',
    'nav.langLabel': 'Switch language to Greek',
    'nav.menuLabel': 'Menu',
    'hero.eyebrow': 'Paxos & Antipaxos, Ionian Sea',
    'hero.title': 'Experience the<br>Magic of Paxos<br><em>with Nautilos.</em>',
    'hero.sub': 'Tours to the Blue Caves, full-island cruises around Paxos and Antipaxos, and transfers across the Ionian - where crystal waters meet timeless elegance.',
    'hero.cta1': 'Reserve Your Day',
    'hero.cta2': 'Discover More',
    'hero.scroll': 'Scroll',
    'about.badge': 'Years of Excellence',
    'about.eyebrow': 'About the Vessel',
    'about.title': 'Where Elegance Meets<br><em>the Open Sea</em>',
    'about.p1': 'The Nautilos is crafted for those who seek the finest experience on the water. A professionally trained crew, comfortable decks, and genuine local hospitality make every trip unforgettable.',
    'about.p2': 'We navigate routes most visitors never discover — the Blue Caves, hidden coves, and the turquoise waters between Paxos and Antipaxos.',
    'about.pill1': 'Premium Comfort',
    'about.pill2': 'Expert Crew',
    'about.pill3': 'Guided Routes',
    'about.ownerLabel': 'The Owner',
    'about.ownerName': 'Tasos Mitsialis',
    'about.ownerDesc': 'Founder of Nautilos — born and raised on these waters.',
    'about.captainLabel': 'Your Captain',
    'about.captainName': 'Alexandros Mitsialis',
    'about.captainPhoto': 'Alexandros Mitsialis, captain of Nautilos',
    'about.captainPhoto2': 'Alexandros Mitsialis with a jet ski',
    'about.captainDesc': "12+ years of experience navigating the Ionian's hidden coves and coastlines.",
    'about.link': 'Discover all amenities',
    'pricing.eyebrow': 'Tours & Transfers',
    'pricing.title': 'Your Perfect Day at Sea',
    'pricing.badge': 'Daily Charter',
    'pricing.perDay': '/day',
    'pricing.includes': "What's Included",
    'pricing.li1': 'Professional captain & crew',
    'pricing.li2': 'Full day cruise',
    'pricing.li3': 'Swimming stops at Antipaxos',
    'pricing.li4': 'Onboard sound system',
    'pricing.li6': 'Up to 10 guests',
    'pricing.cta': 'Reserve Your Day',
    'pricing.from': 'From €[PRICE] per day',
    'pricing.inPrice': 'Included in the Price',
    'pricing.in1': 'SUP boards',
    'pricing.in2': 'Water toys',
    'pricing.in3': 'Drinks and soft drinks',
    'pricing.in4': 'Sunset at sea (on request)',
    'day.eyebrow': 'Daily Charter',
    'day.title': 'A Day on Board',
    'day.sub': 'A Daily Charter: out from Gaios Port in the morning, back in the evening.',
    'day.mapTitle': 'Map of Paxos and Antipaxos with the Daily Charter stops and other places on the islands',
    'day.legendStops': 'Daily Charter stops',
    'day.legendPlaces': 'Other places',
    'day.pLakka': 'Lakka',
    'day.pLoggos': 'Loggos',
    'day.pErimitis': 'Erimitis',
    'day.pMongonisi': 'Mongonisi',
    'day.pVrika': 'Vrika',
    'day.pVoutoumi': 'Voutoumi',
    'day.seeTitle': "What You'll See",
    'day.seeNote': 'The order of the stops is adapted to each group and to the weather.',
    'day.paxos': 'Paxos',
    'day.antipaxos': 'Antipaxos',
    'day.s1Time': 'Departure 09:00',
    'day.s1Title': 'Gaios',
    'day.s1Desc': 'Departure from Gaios Port.',
    'day.s2Title': 'Blue Caves',
    'day.s2Desc': 'Sea caves on the west coast of Paxos, with deep blue water inside.',
    'day.s2Alt': 'A swimmer in the deep blue water of a sea cave, seen from the boat',
    'day.s3Title': 'Ortholithos',
    'day.s3Desc': 'A tall rock rising from the sea off the west coast of Paxos.',
    'day.s3Alt': 'Ortholithos rock at sunset, Paxos',
    'day.s4Title': 'Kaltsionisi Channel',
    'day.s4Desc': 'The narrow passage between Mongonisi and the islet of Kaltsionisi, at the southern tip of Paxos.',
    'day.s4Alt': 'A chapel by the water at the southern tip of Paxos, seen from the bow of the boat',
    'day.s5Title': 'Antipaxos',
    'day.s5Desc': 'Swimming stop at the beaches of Antipaxos, in clear turquoise water.',
    'day.s5Alt': 'Turquoise water in front of a beach on Antipaxos',
    'day.s6Title': 'Sunset at sea',
    'day.s6Tag': 'On request',
    'day.s6Desc': 'Stay out for the sunset, with a later return to Gaios.',
    'day.s6Alt': 'The sun setting over the sea',
    'day.s7Title': 'Back to Gaios',
    'day.s7Desc': 'Return to Gaios Port.',
    'lightbox.label': 'Photo viewer',
    'lightbox.close': 'Close',
    'lightbox.prev': 'Previous photo',
    'lightbox.next': 'Next photo',
    'services.cruiseTitle': 'Full Island Cruise',
    'services.cruiseDesc': 'A relaxed full-day route around both Paxos and Antipaxos — the Blue Caves, every cove, every beach.',
    'services.transferTitle': 'Transfers',
    'services.transferDesc': 'Corfu, Igoumenitsa, Sivota, Parga — or anywhere else along the coast, on request.',
    'services.enquire': 'Contact us for a quote →',
    'gallery.eyebrow': 'Visual Journey',
    'gallery.title': 'A Glimpse',
    'gallery.c1': 'The Vessel',
    'gallery.c2': 'From Above',
    'gallery.c3': 'Nautilos by Night',
    'gallery.c4': 'Blue Caves',
    'gallery.c5': 'Erimitis Beach',
    'gallery.c6': 'Ortholithos at Sunset',
    'gallery.c7': 'The Nautilos',
    'gallery.c8': 'On Deck',
    'gallery.c9': 'At the Quay',
    'gallery.c10': 'Swimming in the Caves',
    'gallery.c11': 'Under the Surface',
    'gallery.alt1': 'The Nautilos anchored by day',
    'gallery.alt2': 'The Nautilos cruising, seen from above',
    'gallery.alt3': 'The Nautilos at the port at night',
    'gallery.alt4': 'Deep blue water inside one of the Blue Caves of Paxos, seen from the boat',
    'gallery.alt6': 'Ortholithos rock at sunset, Paxos',
    'gallery.alt8': 'Guests relaxing on the bow of the Nautilos in a turquoise bay',
    'gallery.alt9': 'The Nautilos moored at a quay in clear turquoise water',
    'gallery.alt10': 'Guests swimming and snorkelling in the blue water of a sea cave',
    'gallery.alt11': 'A swimmer diving underwater beneath the arch of a sea cave, with a rock beyond',
    'gallery.viewFull': 'View Full Gallery',
    'booking.eyebrow': 'Reserve Your Voyage',
    'booking.title': 'Ready to <em>Set Sail?</em>',
    'booking.sub': 'Contact us via your preferred app, or call directly — including enquiries about island cruises and transfers.',
    'booking.waSub': 'Message us now',
    'booking.vbSub': 'Chat on Viber',
    'booking.callName': 'Call',
    'booking.igSub': 'DM us on Instagram',
    'booking.location': '<strong>Gaios Port, Paxos</strong> · Daily departures at 09:00',
    'contact.eyebrow': 'Find Us',
    'contact.title': 'Gaios Port, <em>Paxos</em>',
    'contact.mapLink': 'Open larger map →',
    'contact.addressLabel': 'Departure Point',
    'contact.addressValue': 'Gaios Port, Paxos, Ionian Islands',
    'contact.hoursLabel': 'Season & Hours',
    'contact.hoursValue': 'May – October',
    'contact.phoneLabel': 'Phone',
    'testi.eyebrow': 'Guest Reviews',
    'testi.title': 'Words from the <em>Open Sea</em>',
    'testi.all': 'Read all reviews on Google',
    'testi.note': 'A selection of our reviews on Google.',
    'testi.count': '{n} reviews on Google',
    'testi.rating': 'Rated {r} out of 5',
    'testi.stars': '{n} out of 5 stars',
    'testi.translated': 'Translated by Google',
    'testi.write': 'Write a review',
    'footer.desc': 'Boat tours to the Blue Caves, island cruises, and transfers in the Ionian Sea. Gaios, Paxos, Greece. Available May–October.',
    'footer.newsPlaceholder': 'Your email address',
    'footer.newsBtn': 'Coming Soon',
    'footer.newsNote': 'Newsletter launching soon.',
    'footer.quickLinks': 'Quick Links',
    'footer.home': 'Home',
    'footer.follow': 'Follow Us',
    'footer.followDesc': 'Behind-the-scenes moments and exclusive deals.',
    'footer.copyright': '© 2026 Nautilos. All rights reserved.'
  },
  el: {
    'nav.about': 'Σχετικά',
    'nav.gallery': 'Φωτογραφίες',
    'nav.pricing': 'Υπηρεσίες',
    'nav.contact': 'Επικοινωνία',
    'nav.book': 'Κράτηση',
    'nav.day': 'Μια Μέρα στο Σκάφος',
    'nav.skip': 'Μετάβαση στο περιεχόμενο',
    'nav.langLabel': 'Αλλαγή γλώσσας σε Αγγλικά',
    'nav.menuLabel': 'Μενού',
    'hero.eyebrow': 'Παξοί & Αντίπαξοι, Ιόνιο Πέλαγος',
    'hero.title': 'Ζήστε τη<br>Μαγεία των Παξών<br><em>με το Nautilos.</em>',
    'hero.sub': 'Εκδρομές στις Γαλάζιες Σπηλιές, κρουαζιέρες γύρω από Παξούς και Αντίπαξους, και μεταφορές σε όλο το Ιόνιο - εκεί όπου τα κρυστάλλινα νερά συναντούν τη διαχρονική κομψότητα.',
    'hero.cta1': 'Κλείστε τη Μέρα σας',
    'hero.cta2': 'Μάθετε Περισσότερα',
    'hero.scroll': 'Κύλιση',
    'about.badge': 'Χρόνια Εμπειρίας',
    'about.eyebrow': 'Σχετικά με το Σκάφος',
    'about.title': 'Όπου η Κομψότητα Συναντά<br><em>την Ανοιχτή Θάλασσα</em>',
    'about.p1': 'Το Nautilos είναι φτιαγμένο για όσους αναζητούν την καλύτερη εμπειρία στη θάλασσα. Έμπειρο πλήρωμα, άνετα καταστρώματα και γνήσια ντόπια φιλοξενία κάνουν κάθε ταξίδι αξέχαστο.',
    'about.p2': 'Ταξιδεύουμε σε διαδρομές που οι περισσότεροι επισκέπτες δεν ανακαλύπτουν ποτέ - τις Γαλάζιες Σπηλιές, κρυφούς όρμους και τα τιρκουάζ νερά ανάμεσα σε Παξούς και Αντίπαξους.',
    'about.pill1': 'Άνεση & Ποιότητα',
    'about.pill2': 'Έμπειρο Πλήρωμα',
    'about.pill3': 'Ξεναγήσεις',
    'about.ownerLabel': 'Ο Ιδιοκτήτης',
    'about.ownerName': 'Τάσος Μητσιάλης',
    'about.ownerDesc': 'Ιδρυτής του Nautilos - γεννημένος και μεγαλωμένος σε αυτά τα νερά.',
    'about.captainLabel': 'Ο Καπετάνιος',
    'about.captainName': 'Αλέξανδρος Μητσιάλης',
    'about.captainPhoto': 'Ο Αλέξανδρος Μητσιάλης, καπετάνιος του Nautilos',
    'about.captainPhoto2': 'Ο Αλέξανδρος Μητσιάλης με τζετ σκι',
    'about.captainDesc': '12+ χρόνια εμπειρίας στους κρυφούς όρμους και τις ακτές του Ιονίου.',
    'about.link': 'Δείτε όλες τις παροχές',
    'pricing.eyebrow': 'Εκδρομές & Μεταφορές',
    'pricing.title': 'Η Τέλεια Μέρα σας στη Θάλασσα',
    'pricing.badge': 'Ημερήσια Ναύλωση',
    'pricing.perDay': '/ημέρα',
    'pricing.includes': 'Τι Περιλαμβάνεται',
    'pricing.li1': 'Επαγγελματίας καπετάνιος & πλήρωμα',
    'pricing.li2': 'Ολοήμερη κρουαζιέρα',
    'pricing.li3': 'Στάσεις για κολύμπι στους Αντίπαξους',
    'pricing.li4': 'Ηχοσύστημα εν πλω',
    'pricing.li5': 'Ποτά καλωσορίσματος & εξοπλισμός snorkeling',
    'pricing.li6': 'Έως 10 επιβάτες',
    'pricing.cta': 'Κλείστε τη Μέρα σας',
    'pricing.from': 'Από €[PRICE] την ημέρα',
    'pricing.inPrice': 'Περιλαμβάνονται στην Τιμή',
    'pricing.in1': 'Σανίδες SUP',
    'pricing.in2': 'Θαλάσσια παιχνίδια',
    'pricing.in3': 'Ποτά και αναψυκτικά',
    'pricing.in4': 'Ηλιοβασίλεμα στη θάλασσα (κατόπιν αιτήματος)',
    'day.eyebrow': 'Ημερήσια Ναύλωση',
    'day.title': 'Μια Μέρα στο Σκάφος',
    'day.sub': 'Μια Ημερήσια Ναύλωση: αναχώρηση από το λιμάνι του Γάιου το πρωί, επιστροφή το απόγευμα.',
    'day.mapTitle': 'Χάρτης Παξών και Αντιπαξών με τις στάσεις της Ημερήσιας Ναύλωσης και άλλα σημεία των νησιών',
    'day.legendStops': 'Στάσεις της εκδρομής',
    'day.legendPlaces': 'Άλλα σημεία',
    'day.pLakka': 'Λάκκα',
    'day.pLoggos': 'Λόγγος',
    'day.pErimitis': 'Ερημίτης',
    'day.pMongonisi': 'Μογγονήσι',
    'day.pVrika': 'Βρίκα',
    'day.pVoutoumi': 'Βουτούμι',
    'day.seeTitle': 'Τι θα Δείτε',
    'day.seeNote': 'Η σειρά των στάσεων προσαρμόζεται σε κάθε παρέα και στον καιρό.',
    'day.paxos': 'Παξοί',
    'day.antipaxos': 'Αντίπαξοι',
    'day.s1Time': 'Αναχώρηση 09:00',
    'day.s1Title': 'Γάιος',
    'day.s1Desc': 'Αναχώρηση από το λιμάνι του Γάιου.',
    'day.s2Title': 'Γαλάζιες Σπηλιές',
    'day.s2Desc': 'Θαλάσσιες σπηλιές στη δυτική ακτή των Παξών, με βαθιά μπλε νερά.',
    'day.s2Alt': 'Κολύμπι στα βαθιά μπλε νερά μιας θαλάσσιας σπηλιάς, από το σκάφος',
    'day.s3Title': 'Ορθόλιθος',
    'day.s3Desc': 'Ψηλός βράχος που υψώνεται μέσα από τη θάλασσα, στη δυτική ακτή των Παξών.',
    'day.s3Alt': 'Ο βράχος Ορθόλιθος στο ηλιοβασίλεμα, Παξοί',
    'day.s4Title': 'Κανάλι Καλτσονησίου',
    'day.s4Desc': 'Το στενό πέρασμα ανάμεσα στο Μογγονήσι και το νησάκι Καλτσονήσι, στο νότιο άκρο των Παξών.',
    'day.s4Alt': 'Εκκλησάκι δίπλα στο νερό στο νότιο άκρο των Παξών, από την πλώρη του σκάφους',
    'day.s5Title': 'Αντίπαξοι',
    'day.s5Desc': 'Στάση για κολύμπι στις παραλίες των Αντιπαξών, σε καθαρά τιρκουάζ νερά.',
    'day.s5Alt': 'Τιρκουάζ νερά μπροστά σε παραλία στους Αντίπαξους',
    'day.s6Title': 'Ηλιοβασίλεμα στη θάλασσα',
    'day.s6Tag': 'Κατόπιν αιτήματος',
    'day.s6Desc': 'Μείνετε στη θάλασσα για το ηλιοβασίλεμα, με επιστροφή στον Γάιο αργότερα.',
    'day.s6Alt': 'Ο ήλιος δύει πάνω από τη θάλασσα',
    'day.s7Title': 'Πίσω στον Γάιο',
    'day.s7Desc': 'Επιστροφή στο λιμάνι του Γάιου.',
    'lightbox.label': 'Προβολή φωτογραφιών',
    'lightbox.close': 'Κλείσιμο',
    'lightbox.prev': 'Προηγούμενη φωτογραφία',
    'lightbox.next': 'Επόμενη φωτογραφία',
    'services.cruiseTitle': 'Γύρος του Νησιού',
    'services.cruiseDesc': 'Χαλαρή ολοήμερη διαδρομή γύρω από Παξούς και Αντίπαξους — Γαλάζιες Σπηλιές, κάθε όρμος, κάθε παραλία.',
    'services.transferTitle': 'Μεταφορές',
    'services.transferDesc': 'Κέρκυρα, Ηγουμενίτσα, Σύβοτα, Πάργα - ή οπουδήποτε αλλού στις ακτές, κατόπιν συνεννόησης.',
    'services.enquire': 'Επικοινωνήστε για προσφορά →',
    'gallery.eyebrow': 'Οπτικό Ταξίδι',
    'gallery.title': 'Μια Ματιά',
    'gallery.c1': 'Το Σκάφος',
    'gallery.c2': 'Από Ψηλά',
    'gallery.c3': 'Το Nautilos τη Νύχτα',
    'gallery.c4': 'Γαλάζιες Σπηλιές',
    'gallery.c5': 'Παραλία Ερημίτης',
    'gallery.c6': 'Ορθόλιθος στο Ηλιοβασίλεμα',
    'gallery.c7': 'Το Nautilos',
    'gallery.c8': 'Στο Κατάστρωμα',
    'gallery.c9': 'Στην Προβλήτα',
    'gallery.c10': 'Κολύμπι στις Σπηλιές',
    'gallery.c11': 'Κάτω από την Επιφάνεια',
    'gallery.alt1': 'Το Nautilos αγκυροβολημένο τη μέρα',
    'gallery.alt2': 'Το Nautilos εν πλω, από ψηλά',
    'gallery.alt3': 'Το Nautilos στο λιμάνι τη νύχτα',
    'gallery.alt4': 'Βαθύ μπλε νερό μέσα σε μία από τις Γαλάζιες Σπηλιές των Παξών, από το σκάφος',
    'gallery.alt6': 'Ο βράχος Ορθόλιθος στο ηλιοβασίλεμα, Παξοί',
    'gallery.alt8': 'Επιβάτες χαλαρώνουν στην πλώρη του Nautilos σε έναν τιρκουάζ κόλπο',
    'gallery.alt9': 'Το Nautilos δεμένο σε προβλήτα, σε καθαρά τιρκουάζ νερά',
    'gallery.alt10': 'Επιβάτες κολυμπούν με μάσκα στα μπλε νερά μιας θαλάσσιας σπηλιάς',
    'gallery.alt11': 'Βουτιά κάτω από την αψίδα μιας θαλάσσιας σπηλιάς, με έναν βράχο στο βάθος',
    'gallery.viewFull': 'Δείτε Όλες τις Φωτογραφίες',
    'booking.eyebrow': 'Κλείστε το Ταξίδι σας',
    'booking.title': 'Έτοιμοι να <em>Σαλπάρουμε;</em>',
    'booking.sub': 'Επικοινωνήστε μέσω της εφαρμογής που προτιμάτε ή καλέστε μας - και για κρουαζιέρες και μεταφορές.',
    'booking.waSub': 'Στείλτε μας μήνυμα',
    'booking.vbSub': 'Συνομιλία στο Viber',
    'booking.callName': 'Κλήση',
    'booking.igSub': 'Μήνυμα στο Instagram',
    'booking.location': '<strong>Λιμάνι Γάιου, Παξοί</strong> · Αναχωρήσεις καθημερινά στις 09:00',
    'contact.eyebrow': 'Βρείτε μας',
    'contact.title': 'Λιμάνι Γάιου, <em>Παξοί</em>',
    'contact.mapLink': 'Άνοιγμα μεγαλύτερου χάρτη →',
    'contact.addressLabel': 'Σημείο Αναχώρησης',
    'contact.addressValue': 'Λιμάνι Γάιου, Παξοί, Ιόνια Νησιά',
    'contact.hoursLabel': 'Σεζόν & Ωράριο',
    'contact.hoursValue': 'Μάιος – Οκτώβριος',
    'contact.phoneLabel': 'Τηλέφωνο',
    'testi.eyebrow': 'Κριτικές Επισκεπτών',
    'testi.title': 'Λόγια από την <em>Ανοιχτή Θάλασσα</em>',
    'testi.all': 'Δείτε όλες τις κριτικές στο Google',
    'testi.note': 'Επιλογή από τις κριτικές μας στο Google.',
    'testi.count': '{n} κριτικές στο Google',
    'testi.rating': 'Βαθμολογία {r} στα 5',
    'testi.stars': '{n} στα 5 αστέρια',
    'testi.translated': 'Μετάφραση από το Google',
    'testi.write': 'Γράψτε μια κριτική',
    'footer.desc': 'Εκδρομές στις Γαλάζιες Σπηλιές, κρουαζιέρες και μεταφορές στο Ιόνιο. Γάιος, Παξοί. Διαθέσιμο Μάιο–Οκτώβριο.',
    'footer.newsPlaceholder': 'Η διεύθυνση email σας',
    'footer.newsBtn': 'Έρχεται Σύντομα',
    'footer.newsNote': 'Το newsletter έρχεται σύντομα.',
    'footer.quickLinks': 'Γρήγοροι Σύνδεσμοι',
    'footer.home': 'Αρχική',
    'footer.follow': 'Ακολουθήστε μας',
    'footer.followDesc': 'Στιγμές από τα παρασκήνια και αποκλειστικές προσφορές.',
    'footer.copyright': '© 2026 Nautilos. Με επιφύλαξη παντός δικαιώματος.'
  }
};

// The site always opens in English; ΕΛ applies until the page is reloaded or closed.
let currentLang = 'en';
// Clear the choice older versions of the site saved, so returning visitors also start in English
try { localStorage.removeItem('nautilos-lang'); } catch (e) { /* ignore */ }

function applyLang(lang) {
  const dict = I18N[lang];
  if (!dict) return;
  currentLang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key] !== undefined) el.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (dict[key] !== undefined) el.innerHTML = dict[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => {
    const key = el.getAttribute('data-i18n-alt');
    if (dict[key] !== undefined) el.setAttribute('alt', dict[key]);
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria-label');
    if (dict[key] !== undefined) el.setAttribute('aria-label', dict[key]);
  });
  // Toggle button shows the language you'd switch TO
  document.querySelectorAll('[data-lang-label]').forEach(el => {
    el.textContent = lang === 'en' ? 'ΕΛ' : 'EN';
  });
  renderReviews();
}

function toggleLang() {
  applyLang(currentLang === 'en' ? 'el' : 'en');
}

// The HTML is already in English; just make sure the toggle offers ΕΛ
document.querySelectorAll('[data-lang-label]').forEach(el => { el.textContent = 'ΕΛ'; });

/* ─── GOOGLE REVIEWS (via Featurable) ───
   Fetches the review data when the section is about to be seen and shows the
   newest good reviews (REVIEWS.minRating and up). In English the text Google
   translated is shown (marked as such); in Greek the review as it was written.
   If anything fails, only the "Read all reviews on Google" link remains. */
let reviewsData = null; // { rating, count, writeUrl, branding, reviews: [...] }

function reviewsT(key, vars) {
  let str = (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || '';
  Object.keys(vars || {}).forEach(k => { str = str.replace('{' + k + '}', vars[k]); });
  return str;
}

// Follows the widget's "name display" setting (default: "Nathalie K.")
function formatReviewerName(name, mode) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'Google user';
  if (mode === 'fullName' || parts.length === 1) return parts.join(' ');
  if (mode === 'firstNamesOnly' || mode === 'firstName') return parts[0];
  return parts[0] + ' ' + parts[parts.length - 1].charAt(0) + '.';
}

function renderReviews() {
  if (!reviewsData) return;
  const locale = currentLang === 'el' ? 'el-GR' : 'en-GB';
  const summary = document.getElementById('reviewsSummary');
  const grid = document.getElementById('reviewsGrid');

  if (reviewsData.rating && reviewsData.count) {
    const r = Number(reviewsData.rating).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    summary.textContent = '';
    const star = document.createElement('span');
    star.className = 'reviews-star';
    star.setAttribute('aria-hidden', 'true');
    star.textContent = '★ ';
    const rating = document.createElement('span');
    rating.textContent = r;
    rating.setAttribute('aria-label', reviewsT('testi.rating', { r }));
    summary.append(star, rating, ' · ' + reviewsT('testi.count', { n: Number(reviewsData.count).toLocaleString(locale) }));
    summary.hidden = false;
  }

  const dateFmt = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
  grid.textContent = '';
  reviewsData.reviews.forEach(rv => {
    // English page: Google's English text; Greek page: the review as written
    const showTranslation = currentLang === 'en' && rv.translated;
    const card = document.createElement('figure');
    card.className = 'testi-card';

    const stars = document.createElement('div');
    stars.className = 'testi-stars';
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', reviewsT('testi.stars', { n: rv.rating }));
    stars.textContent = '★'.repeat(rv.rating);

    const quote = document.createElement('blockquote');
    quote.className = 'testi-quote';
    if (showTranslation) quote.lang = 'en';
    quote.textContent = '“' + (showTranslation ? rv.translated : rv.original) + '”';

    const author = document.createElement('figcaption');
    author.className = 'testi-author';
    const name = document.createElement('span');
    name.textContent = rv.author;
    // Greek names: lets the uppercase style drop the accents (ΝΤΑΝΙΕΛΑ, not ΝΤΑΝΙΈΛΑ)
    if (/[Ͱ-Ͽἀ-῿]/.test(rv.author)) name.lang = 'el';
    author.append(name);
    if (rv.date) {
      const date = document.createElement('span');
      date.className = 'testi-date';
      date.textContent = dateFmt.format(rv.date);
      author.append(date);
    }
    if (showTranslation) {
      const note = document.createElement('span');
      note.className = 'testi-date';
      note.textContent = reviewsT('testi.translated');
      author.append(note);
    }

    card.append(stars, quote, author);
    grid.append(card);
  });

  const write = document.getElementById('reviewsWrite');
  if (write && reviewsData.writeUrl) { write.href = reviewsData.writeUrl; write.hidden = false; }
  const credit = document.getElementById('reviewsCredit');
  if (credit) credit.hidden = !reviewsData.branding;
}

async function loadReviews() {
  try {
    const res = await fetch('https://api.featurable.com/v2/widgets/' + encodeURIComponent(REVIEWS.featurableWidgetId));
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const w = data && data.widget;
    if (!data.success || !w || w.isExampleReviews) throw new Error('No reviews');

    const nameMode = (w.config && w.config.name_display) || 'firstAndLastInitials';
    const reviews = (w.reviews || [])
      .map(r => {
        const text = (r.text || '').trim();
        const original = (r.originalText || '').trim();
        return {
          rating: Math.round((r.rating && r.rating.value) || 0),
          original: original || text,
          // Google's English translation, only when the review was written in another language
          translated: original && original !== text && r.languageCode === 'en' ? text : '',
          author: formatReviewerName(r.author && r.author.name, nameMode),
          date: r.publishedAt ? new Date(r.publishedAt) : null
        };
      })
      .filter(r => r.rating >= REVIEWS.minRating && r.original)
      .sort((a, b) => (b.date || 0) - (a.date || 0))
      .slice(0, REVIEWS.maxReviews);

    const summary = w.gbpLocationSummary || {};
    reviewsData = {
      rating: summary.rating,
      count: summary.reviewsCount,
      writeUrl: summary.writeAReviewUri || '',
      branding: w.showBranding !== false,
      reviews
    };
    renderReviews();
  } catch (err) {
    if (window.console) console.warn('Reviews could not be loaded:', err);
  }
}

if (reviewsEnabled) {
  document.getElementById('reviewsLink').href = REVIEWS.googleMapsUrl;
  if ('IntersectionObserver' in window) {
    const reviewsObs = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { reviewsObs.disconnect(); loadReviews(); }
    }, { rootMargin: '600px 0px' });
    reviewsObs.observe(reviewsSection);
  } else {
    loadReviews();
  }
}
