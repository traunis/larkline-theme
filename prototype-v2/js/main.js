/* Larkline prototype v2: small helpers only. No site data is typed in this file: it reads it from the page.
   1. Mobile menu   1b. Header turns small and light on scroll   1c. Section jumps (CSS)   2. Gentle reveal on scroll   3. Calm empty box for photos that fail   3b. Back to top
   1e. Closing blocks: the honey line draws when the block comes into view.
   4. Valuation form (Sell page): four answers, the person who will call appears with the neighborhood, then a thank-you by name.
   5. Properties archive: filter the list by neighborhood and status.   6. Neighborhood switch on the neighborhood page.
   The form sends nothing in this prototype. */
document.documentElement.classList.add('js');

/* 1. Mobile menu */
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (!toggle || !nav) return;
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1150) setOpen(false); });
})();

/* 1b. Header: dark at the top of the page; light once you scroll. It has the same height and the same place in both states,
   so only the colors change and nothing jumps. It never hides. It turns small after 100 px and full again only under 60 px,
   so it does not flicker when you stop near the change. Scrolling up does not change it until you reach the top. */
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var SMALL_AFTER = 100, FULL_UNDER = 60;
  var compact = false, ticking = false;
  function update() {
    var y = window.scrollY;
    var next = compact ? y >= FULL_UNDER : y > SMALL_AFTER;
    if (next !== compact) { compact = next; header.classList.toggle('is-compact', compact); }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();   /* a page opened in the middle (for example index.html#team) starts with the small header */
})();

/* 1d. The coffee effect ("steam"): the letters waft and drift like steam over a hot cup, then slowly calm down and freeze (about 2.4 seconds, once).
   An SVG turbulence filter does the waving (it is in the page). Only the opening sentence steams: used once, the effect stays special.
   Each target can have its own start (data-delay, in milliseconds). Visitors who prefer reduced motion see the text clear at once. The effect always ends with no filter. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function steam(els, ids, start) {
    function show() { els.forEach(function (el) { el.style.opacity = 1; el.style.filter = 'none'; el.style.transform = 'none'; }); }
    var turb = document.getElementById(ids + '-turbulence'), map = document.getElementById(ids + '-map');
    if (reduce || !turb || !map || !window.requestAnimationFrame) { show(); return; }
    var DUR = 2400, t0 = null;
    function frame(now) {
      try {
        if (t0 === null) t0 = now;
        var t = now - t0 - start, calmest = 0;
        els.forEach(function (el) {
          var d = parseFloat(el.getAttribute('data-delay')) || 0;
          var k = Math.max(0, Math.min(1, (t - d) / DUR)), calm = 1 - ease(k);
          if (calm > calmest) calmest = calm;
          el.style.opacity = (k === 0 ? 0 : 0.3 + 0.7 * ease(Math.min(1, k * 1.2))).toFixed(3);
          el.style.filter = 'url(#' + ids + '-filter) blur(' + (2.5 * calm).toFixed(2) + 'px)';
          el.style.transform = 'translateY(' + (26 * calm * calm).toFixed(2) + 'px)';
        });
        map.setAttribute('scale', (70 * Math.pow(calmest, 1.5)).toFixed(2));
        turb.setAttribute('baseFrequency', (0.010 + 0.004 * Math.sin(t / 380)).toFixed(4) + ' ' + (0.028 + 0.014 * Math.cos(t / 300)).toFixed(4));
        var longest = 0; els.forEach(function (el) { longest = Math.max(longest, parseFloat(el.getAttribute('data-delay')) || 0); });
        if (t < longest + DUR) window.requestAnimationFrame(frame); else show();
      } catch (e) { show(); }
    }
    window.requestAnimationFrame(frame);
  }
  var opening = document.querySelector('.steam-in');
  if (opening) { opening.setAttribute('data-delay', '0'); steam([opening], 'steam', 250); }
})();

/* 1e. Closing blocks (selling, visit, buyer): the hand-drawn honey line under one word draws once, when the block is half in view.
   Reduced motion or no observer: the CSS shows the line at once. */
