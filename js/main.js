/* A.STREP Studio — script condiviso da tutte le pagine.
   Le pagine sono file veri (index.html, servizi.html, prezzi.html, faq.html,
   privacy.html, cookie.html): niente routing a hash, i link del menu sono
   link normali. Ogni blocco qui sotto è protetto: se un elemento non esiste
   in questa pagina, il blocco viene semplicemente saltato. */
(function () {
  if ('scrollRestoration' in window.history) { window.history.scrollRestoration = 'manual'; }

  /* Banner cookie: compare una sola volta, alla prima visita.
     La scelta "Ho capito" viene salvata in localStorage e in un cookie
     tecnico (12 mesi, stesso sito), così il banner non ricompare a ogni
     pagina né a ogni visita. "Preferenze cookie" nel footer lo riapre. */
  var cookieBanner = document.getElementById('cookieBanner');
  var CONSENT_KEY = 'astrep-cookie-consent';
  var CONSENT_COOKIE = 'astrep_cookie_consent';
  function hasConsent() {
    try {
      if (window.localStorage && window.localStorage.getItem(CONSENT_KEY) === '1') return true;
    } catch (e) {}
    return (new RegExp('(?:^|;\\s*)' + CONSENT_COOKIE + '=1(?:;|$)')).test(document.cookie || '');
  }
  function saveConsent() {
    try {
      if (window.localStorage) window.localStorage.setItem(CONSENT_KEY, '1');
    } catch (e) {}
    try {
      var cookie = CONSENT_COOKIE + '=1; max-age=31536000; path=/; SameSite=Lax';
      if (window.location.protocol === 'https:') cookie += '; Secure';
      document.cookie = cookie;
    } catch (e) {}
  }
  function showCookies() { if (cookieBanner) cookieBanner.classList.add('show'); }
  function hideCookies() { if (cookieBanner) cookieBanner.classList.remove('show'); }
  if (cookieBanner) {
    if (!hasConsent()) window.setTimeout(showCookies, 600);
    var okBtn = document.getElementById('cookieOkBtn');
    if (okBtn) okBtn.addEventListener('click', function () { saveConsent(); hideCookies(); });
    var detailsBtn = document.getElementById('cookieDetailsBtn');
    if (detailsBtn) detailsBtn.addEventListener('click', hideCookies);
    var bannerLink = document.getElementById('cookieBannerLink');
    if (bannerLink) bannerLink.addEventListener('click', hideCookies);
  }
  var prefsBtn = document.getElementById('cookiePrefsBtn');
  if (prefsBtn) prefsBtn.addEventListener('click', showCookies);

  /* Menu a tendina */
  var menuBtn = document.getElementById('menuBtn');
  var navLinks = document.getElementById('navLinks');
  if (menuBtn && navLinks) {
    function closeMenu() {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Apri il menu');
    }
    menuBtn.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    });
    navLinks.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== navLinks && t.tagName !== 'A') t = t.parentNode;
      if (t && t.tagName === 'A') closeMenu();
    });
  }

  /* Filtri progetti (solo in home) */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#projectGrid .project'));
  if (chips.length && cards.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');
        var f = chip.getAttribute('data-filter');
        cards.forEach(function (card) {
          var cats = (card.getAttribute('data-cats') || '').split(' ');
          card.hidden = !(f === 'all' || cats.indexOf(f) !== -1);
        });
      });
    });
  }

  /* Configuratore preventivo (solo in prezzi.html) */
  var typeOpts = Array.prototype.slice.call(document.querySelectorAll('#typeOpts .opt'));
  var extraOpts = Array.prototype.slice.call(document.querySelectorAll('#extraOpts .opt'));
  var estimateEl = document.getElementById('estimateRange');
  var summaryEl = document.getElementById('summaryText');
  var feedbackEl = document.getElementById('copyFeedback');
  var mailBtn = document.getElementById('mailBtn');
  if (typeOpts.length && estimateEl && summaryEl) {
    function fmt(n) { return '€' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
    function currentType() {
      for (var i = 0; i < typeOpts.length; i++) {
        if (typeOpts[i].getAttribute('aria-pressed') === 'true') return typeOpts[i];
      }
      return typeOpts[0];
    }
    function selectedExtras() {
      return extraOpts.filter(function (o) { return o.getAttribute('aria-pressed') === 'true'; });
    }
    function update() {
      var t = currentType();
      var total = parseInt(t.getAttribute('data-price'), 10);
      var extras = selectedExtras();
      extras.forEach(function (o) { total += parseInt(o.getAttribute('data-price'), 10); });
      var high = Math.round(total * 1.2 / 10) * 10;
      estimateEl.textContent = fmt(total) + ' – ' + fmt(high);
      var lines = ['Richiesta preventivo — A.STREP Studio', 'Tipo di sito: ' + t.getAttribute('data-type') + ' (base ' + fmt(parseInt(t.getAttribute('data-price'), 10)) + ')'];
      if (extras.length) {
        lines.push('Funzioni extra: ' + extras.map(function (o) { return o.getAttribute('data-extra'); }).join(', '));
      } else {
        lines.push('Funzioni extra: nessuna');
      }
      lines.push('Stima indicativa: ' + fmt(total) + ' – ' + fmt(high));
      summaryEl.textContent = lines.join('\n');
      if (mailBtn) {
        mailBtn.setAttribute('href', 'mailto:andrei.strepciuc88@hotmail.com?subject=' + encodeURIComponent('Richiesta preventivo — A.STREP Studio') + '&body=' + encodeURIComponent(summaryEl.textContent));
      }
      if (feedbackEl) feedbackEl.textContent = '';
    }
    typeOpts.forEach(function (opt) {
      opt.addEventListener('click', function () {
        typeOpts.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        opt.setAttribute('aria-pressed', 'true');
        update();
      });
    });
    extraOpts.forEach(function (opt) {
      opt.addEventListener('click', function () {
        opt.setAttribute('aria-pressed', opt.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        update();
      });
    });
    document.querySelectorAll('[data-plan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var plan = btn.getAttribute('data-plan');
        typeOpts.forEach(function (o) {
          o.setAttribute('aria-pressed', o.getAttribute('data-type') === plan ? 'true' : 'false');
        });
        update();
      });
    });
    update();

    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = summaryEl.textContent;
        function done() { if (feedbackEl) feedbackEl.textContent = 'Riepilogo copiato — incollalo nel messaggio quando mi contatti.'; }
        function fallback() {
          var ta = document.createElement('textarea');
          ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); }
          catch (e) { if (feedbackEl) feedbackEl.textContent = 'Copia non riuscita: seleziona il testo del riepilogo e copialo a mano.'; }
          document.body.removeChild(ta);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(); });
        } else { fallback(); }
      });
    }
  }

  /* Email: il tocco apre il mailto in una nuova finestra; se l'app email
     non si apre, dopo ~1,2 secondi compare il pannello con Gmail/Outlook. */
  var mailSheet = document.getElementById('mailSheet');
  var mailSheetGmail = document.getElementById('mailSheetGmail');
  var mailSheetOutlook = document.getElementById('mailSheetOutlook');
  var mailSheetClose = document.getElementById('mailSheetClose');
  if (mailSheetClose) mailSheetClose.addEventListener('click', function () { mailSheet.classList.remove('show'); });
  function parseMailto(href) {
    var rest = href.replace(/^mailto:/i, '');
    var q = rest.indexOf('?');
    var to = q === -1 ? rest : rest.slice(0, q);
    var params = {};
    if (q !== -1) {
      rest.slice(q + 1).split('&').forEach(function (pair) {
        var eq = pair.indexOf('=');
        if (eq === -1) return;
        var k = pair.slice(0, eq).toLowerCase();
        var v = pair.slice(eq + 1);
        try { v = decodeURIComponent(v); } catch (err) {}
        params[k] = v;
      });
    }
    try { to = decodeURIComponent(to); } catch (err) {}
    return { to: to, subject: params.subject || '', body: params.body || '' };
  }
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var url = link.getAttribute('href');
      var m = parseMailto(url);
      if (mailSheetGmail) {
        mailSheetGmail.setAttribute('href', 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(m.to) + (m.subject ? '&su=' + encodeURIComponent(m.subject) : '') + (m.body ? '&body=' + encodeURIComponent(m.body) : ''));
      }
      if (mailSheetOutlook) {
        mailSheetOutlook.setAttribute('href', 'https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(m.to) + (m.subject ? '&subject=' + encodeURIComponent(m.subject) : '') + (m.body ? '&body=' + encodeURIComponent(m.body) : ''));
      }
      var opened = null;
      try { opened = window.open(url, '_blank'); } catch (err) {}
      if (!opened) {
        try {
          var tmp = document.createElement('a');
          tmp.href = url; tmp.target = '_blank'; tmp.rel = 'noopener';
          document.body.appendChild(tmp); tmp.click(); document.body.removeChild(tmp);
        } catch (err) {}
      }
      var cancelled = false;
      function cancel() { cancelled = true; }
      window.addEventListener('blur', cancel, { once: true });
      document.addEventListener('visibilitychange', function vis() {
        if (document.hidden) { cancelled = true; document.removeEventListener('visibilitychange', vis); }
      });
      window.setTimeout(function () {
        if (!cancelled && !document.hidden && mailSheet) mailSheet.classList.add('show');
      }, 1200);
    });
  });
  if (mailSheetGmail) mailSheetGmail.addEventListener('click', function () { mailSheet.classList.remove('show'); });
  if (mailSheetOutlook) mailSheetOutlook.addEventListener('click', function () { mailSheet.classList.remove('show'); });
})();
