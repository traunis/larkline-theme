/* Larkline prototype v2: small helpers only. No site data is typed in this file: it reads it from the page.
   1. Mobile menu   1b. Header turns small and light on scroll   1c. Section jumps (CSS)   2. Gentle reveal on scroll   3. Calm empty box for photos that fail   3b. Back to top
   1e. Closing blocks: the honey line draws when the block comes into view.
   4. Valuation form (Sell page): the person in charge appears with the neighborhood, then a thank-you with their photo.
      4b. More details   4c. The form unfolds and arrives   4d. The arrow steps aside   4e. "Call the office" shows the number.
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

/* 4. Valuation form (Sell page). Required: street, neighborhood, name and phone. The time to call starts on "Any time"; the details are optional.
   - The selling block on other pages sends the street (and the neighborhood when it knows it) in the address: the form fills them in
     and puts the cursor on the next empty question.
   - Choosing a neighborhood shows who is in charge of it (each option carries the name and photo, from the site data).
     "My area is not on the list" shows the office instead, so nobody is stuck.
   - Sending checks only the required answers, says what is missing next to each one and moves to the first.
   The form sends nothing in this prototype. */
(function () {
  var form = document.getElementById('valuation-form');
  if (!form) return;
  var messages = {
    street: 'Please write the street and number.',
    area: 'Please choose your neighborhood,| or “My area is not on the list”.',
    name: 'Please write your name.',
    phone: 'Please write a phone number we can call.'
  };
  var required = [].slice.call(form.querySelectorAll('[required]'));
  var select = form.querySelector('[name="area"]');
  var match = document.getElementById('agent-match');
  var send = form.querySelector('[data-send]');
  var sendText = send.textContent;

  /* a sentence in phrases, "one part| the other": each part stays whole when the line is too narrow */
  function phrases(el, text) {
    el.textContent = '';
    text.split('|').forEach(function (t, i) {
      if (!t.trim()) return;
      if (i) el.appendChild(document.createTextNode(' '));
      var s = document.createElement('span'); s.className = 'phrase'; s.textContent = t.trim(); el.appendChild(s);
    });
  }
  function showError(field, text) {
    var error = document.getElementById(field.id + '-error');
    field.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (error) phrases(error, text || '');
  }
  function check(field) {
    var value = field.value.trim(), text = '';
    if (!value) text = messages[field.name];
    else if (field.name === 'phone' && value.replace(/[^0-9]/g, '').length < 10) text = 'Please check the number:| it needs at least 10 digits.';
    showError(field, text);
    return !text;
  }
  /* A message that comes or goes moves the form a little. While a button is being pressed, wait until the press is over,
     otherwise the button slides away from under the finger and the press is lost. */
  var pressing = false, later = [];
  function calm(task) { if (pressing) later.push(task); else task(); }
  document.addEventListener('pointerdown', function () { pressing = true; }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) {
    document.addEventListener(n, function () { window.setTimeout(function () { pressing = false; later.splice(0).forEach(function (t) { t(); }); }, 30); }, true);
  });
  required.forEach(function (field) {
    field.addEventListener('blur', function () { calm(function () { if (field.value) check(field); }); });
    field.addEventListener('change', function () { calm(function () { if (field.getAttribute('aria-invalid') === 'true') check(field); }); });
  });

  /* Who is in charge. The photo is fetched as soon as the neighborhood is chosen, so it is there after sending. */
  var face = document.querySelector('.thanks-photo img');
  function caller() {
    var option = select.selectedOptions[0];
    if (!option || !option.value) return null;
    if (option.dataset.office) return { first: '', name: 'The Larkline office', role: '', card: 'Our office| will contact you.', photo: face.dataset.officePhoto };
    var name = option.dataset.agentName, area = option.textContent.trim();
    return { first: option.dataset.agent, name: name, role: 'In charge of ' + area, card: name + '| is in charge of ' + area + '| and will contact you.',
      photo: option.dataset.agentPhoto };
  }
  function showFace(c) {
    face.hidden = true;
    face.onload = function () { face.classList.remove('img-missing'); face.hidden = false; };
    face.onerror = function () { face.hidden = true; };   /* the initials stay */
    face.alt = c.name;
    face.src = c.photo;
    document.querySelector('[data-success-initials]').textContent = c.first ? c.name.split(' ').map(function (w) { return w.charAt(0); }).join('') : '';
  }
  /* The number in easy groups, from the digits only, so that a wrong one is seen: +30 691 000 0000 */
  function readable(value) {
    var digits = value.replace(/[^0-9]/g, ''), plus = /^\s*\+/.test(value) || /^00/.test(digits);
    if (/^00/.test(digits)) digits = digits.slice(2);
    var greek = digits.match(plus ? /^(30)(\d{3})(\d{3})(\d{4})$/ : /^()(\d{3})(\d{3})(\d{4})$/);
    if (greek) return (greek[1] ? '+30 ' : '') + greek.slice(2).join(' ');
    if (/ /.test(value.trim()) && !/[^0-9+() .-]/.test(value)) return value.trim().replace(/\s+/g, ' ');   /* already grouped by the visitor */
    var code = plus ? digits.match(/^(1|7|2[07]|3[0-469]|4[013-9]|5[1-8]|6[0-6]|8[1246]|9[0-58]|\d{3})/)[0] : '';
    return (code ? '+' + code + ' ' : '') + digits.slice(code.length).replace(/(\d{3})(?=\d{2,})/g, '$1 ');
  }
  function showCaller() {
    var c = caller();
    if (!c) { match.hidden = true; send.textContent = sendText; return; }
    var wasHidden = match.hidden;
    phrases(match.querySelector('[data-match-title]'), c.card);
    match.hidden = false;
    if (wasHidden) { match.classList.remove('is-new'); void match.offsetWidth; match.classList.add('is-new'); }
    send.textContent = c.first ? 'Send it to ' + c.first + ' now' : sendText;
    showFace(c);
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
      phrases(success.querySelector('[data-success-text]'),
        (c.first ? 'I will call you at' : 'We will call you at') + '|' + readable(form.querySelector('[name="phone"]').value) + '| within one working day' + at.replace(', ', ',| ') + '.');
      success.querySelector('[data-success-text]').children[1].classList.add('thanks-number');
      success.querySelector('[data-success-name]').textContent = c.name;
      success.querySelector('[data-success-role]').textContent = c.role;
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      success.scrollIntoView({ block: 'start', behavior: 'instant' });
    }, 500);
  });

  /* After sending, "What is my home worth?" brings back an empty form: anybody can send as many requests as they want */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href="#valuation"]'), success = document.getElementById('valuation-success');
    if (!link || success.hidden) return;
    var more = form.querySelector('[data-more-open][aria-expanded="true"]');
    if (more) more.click();
    form.reset();
    [].forEach.call(form.querySelectorAll('[data-on]'), function (r) { r.dataset.on = ''; });
    required.forEach(function (f) { showError(f, ''); f.removeAttribute('aria-invalid'); });
    success.hidden = true;
    form.hidden = false;
    send.disabled = false;
    select.dispatchEvent(new Event('change'));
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
    /* what is chosen first, then the quantity (row 13): "For sale · Kolonaki · 1 property", "For sale · Plaka · No properties", "All properties · 12" */
    var all = !status.value || status.value === 'all';
    var parts = [label(status) || 'All properties'];   /* the line repeats the Status choice as written in the box */
    if (area.value) parts.push(label(area));
    parts.push(all ? String(shown) : (shown === 0 ? 'No properties' : shown + (shown === 1 ? ' property' : ' properties')));
    var text = parts.join(' · ');
    count.textContent = text;
    list.hidden = shown === 0;
    empty.hidden = shown !== 0;
    var filtered = !!(area.value || (status.value && status.value !== 'all'));   /* "For sale" is a filter too, so "Clear filters" shows on the opening screen (row 11) */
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
  resets.forEach(function (b) { b.addEventListener('click', function () { area.value = ''; status.value = 'all'; apply(); area.focus(); }); });   /* clearing removes every filter: every status, every neighborhood (row 11) */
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