(function () {
  var blocks = document.querySelectorAll('.ask');
  if (!blocks.length) return;
  if (!('IntersectionObserver' in window)) { blocks.forEach(function (b) { b.classList.add('is-drawn'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('is-drawn'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.5 });
  blocks.forEach(function (b) { io.observe(b); });
})();

/* 1c. Jumps to a section (menu, buttons): the browser does it. The CSS keeps room for the small header
   (scroll-padding-top) and scrolls smoothly unless the visitor prefers reduced motion. */

/* 2. Reveal on scroll (skipped when the visitor prefers reduced motion) */
(function () {
  var items = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();

/* 3. A photo that does not load becomes a calm empty box, never a broken image */
(function () {
  function mark(img) { img.classList.add('img-missing'); }
  document.querySelectorAll('img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) mark(img);
    img.addEventListener('error', function () { mark(img); });
  });
})();

/* 3b. Back to top: shows after the first screen. Sits above the Call / WhatsApp bar when there is one. */
(function () {
  var button = document.querySelector('.to-top');
  var header = document.querySelector('.site-header');
  if (!button || !header) return;
  if (document.getElementById('contact-bar')) button.classList.add('above-bar');
  function update() { button.classList.toggle('is-shown', window.scrollY > window.innerHeight * 0.9); }
  /* While the visitor types in a form field, the arrow steps aside so it never covers the field */
  function typing(e) { return e.target.matches && e.target.matches('input:not([type="radio"]):not([type="checkbox"]), select, textarea'); }
  document.addEventListener('focusin', function (e) { if (typing(e)) button.classList.add('is-typing'); });
  document.addEventListener('focusout', function (e) { if (typing(e)) button.classList.remove('is-typing'); });
  window.addEventListener('scroll', update, { passive: true });
  update();
  /* Every "Back to top" link goes all the way up to the header (scroll position 0) */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('a[href="#top"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      link.blur();   /* the header turns full and dark again near the top */
    });
  });
})();

/* 4. Valuation form (Sell page). Only four answers are required: street, neighborhood, name and phone. The rest is one tap and optional.
   - The selling block on other pages sends the street (and the neighborhood when it knows it) in the address: the form fills them in
     and puts the cursor on the next empty question.
   - Choosing a neighborhood shows who will call (each option carries the name and photo, from the site data).
     "My area is not on the list" shows the office instead, so nobody is stuck.
   - Sending checks only the four answers, says what is missing next to each one and moves to the first.
   The form sends nothing in this prototype. */
(function () {
  var form = document.getElementById('valuation-form');
  if (!form) return;
  var messages = {
    street: 'Please write the street and the nearest cross street.',
    area: 'Please choose your neighborhood, or “My area is not on the list”.',
    name: 'Please write your name.',
    phone: 'Please write a phone number we can call.'
  };
  var required = [].slice.call(form.querySelectorAll('[required]'));
  var select = form.querySelector('[name="area"]');
  var match = document.getElementById('agent-match');
  var send = form.querySelector('[data-send]');
  var prepare = form.querySelector('[data-prepare]');
  var sendText = send.textContent, prepareText = prepare.textContent;

  function showError(field, text) {
    var error = document.getElementById(field.id + '-error');
    field.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (error) error.textContent = text || '';
  }
  function check(field) {
    var value = field.value.trim(), text = '';
    if (!value) text = messages[field.name];
    else if (field.name === 'phone' && value.replace(/[^0-9]/g, '').length < 10) text = 'Please check the number: it needs at least 10 digits.';
    showError(field, text);
    return !text;
  }
  required.forEach(function (field) {
    field.addEventListener('blur', function () { if (field.value) check(field); });
    field.addEventListener('change', function () { if (field.getAttribute('aria-invalid') === 'true') check(field); });
  });

  /* Who will call */
  function caller() {
    var option = select.selectedOptions[0];
    if (!option || !option.value) return null;
    if (option.dataset.office) return { first: '', title: 'The office will call you.', photo: match.querySelector('img').dataset.officePhoto };
    return { first: option.dataset.agent, title: option.dataset.agentName + ' will call you.', photo: option.dataset.agentPhoto };
  }
  function showCaller() {
    var c = caller();
    if (!c) { match.hidden = true; send.textContent = sendText; prepare.textContent = prepareText; return; }
    var wasHidden = match.hidden;
    var pic = match.querySelector('img');
    pic.classList.remove('img-missing');   /* a photo that failed before must be tried again */
    pic.onerror = function () { pic.onerror = null; pic.src = pic.dataset.officePhoto; };   /* an agent photo that does not load shows the office instead */
    pic.src = c.photo;
    match.querySelector('[data-match-title]').textContent = c.title;
    match.hidden = false;
    if (wasHidden) { match.classList.remove('is-new'); void match.offsetWidth; match.classList.add('is-new'); }
    send.textContent = c.first ? 'Send to ' + c.first : sendText;
    prepare.textContent = c.first ? 'Helps ' + c.first + ' prepare' : prepareText;
  }
  select.addEventListener('change', showCaller);

  /* Started in the selling block: fill in what we already know, then go to the next empty question */
  var params = new URLSearchParams(window.location.search);
  var street = params.get('street'), area = params.get('area');
  var streetField = form.querySelector('[name="street"]'), nameField = form.querySelector('[name="name"]');   /* never form.name: that is the form's own name */
  if (street) streetField.value = street;
  if (area && select.querySelector('option[value="' + area + '"]')) select.value = area;
  showCaller();
  if (street || area) {
    var next = required.filter(function (f) { return !f.value.trim(); })[0];
    /* after the browser has jumped to #valuation: bring the next question to the middle of the screen (on a phone the form sits below the intro) */
    if (next) window.addEventListener('load', function () { next.scrollIntoView({ block: 'center' }); next.focus({ preventScroll: true }); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (send.disabled) return;   /* no double submits */
    var firstBad = null;
    required.forEach(function (field) { if (!check(field) && !firstBad) firstBad = field; });
    if (firstBad) { firstBad.focus(); return; }
    send.disabled = true;
    send.textContent = 'Sending...';
    var c = caller();
    var when = (form.querySelector('[name="call_time"]:checked') || {}).value;
    var at = { Morning: ', in the morning', Afternoon: ', in the afternoon', Evening: ', in the evening' }[when] || '';
    var name = nameField.value.trim().split(' ')[0];
    window.setTimeout(function () {
      var success = document.getElementById('valuation-success');
      success.querySelector('[data-success-title]').textContent = 'Thank you, ' + name + '.';
      success.querySelector('[data-success-text]').textContent =
        (c.first ? c.first + ' will call you' : 'The office will call you') + ' within one working day' + at + '.';
      form.hidden = true;
      success.hidden = false;
      success.focus();
    }, 500);
  });
})();

/* 5. Homes archive: one list, narrowed by neighborhood and status.
   The choices come from the page (the select options), the properties from the cards' data-area and data-status.
   The filter is kept in the address (?area=...&status=...), so a filtered list can be shared;
   in WordPress the same address runs the query on the server. */
(function () {
  var form = document.querySelector('.filter-bar');
  var list = document.getElementById('properties-list');
  if (!form || !list) return;
  var area = form.querySelector('[name="area"]');
  var status = form.querySelector('[name="status"]');
  var count = document.getElementById('filter-count');
  var empty = document.querySelector('.filter-empty');
  var resets = document.querySelectorAll('.filter-reset');
  var cards = list.querySelectorAll('.property-card');
  form.querySelector('.filter-submit').hidden = true;   /* with JavaScript the list updates at once */

  var params = new URLSearchParams(window.location.search);
  function setFrom(select, value) {
    if (value && select.querySelector('option[value="' + value + '"]')) select.value = value;
  }
  setFrom(area, params.get('area'));
  setFrom(status, params.get('status'));   /* no status in the address: the list opens on its default ("For sale") */
  var DEFAULT = status.dataset.default || '';
  function statusMatch(value) { return status.value === 'all' || !status.value || status.value.split(',').indexOf(value) !== -1; }

  function label(select) { return select.value ? select.selectedOptions[0].textContent : ''; }
  function apply() {
    var shown = 0;
    cards.forEach(function (card) {
      var match = (!area.value || card.dataset.area === area.value) && statusMatch(card.dataset.status);
      card.classList.toggle('is-filtered-out', !match);
      if (match) shown++;
    });
    var text = 'Showing ' + shown + (shown === 1 ? ' property' : ' properties');
    if (status.value && status.value !== 'all') text += ' · ' + label(status);
    if (area.value) text += ' · ' + label(area);
    count.textContent = text;
    list.hidden = shown === 0;
    empty.hidden = shown !== 0;
    var filtered = !!(area.value || status.value !== DEFAULT);
    resets[0].hidden = !filtered;
    var q = new URLSearchParams();
    if (area.value) q.set('area', area.value);
    if (status.value !== DEFAULT) q.set('status', status.value);
    var url = window.location.pathname + (q.toString() ? '?' + q.toString() : '');
    window.history.replaceState(null, '', url);
  }
  area.addEventListener('change', apply);
  status.addEventListener('change', apply);
  form.addEventListener('submit', function (e) { e.preventDefault(); apply(); });
  /* "Clear filters" goes back to how the list opens; "Show every property" (when nothing matches) shows every status */
  resets.forEach(function (b) { b.addEventListener('click', function () { area.value = ''; status.value = b.hasAttribute('data-all') ? 'all' : DEFAULT; apply(); area.focus(); }); });
  apply();
})();

/* 6. Neighborhood switch: choosing a neighborhood opens its page (each option carries its page address, data-url).
   Without JavaScript the small form opens the properties archive for that neighborhood instead. */
(function () {
  var form = document.querySelector('.area-switch');
  if (!form) return;
  var select = form.querySelector('select');
  form.querySelector('.area-switch-go').hidden = true;
  select.addEventListener('change', function () {
    var url = select.selectedOptions[0].dataset.url;
    if (url) window.location.href = url;
  });
})();