/* a draw-line marked on-view draws when it is fully on screen (the line under the selling block; log row 6, cascaded 25 Dec 2026) */
document.addEventListener('DOMContentLoaded', function () {
  var lines = document.querySelectorAll('.draw-line.on-view');
  if (!lines.length || !('IntersectionObserver' in window)) { lines.forEach(function (l) { l.classList.add('is-drawn'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); } });
  }, { threshold: 1 });
  lines.forEach(function (l) { io.observe(l); });
});

/* Header button (log row 7): btn-honey on the dark header, btn-solid on the light header (two framework components, no colour overrides),
   and it fades only while a selling block passes behind it; it comes back once the block has passed. */
(function () {
  var header = document.querySelector('.site-header');
  var wrap = header && header.querySelector('.header-cta');
  var button = wrap && wrap.querySelector('a');
  var blocks = document.querySelectorAll('.ask-sell');
  if (!button) return;
  function colors() {
    var light = header.classList.contains('is-compact');
    button.classList.toggle('btn-solid', light);
    button.classList.toggle('btn-honey', !light);
  }
  new MutationObserver(colors).observe(header, { attributes: true, attributeFilter: ['class'] });
  colors();
  var ticking = false;
  function update() {
    ticking = false;
    var r = button.getBoundingClientRect();
    /* away only while a selling block is behind the button: its top has reached the button and its bottom has not yet passed it (fixed after the inspector, 25 Dec 2026) */
    wrap.classList.toggle('is-away', Array.prototype.some.call(blocks, function (b) { var k = b.getBoundingClientRect(); return k.top <= r.bottom && k.bottom >= r.top; }));
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* 4b. Sell page: "Add some details (optional)" unfolds three more questions under the last line, with a second Send at the end.
   Nothing above moves. The same button folds them again: the answers are remembered,
   but folded answers are not sent, so nothing goes out that the visitor cannot see. */
(function () {
  var form = document.getElementById('valuation-form'), part = document.getElementById('more-part');
  if (!form || !part) return;
  var section = document.getElementById('valuation');
  var toggle = form.querySelector('[data-more-open]'), select = form.querySelector('[name="area"]');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  function put(name, text) { [].forEach.call(section.querySelectorAll('[' + name + ']'), function (el) { el.textContent = text; }); }

  /* the second Send names the agent of the chosen neighborhood */
  function words() {
    var o = select.selectedOptions[0], first = (o && o.dataset.agent) || '';
    put('data-send-label', first ? 'Send it to ' + first + ' now' : 'Send it now');
  }
  select.addEventListener('change', words);

  function set(open) {
    part.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    [].forEach.call(part.querySelectorAll('fieldset'), function (f) { f.disabled = !open; });
  }
  /* Only when the details open out of sight: a tiny scroll, just enough to show the titles of the questions.
     The two buttons always stay in view. If the titles already show, nothing moves. */
  function nudge() {
    var need = 0, head = document.querySelector('.site-header').offsetHeight;
    [].forEach.call(part.querySelectorAll('legend'), function (l) {
      var b = l.getBoundingClientRect();
      if (b.top < part.querySelector('legend').getBoundingClientRect().bottom) need = Math.max(need, b.bottom + 16 - window.innerHeight);
    });
    need = Math.min(need, toggle.getBoundingClientRect().top - head - 16);
    if (need > 0) window.scrollBy({ top: need, behavior: still.matches ? 'auto' : 'smooth' });
  }
  toggle.addEventListener('click', function () {
    var open = part.hidden;
    set(open);
    if (open && !still.matches && part.animate) {
      part.style.overflow = 'hidden';
      part.animate([{ height: '0px', opacity: 0 }, { height: part.offsetHeight + 'px', opacity: 1 }], { duration: 450, easing: 'ease-out' })
        .onfinish = function () { part.style.overflow = ''; };
    }
    if (open) nudge();
  });
  set(false);

  /* a second tap on a chosen answer takes it away again */
  var radios = [].slice.call(part.querySelectorAll('input'));
  radios.forEach(function (r) {
    r.addEventListener('click', function () {
      var again = r.dataset.on === '1';
      radios.forEach(function (o) { if (o.name === r.name) o.dataset.on = ''; });
      if (again) r.checked = false; else r.dataset.on = '1';
    });
  });

  words();
})();

/* 4c. Sell page: the form unfolds. Each part opens when it comes into view, a tenth of a second after the one before it:
   a slow scroll opens them one by one, a fast one in a quick row. What is open stays open.
   Going into a field opens everything up to it at once, so nobody waits to type. Motion off, or no script: the whole form is there. */
(function () {
  var card = document.querySelector('.unfold-card');
  if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var parts = [].slice.call(card.querySelectorAll('[data-fold]')), next = 0, timer = 0, GAP = 90, PEEK = 150;
  function frame() {
    if (next >= parts.length) {   /* all open: once the last part has settled, the frame simply follows the form again */
      card.style.setProperty('--shown', card.offsetHeight + 'px');
      window.setTimeout(function () { card.classList.remove('is-folding'); card.style.removeProperty('--shown'); }, 450);
      return;
    }
    var last = parts[next - 1], bottom = 0, el = last;
    while (el && el !== card) { bottom += el.offsetTop; el = el.offsetParent; }
    card.style.setProperty('--shown', bottom + last.offsetHeight + 24 + 'px');
  }
  function open(count) {
    if (count <= next) return;
    while (next < count) parts[next++].classList.add('is-open');
    frame();
  }
  function ready() {
    var room = window.innerHeight;
    if (card.getBoundingClientRect().top > room - PEEK) return false;   /* still on the message */
    return parts[next].parentElement.getBoundingClientRect().top < room && top(parts[next]) < room - 12;
  }
  function top(el) { var y = card.getBoundingClientRect().top; while (el && el !== card) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function step() {
    timer = 0;
    if (next >= parts.length || !ready()) return;
    open(next + 1);
    timer = window.setTimeout(step, GAP);
  }
  function wake() { if (!timer && next < parts.length) step(); }
  card.classList.add('is-folding');
  open(1);
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', function () { if (next < parts.length) { frame(); wake(); } });
  card.addEventListener('focusin', function (e) {
    var at = parts.length;
    parts.forEach(function (p, i) { if (p.contains(e.target)) at = i + 1; });
    open(at);
    wake();
  });
  wake();

  /* The arrival, once: the visitor scrolls normally over the message; a little after it, the page glides fast until the form
     stands under the header, and the parts open on the way. From then on everything is normal.
     It starts only from the visitor's own scrolling down, never under a finger that is still on the glass, and it stops
     at once with a touch, a key, a click or a scroll up. */
  var section = document.getElementById('valuation'), AFTER = 80, done = false, gliding = false, touching = false, moved = 0, before = window.scrollY;
  function head() { return document.querySelector('.site-header').offsetHeight; }
  function place(el) { return el.getBoundingClientRect().top + window.scrollY - head(); }
  function stop() { gliding = false; }
  function glide() {
    done = true; gliding = true;
    var from = window.scrollY, to = place(card) - 24, start = 0, DUR = 480;
    function frameOf(now) {
      if (!gliding) return;
      if (!start) start = now;
      var k = Math.min(1, (now - start) / DUR), y = from + (to - from) * (1 - Math.pow(1 - k, 3));
      if (y > window.scrollY) window.scrollTo({ top: y, behavior: 'instant' });   /* never pulls back someone who is already further down */
      if (k < 1) window.requestAnimationFrame(frameOf); else gliding = false;
    }
    window.requestAnimationFrame(frameOf);
  }
  function arrive() {
    var y = window.scrollY, down = y > before; before = y;
    if (done || touching || !down || Date.now() - moved > 900) return;
    if (y > place(card) - 60) { done = true; return; }   /* the form is already in place */
    if (y >= place(section) + AFTER) glide();
  }
  window.addEventListener('wheel', function (e) { if (e.deltaY < 0) stop(); else moved = Date.now(); }, { passive: true });
  window.addEventListener('touchstart', function () { touching = true; stop(); }, { passive: true });
  window.addEventListener('touchmove', function () { moved = Date.now(); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) {
    window.addEventListener(n, function () { touching = false; before = Math.min(before, window.scrollY - 1); arrive(); }, { passive: true });
  });
  window.addEventListener('keydown', function (e) {
    stop();
    if (/^(ArrowDown|PageDown| )$/.test(e.key)) moved = Date.now();
  });
  window.addEventListener('pointerdown', stop, { passive: true });
  card.addEventListener('focusin', function () { done = true; stop(); });   /* already in the form: nothing moves any more */
  window.addEventListener('scroll', arrive, { passive: true });
})();

/* 4d. Sell page: the arrow back to the top steps aside while it would cover the form (phones) */
(function () {
  var up = document.querySelector('.to-top'), card = document.querySelector('.unfold-card');
  if (!up || !card) return;
  function look() { var a = up.getBoundingClientRect(), b = card.getBoundingClientRect(); up.classList.toggle('is-over-form', a.left < b.right && a.top < b.bottom && a.bottom > b.top); }
  window.addEventListener('scroll', look, { passive: true }); window.addEventListener('resize', look);
  if (window.ResizeObserver) new ResizeObserver(look).observe(card);
  look();
})();

/* 4e. Call the office: pressing it starts the call and also shows the number in its place, for computers that cannot call */
document.addEventListener('click', function (e) {
  var link = e.target.closest('a[href^="tel:"]'), text = link && link.querySelector('[data-call-text]');
  if (text) text.textContent = text.dataset.callText + '+30 210 555 0100';
});
