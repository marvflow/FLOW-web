/* ============================================================
   FLOW JS v1.0 (refactor 2026-05-14)
   - Mobile nav toggle (burger + drawer)
   - Form handler (callback form → Apps Script)
   - Footer dynamic year
   - Smooth scroll pro anchor odkazy
   ============================================================ */

(function () {
  'use strict';

  // ───── Jazyk: detekce z <html lang="..."> (EN web pouziva stejny script)
  var IS_EN = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;

  // ───── Rezervace prohlidky = NASE rezervace School Tour (max 3 rodiny), ne Google (Marv 3. 11. 2026).
  // Odkaz otevre na strance Kontakt sekci .meet rovnou na karte School Tour (#school-tour).
  var BOOKING_URL = IS_EN ? '/en/kontakt#school-tour' : '/kontakt#school-tour';
  var ONLINE_URL  = 'https://calendar.app.google/UytpdiarvKwDieUe6';
  // Rezervacni okna. Vkladaji se primo do potvrzeni, protoze u techto dvou
  // typu zajemce jeste zapsany neni, musi si nejdriv zvolit slot.
  var BOOKING_EMBED = {
    'online': 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1KmkQl_AsS1m_MeKTfNXHyUoZuaHh52N1FkV7qpxW4nrAYW9OEwYCLmBJHR96Xi09Gqnzy-MNF?gv=true'
  };

  // ───── Footer dynamic year
  function setFooterYear() {
    var el = document.getElementById('footer-year');
    if (el) el.textContent = new Date().getFullYear();
  }

  // ───── Mobile nav toggle
  function initMobileNav() {
    var burger = document.querySelector('.burger');
    var drawer = document.querySelector('.mobile-drawer');
    if (!burger || !drawer) return;

    // Zavrene menu = mimo Tab i ctecku obrazovky (WCAG 4.1.2)
    drawer.inert = true;
    drawer.setAttribute('aria-hidden', 'true');

    function open() {
      drawer.classList.add('is-open');
      drawer.inert = false;
      drawer.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      drawer.classList.remove('is-open');
      drawer.inert = true;
      drawer.setAttribute('aria-hidden', 'true');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    burger.addEventListener('click', function () {
      if (drawer.classList.contains('is-open')) close();
      else open();
    });

    // Close on backdrop click
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) close();
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) close();
    });

    // Close when navigating
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', close);
    });
  }

  // ───── Callback form handler (Apps Script endpoint)
  // Stejny handler pro hlavni formular (#callback-form) i doplnkovy
  // "zavolejte mi" pod sekci Pojdme se poznat na homepage ([data-callback-form]).
  function initCallbackForm() {
    document.querySelectorAll('#callback-form, [data-callback-form]').forEach(setupCallbackForm);
  }

  function setupCallbackForm(form) {

    var SCRIPT_URL = form.dataset.endpoint;
    if (!SCRIPT_URL) {
      console.warn('Callback form: data-endpoint chybí');
      return;
    }

    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function showSuccess(name) {
      var firstName = (name || '').split(' ')[0].trim();

      // Vybral si konkretni termin? Pak mu rezervacni odkaz nenabizej —
      // termin uz ma a jen by ho to zmatlo.
      var sel = form.querySelector('[name="meeting"]');
      var picked = '';
      if (sel && sel.value && sel.value !== 'none' && sel.selectedIndex > 0) {
        picked = (sel.options[sel.selectedIndex].textContent || '').trim();
      }

      var icon = '<div class="form-success__icon" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M5 12.5l5 5L20 7"/>' +
        '</svg>' +
      '</div>';

      var bookType = sel && BOOKING_EMBED[sel.value] ? sel.value : '';

      var body;
      if (!form.hasAttribute('data-callback-form') && sel && sel.value === 'kafe') {
        // School Tour: termin si vybira v nasi rezervaci (Kontakt → karta School Tour)
        body = IS_EN
          ? '<h3>One last step, pick a time</h3>' +
            '<p>We run tours on Tuesdays and Thursdays, with at most 3 families per tour. Pick a day and time in our booking calendar.</p>' +
            '<p class="form-success__cta"><a class="btn btn-primary" href="' + BOOKING_URL + '">Pick a tour time →</a></p>'
          : '<h3>Ještě si vyberte čas</h3>' +
            '<p>Prohlídky vedeme v úterý a ve čtvrtek, na jednu prohlídku bereme nejvýš 3 rodiny. Den a čas si vyberete v našem kalendáři.</p>' +
            '<p class="form-success__cta"><a class="btn btn-primary" href="' + BOOKING_URL + '">Vybrat termín prohlídky →</a></p>';
      } else if (form.hasAttribute('data-callback-form')) {
        body = IS_EN
          ? '<h3>Thank you' + (firstName ? ', ' + firstName : '') + '!</h3>' +
            '<p>We\'ll give you a call soon.</p>'
          : '<h3>Děkujeme, máme to!</h3>' +
            '<p>Brzy vám zavoláme.</p>';
      } else if (bookType) {
        var isOnline = bookType === 'online';
        var embedTitle = IS_EN
          ? (isOnline ? 'Book an online meeting' : 'Book a school tour')
          : (isOnline ? 'Rezervace online schůzky' : 'Rezervace termínu prohlídky');
        var embed = '<div class="form-success__embed">' +
          '<iframe src="' + BOOKING_EMBED[bookType] + '" title="' + embedTitle +
          '" width="100%" height="600" frameborder="0" style="border:0"></iframe>' +
        '</div>';
        body = IS_EN
          ? '<h3>One last step, pick a time</h3>' +
            '<p>' + (isOnline
              ? 'We hold online meetings on Tuesdays and Thursdays. Choose a slot below and we\'ll email you the link.'
              : 'We run tours on Tuesdays and Thursdays. Choose a slot below and we\'ll email you a confirmation.') + '</p>' +
            embed
          : '<h3>Ještě si vyberte čas</h3>' +
            '<p>' + (isOnline
              ? 'Online schůzky vedeme v úterý a ve čtvrtek. Vyberte si níže termín, odkaz vám přijde e-mailem.'
              : 'Prohlídky vedeme v úterý a ve čtvrtek. Vyberte si níže termín, který vám sedne, potvrzení vám přijde e-mailem.') + '</p>' +
            embed;
        body += '<p class="form-success__cta">' +
          '<button type="button" class="btn btn-primary" data-booking-done>' +
          (IS_EN ? 'I\'ve booked my slot' : 'Mám rezervováno') +
          '</button></p>';
      } else if (picked) {
        // Cesky BEZ jmena. Pati pad se u libovolnych jmen (vcetne cizich)
        // spolehlive odvodit neda a "Dekujeme, Petr!" je proste spatne.
        body = IS_EN
          ? '<h3>You\'re on the list' + (firstName ? ', ' + firstName : '') + '!</h3>' +
            '<p class="form-success__event">' + esc(picked) + '</p>' +
            '<p>We\'re sending you a confirmation with the details by email.</p>' +
            '<p class="form-success__fallback">Want to talk before then? <a href="' + ONLINE_URL + '" target="_blank" rel="noopener">Book an online meeting</a>.</p>'
          : '<h3>Máme vás zapsané!</h3>' +
            '<p class="form-success__event">' + esc(picked) + '</p>' +
            '<p>Potvrzení s detaily vám posíláme e-mailem.</p>' +
            '<p class="form-success__fallback">Chcete si popovídat ještě předtím? <a href="' + ONLINE_URL + '" target="_blank" rel="noopener">Domluvte si online schůzku</a>.</p>';
      } else {
        body = IS_EN
          ? '<h3>Thanks' + (firstName ? ', ' + firstName : '') + '!</h3>' +
            '<p>Pick a time that suits you, an hour at our Balabenka campus. We\'ll walk you through the school and talk about what you\'re looking for.</p>' +
            '<p class="form-success__cta"><a class="btn btn-primary" href="' + BOOKING_URL + '">Book a campus visit</a></p>' +
            '<p class="form-success__fallback">Or <a href="' + ONLINE_URL + '" target="_blank" rel="noopener">book an online meeting</a> straight away. If none of the times work, write to <a href="mailto:info@skolaflow.cz">info@skolaflow.cz</a>.</p>'
          : '<h3>Děkujeme za zájem!</h3>' +
            '<p>Vyberte si termín, který vám sedne, hodina u nás na Balabence. Projdeme spolu školu a probereme, co pro dítě hledáte.</p>' +
            '<p class="form-success__cta"><a class="btn btn-primary" href="' + BOOKING_URL + '">Vybrat termín prohlídky</a></p>' +
            '<p class="form-success__fallback">Nebo si rovnou <a href="' + ONLINE_URL + '" target="_blank" rel="noopener">domluvte online schůzku</a>. Kdyby nesedl žádný termín, napište na <a href="mailto:info@skolaflow.cz">info@skolaflow.cz</a>.</p>';
      }

      var success = document.createElement('div');
      success.className = 'form-success';
      success.innerHTML = icon + body;
      form.parentNode.replaceChild(success, form);
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Po kliknuti sbalime rezervacni okno do klidneho potvrzeni.
      var doneBtn = success.querySelector('[data-booking-done]');
      if (doneBtn) {
        doneBtn.addEventListener('click', function () {
          success.innerHTML = icon + (IS_EN
            ? '<h3>All set!</h3>' +
              '<p>Your confirmation is on its way by email from our calendar. We look forward to meeting you.</p>' +
              '<p class="form-success__fallback">If anything changes, write to <a href="mailto:info@skolaflow.cz">info@skolaflow.cz</a>.</p>'
            : '<h3>Máme to!</h3>' +
              '<p>Potvrzení termínu vám přijde e-mailem z našeho kalendáře. Těšíme se na vás.</p>' +
              '<p class="form-success__fallback">Kdyby se něco změnilo, napište na <a href="mailto:info@skolaflow.cz">info@skolaflow.cz</a>.</p>');
          success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var name = form.name ? form.name.value.trim() : '';
      var btn = form.querySelector('button[type=submit]');
      var origLabel = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = IS_EN ? 'Submitting…' : 'Odesílám…'; }

      var data = new FormData(form);
      fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: data })
        .then(function () {
          // Source detection — page slug z URL (lepsi nez hardcoded 'homepage')
          var pagePath = window.location.pathname.replace(/^\/|\.html$|\/$/g, '') || 'index';

          // 1) GTM dataLayer event (vse co ma GA4 in GTM dostane tento event)
          if (window.dataLayer) {
            window.dataLayer.push({
              event: 'callback_form_submit',
              source: pagePath,
              form_id: form.id || 'callback-form'
            });
          }

          // 2) FB Pixel — consent-gated. Lead i CompleteRegistration naraz.
          //    CompleteRegistration visel do 9. 9. 2026 jen na /dekujeme-za-zajem,
          //    kam ale zadny formular neposila — kampane tedy optimalizovaly
          //    na event, ktery se nikdy nestal. Lead zustava kvuli publikum.
          if (window.fbq && window.__flowConsent && window.__flowConsent.marketing) {
            window.fbq('track', 'Lead', {
              content_name: pagePath,
              content_category: 'Callback form submit'
            });
            window.fbq('track', 'CompleteRegistration', {
              content_name: pagePath,
              content_category: 'Callback form submit',
              status: 'submitted'
            });
          }

          showSuccess(name);
        })
        .catch(function (err) {
          console.error('Form submit error:', err);
          if (btn) { btn.disabled = false; btn.innerHTML = origLabel; }
          alert(IS_EN
            ? 'Submission failed. Please try again or write directly to info@skolaflow.cz.'
            : 'Nepodařilo se odeslat. Zkuste prosím znovu nebo nám napište přímo na info@skolaflow.cz.');
        });
    });
  }

  // ───── Form Closer — CMS dropdown z Google Sheets CSV
  function initFormCloserDropdown() {
    var select = document.getElementById('form-closer-meeting');
    if (!select) return;

    var SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRjlj0pNn0yU3jyhngYBQmmzVrqStYlXxw0-nOlbgv2ua0eCAkJTm44-jUjiXEp2SR4pJk_e9yaqQxN/pub?gid=724100504&single=true&output=csv';
    var hiddenTitle = document.getElementById('form-closer-event-title');
    var hiddenDate  = document.getElementById('form-closer-event-date');

    // Pouzije se, kdyz nejde nacist sheet. ZADNA PEVNA DATA — driv tu visel
    // termin ze 4. cervna a pri vypadku se nabizel jako platny.
    var FALLBACK = IS_EN ? [
      { type: 'kafe',   title: 'School Tour with FLOW leadership', date: '', time: 'Tue and Thu, 9:00–9:45 or 10:45–11:30' },
      { type: 'online', title: 'Online meeting with the leadership team', date: '', time: 'Tue and Thu, 10:00–10:30' }
    ] : [
      { type: 'kafe',   title: 'School Tour s vedením ZŠ FLOW', date: '', time: 'út a čt, 9:00–9:45 nebo 10:45–11:30' },
      { type: 'online', title: 'Online schůzka s vedením',  date: '', time: 'út a čt, 10:00–10:30' }
    ];
    var MONTHS = IS_EN
      ? ['January','February','March','April','May','June','July','August','September','October','November','December']
      : ['ledna','února','března','dubna','května','června','července','srpna','září','října','listopadu','prosince'];
    var DAYS = IS_EN
      ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
      : ['ne','po','út','st','čt','pá','so'];
    var DEFAULT_TIME_LABEL = IS_EN ? "we'll arrange a date" : 'sjednáme termín';

    // Datova cast bez titulku. Drive se vytahovala pres split(' — '), coz se
    // rozbilo, jakmile titulek sam obsahoval oddelovac.
    function formatDatePart(row) {
      var time = (IS_EN && row.time_en) ? row.time_en : row.time;
      if (!row.date) return time || DEFAULT_TIME_LABEL;
      var d = new Date(row.date + 'T00:00:00');   // lokalni pulnoc, jinak je v USA o den driv
      if (isNaN(d.getTime())) return '';
      // EN format: "Wed 7 October 2026 · 16:00" (bez tecky); CS: "st 7. října 2026 · 16:00"
      var dateStr = IS_EN
        ? DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear()
        : DAYS[d.getDay()] + ' ' + d.getDate() + '. ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
      return dateStr + (time ? ' · ' + time : '');
    }

    function formatLabel(row) {
      // EN-aware: pokud CSV poskytuje title_en, pouzij ho na EN webu
      var title = (IS_EN && row.title_en) ? row.title_en : row.title;
      var part  = formatDatePart(row);
      return part ? title + ', ' + part : title;
    }

    function populate(rows) {
      while (select.options.length > 1) select.remove(1);
      rows.forEach(function (row) {
        var opt = document.createElement('option');
        opt.value = row.type;
        opt.textContent = formatLabel(row);
        opt.dataset.title = (IS_EN && row.title_en) ? row.title_en : row.title;
        opt.dataset.dateLabel = formatDatePart(row) || ((IS_EN && row.time_en) ? row.time_en : (row.time || ''));
        select.appendChild(opt);
      });
      var none = document.createElement('option');
      none.value = 'none';
      none.textContent = IS_EN
        ? 'None of these works, please contact me and we\'ll find another'
        : 'Žádný termín mi nevyhovuje, kontaktujte mě a najdeme jiný';
      none.dataset.title = '';
      none.dataset.dateLabel = '';
      select.appendChild(none);
    }

    /* Poradny CSV parser: pole s carkou uvnitr Google Sheets obaluje
       uvozovkami, naivni split(',') takovy radek rozseka. */
    function splitCsvRows(text) {
      var rows = [], row = [], cell = '', inQ = false;
      for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (inQ) {
          if (c === '"') {
            if (text[i + 1] === '"') { cell += '"'; i++; }
            else { inQ = false; }
          } else { cell += c; }
        } else {
          if (c === '"') inQ = true;
          else if (c === ',') { row.push(cell); cell = ''; }
          else if (c === '\r') { /* skip */ }
          else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
          else cell += c;
        }
      }
      if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
      return rows.filter(function (r) { return r.some(function (v) { return v && v.trim(); }); });
    }

    function parseCSV(text) {
      var lines = splitCsvRows(text);
      if (lines.length < 2) return [];
      var header = lines[0].map(function (h) { return (h || '').trim().toLowerCase(); });
      var idx = {
        type: header.indexOf('type'),
        title: header.indexOf('title'),
        title_en: header.indexOf('title_en'),
        date: header.indexOf('date'),
        time: header.indexOf('time'),
        time_en: header.indexOf('time_en'),
        active: header.indexOf('active')
      };
      return lines.slice(1).map(function (cells) {
        return {
          type: idx.type >= 0 ? (cells[idx.type] || '').trim() : '',
          title: idx.title >= 0 ? (cells[idx.title] || '').trim() : '',
          title_en: idx.title_en >= 0 ? (cells[idx.title_en] || '').trim() : '',
          date: idx.date >= 0 ? (cells[idx.date] || '').trim() : '',
          time: idx.time >= 0 ? (cells[idx.time] || '').trim() : '',
          time_en: idx.time_en >= 0 ? (cells[idx.time_en] || '').trim() : '',
          active: idx.active >= 0 ? (cells[idx.active] || '').trim().toUpperCase() : 'TRUE'
        };
      }).filter(function (r) {
        if (r.active === 'FALSE' || !r.title) return false;
        if (!r.date) return true;                 // kafe/online — bez data, plati vzdy
        var d = new Date(r.date + 'T00:00:00');   // lokalni pulnoc, ne UTC
        var today = new Date(); today.setHours(0, 0, 0, 0);
        return !isNaN(d.getTime()) && d >= today; // minule terminy uz nenabizej
      });
    }

    // DOD pro 2. stupeň se v Eventy sheetu pozna podle titulku ("... 2. stupeň ...").
    // Stranka s <body data-dod-scope="2st"> ukaze jen tyto DOD, vsechny ostatni stranky je vynechaji.
    function scopeRows(rows) {
      var only2 = document.body && document.body.getAttribute('data-dod-scope') === '2st';
      window.FLOW_DOD_2ST = rows.filter(function (r) {
        return r.type === 'zs-od' && /2\.\s*stupe|grades?\s*6/i.test(r.title + ' ' + (r.title_en || ''));
      }).map(function (r) { return formatDatePart(r); });
      return rows.filter(function (r) {
        if (r.type !== 'zs-od') return true;
        var is2 = /2\.\s*stupe|grades?\s*6/i.test(r.title + ' ' + (r.title_en || ''));
        return only2 ? is2 : !is2;
      });
    }

    select.addEventListener('change', function () {
      var opt = select.options[select.selectedIndex];
      if (!opt) return;
      if (hiddenTitle) hiddenTitle.value = opt.dataset.title || '';
      if (hiddenDate)  hiddenDate.value  = opt.dataset.dateLabel || '';
    });

    fetch(SHEET_CSV_URL + (SHEET_CSV_URL.indexOf('?') > -1 ? '&' : '?') + 't=' + Date.now())
      .then(function (r) { return r.ok ? r.text() : Promise.reject(r.status); })
      .then(function (text) {
        var rows = scopeRows(parseCSV(text));
        populate(rows.length ? rows : FALLBACK);
        select.dispatchEvent(new CustomEvent('flow:options-ready', { bubbles: true }));
      })
      .catch(function (err) {
        console.warn('Form Closer CSV fetch failed:', err);
        populate(FALLBACK);
        select.dispatchEvent(new CustomEvent('flow:options-ready', { bubbles: true }));
      });
  }

  // ───── Little FLOW — hero open-day kartička (data-driven z Eventy CSV)
  // Zobrazí se POUZE pokud v Eventy sheetu existuje řádek type=ms-od s active≠FALSE a vyplněným datem.
  // Jinak (FALSE / chybí / fetch selže) zůstane kartička skrytá — žádný zásah do kódu není potřeba.

  // ───── MEET — jednotna sekce "Pojdme se poznat"
  // Tri cesty misto rozbalovatka. Rozbalovatko zustava v DOM jako zdroj pravdy
  // (plni ho initFormCloserDropdown a cte z nej odesilani), pilulky a tlacitka
  // cest do nej jen prepinaji vyber pres selectedIndex — jednotlive terminy
  // maji stejnou value 'zs-od', takze podle hodnoty rozlisit nejdou.
  function initMeetSection() {
    var sec = document.querySelector('.meet');
    if (!sec) return;

    var select   = sec.querySelector('[name="meeting"]');
    var panel    = sec.querySelector('.meet__panel');
    var slots    = sec.querySelector('[data-meet-slots]');
    var slotsLbl = sec.querySelector('[data-meet-slots-label]');
    var embed    = sec.querySelector('[data-meet-embed]');
    var form     = sec.querySelector('#callback-form');
    var pTitle   = sec.querySelector('[data-meet-title]');
    var pNote    = sec.querySelector('[data-meet-note]');
    if (!select || !panel) return;
    // School Tour = vlastni rezervace (max 3 rodiny), ne Google iframe (Marv 3. 11. 2026)
    var tour = initTourBooking(sec, form);

    // Prohlidka a online schuzka nemaji pevny termin: zajemce si vybira slot
    // primo v rezervacnim okne Google Kalendare, formular se u nich neukazuje.
    var BOOK = {
      'online': 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1KmkQl_AsS1m_MeKTfNXHyUoZuaHh52N1FkV7qpxW4nrAYW9OEwYCLmBJHR96Xi09Gqnzy-MNF?gv=true'
    };

    var COPY = IS_EN ? {
      'zs-od':  { t: 'Open Day',
                  n: 'Pick a date and leave us your details. We\'ll email you a confirmation.' },
      'kafe':   { t: 'School Tour with FLOW leadership',
                  n: 'Pick a time that suits you. The confirmation will arrive by email from our calendar.' },
      'online': { t: 'Online meeting with the leadership team',
                  n: 'Pick a time that suits you. The call link will arrive by email from our calendar.' }
    } : {
      'zs-od':  { t: 'Den otevřených dveří',
                  n: 'Vyberte si termín a nechte nám kontakt. Potvrzení vám pošleme e-mailem.' },
      'kafe':   { t: 'School Tour s vedením ZŠ FLOW',
                  n: 'Vyberte si čas, který vám sedne. Potvrzení vám přijde e-mailem z našeho kalendáře.' },
      'online': { t: 'Online schůzka s vedením',
                  n: 'Vyberte si čas, který vám sedne. Odkaz na hovor vám přijde e-mailem z našeho kalendáře.' }
    };
    var NONE_NOTE = IS_EN
      ? 'We\'ll get back to you to find a date that works. Or choose a School Tour, we run them every Tuesday and Thursday.'
      : 'Ozveme se vám a domluvíme termín, který vám sedne. Nebo si vyberte School Tour, ta je každé úterý a čtvrtek.';

    function optionsOf(type) {
      var out = [];
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === type) out.push(i);
      }
      return out;
    }

    function pickIndex(i) {
      select.selectedIndex = i;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Karta 01: nejblizsi termin a kolik jich je celkem
    function fillNext() {
      var idx = optionsOf('zs-od');
      var when  = sec.querySelector('[data-meet-next]');
      var count = sec.querySelector('[data-meet-count]');
      if (!idx.length) {
        if (when) when.textContent = IS_EN ? 'we\'ll arrange a date with you' : 'termín domluvíme individuálně';
        if (count) count.textContent = '';
        return;
      }
      var first = select.options[idx[0]];
      if (when) when.textContent = (IS_EN ? 'next: ' : 'nejbližší: ') + (first.dataset.dateLabel || first.textContent);
      if (count) {
        count.textContent = idx.length > 1
          ? (IS_EN ? (idx.length + ' dates available, you\'ll choose in the next step.') : ('Vypsáno ' + idx.length + ' termínů, vyberete si v dalším kroku.'))
          : '';
      }
    }

    function buildSlots() {
      var idx = optionsOf('zs-od');
      slots.innerHTML = '';
      idx.forEach(function (i, k) {
        var o = select.options[i];
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'meet__slot';
        b.setAttribute('aria-pressed', String(k === 0));
        b.dataset.index = String(i);
        b.textContent = o.dataset.dateLabel || o.textContent;
        slots.appendChild(b);
      });
      var noneIdx = optionsOf('none');
      if (noneIdx.length) {
        var nb = document.createElement('button');
        nb.type = 'button';
        nb.className = 'meet__slot meet__slot--none';
        nb.setAttribute('aria-pressed', 'false');
        nb.dataset.index = String(noneIdx[0]);
        nb.dataset.none = '1';
        nb.textContent = IS_EN ? 'None of these work' : 'Žádný mi nevyhovuje';
        slots.appendChild(nb);
      }
      if (idx.length) pickIndex(idx[0]);
    }

    function openPath(type) {
      var c = COPY[type];
      if (!c) return;
      sec.querySelectorAll('.meet__path').forEach(function (p) {
        p.setAttribute('aria-expanded', String(p.dataset.path === type));
      });
      pTitle.textContent = c.t;
      pNote.textContent = c.n;

      var isDod = type === 'zs-od';
      slots.hidden = !isDod;
      slotsLbl.hidden = !isDod;
      if (form) form.hidden = !isDod;
      if (embed) embed.hidden = isDod;

      if (tour) tour.hide();
      if (isDod) {
        if (embed) embed.innerHTML = '';
        buildSlots();
      } else if (type === 'kafe' && tour) {
        if (embed) { embed.innerHTML = ''; embed.hidden = true; }
        pTitle.textContent = IS_EN ? 'School Tour with FLOW leadership' : 'School Tour s vedením ZŠ FLOW';
        pNote.textContent = IS_EN ? 'Pick a day and time and leave us your details. We take at most 3 families per tour.'
                                  : 'Vyberte den a čas a nechte nám kontakt. Na jednu prohlídku bereme nejvýš 3 rodiny.';
        tour.show();
      } else {
        var idx = optionsOf(type);
        if (idx.length) pickIndex(idx[0]);
        if (embed && BOOK[type]) {
          embed.innerHTML =
            '<iframe src="' + BOOK[type] + '" title="' +
            (IS_EN ? (type === 'online' ? 'Book an online meeting' : 'Book a school tour')
                   : (type === 'online' ? 'Rezervace online schůzky' : 'Rezervace termínu prohlídky')) +
            '" width="100%" height="620" frameborder="0" style="border:0"></iframe>';
        }
      }
      panel.hidden = false;
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    sec.addEventListener('click', function (e) {
      var cta = e.target.closest('.meet__cta');
      if (cta) {
        var path = cta.closest('.meet__path');
        if (path) openPath(path.dataset.path);
        return;
      }
      var slot = e.target.closest('.meet__slot');
      if (slot) {
        slots.querySelectorAll('.meet__slot').forEach(function (s) { s.setAttribute('aria-pressed', 'false'); });
        slot.setAttribute('aria-pressed', 'true');
        pickIndex(parseInt(slot.dataset.index, 10));
        pNote.textContent = slot.dataset.none ? NONE_NOTE : COPY['zs-od'].n;
      }
    });

    document.addEventListener('flow:options-ready', function () {
      fillNext();
      if (!panel.hidden && !slots.hidden) buildSlots();
    });

    // Primy odkaz na rezervaci School Tour: <stranka>#school-tour (napr. /kontakt#school-tour)
    function tourFromHash() {
      if ((location.hash || '') !== '#school-tour' || !tour) return;
      // Okamzity skok (ne plynuly): plynuly posun nekdy nedobehne a rodic zustane nahore.
      // Znovu po nacteni obrazku, protoze posunou layout.
      setTimeout(function () {
        openPath('kafe');
        sec.scrollIntoView({ block: 'start' });
      }, 150);
      window.addEventListener('load', function () { sec.scrollIntoView({ block: 'start' }); }, { once: true });
    }
    tourFromHash();
    window.addEventListener('hashchange', tourFromHash);
  }

  // ───── REZERVACE — sekce .meet--book (zapisy): kazda cesta nese vlastni
  // Google Calendar embed v data-book, titulek a poznamku v data-book-title/-note.
  // Tlacitka [data-book-open="klic"] kdekoli na strance otevrou prislusnou cestu.
  function initBookSection() {
    var sec = document.querySelector('.meet--book');
    if (!sec) return;
    var panel  = sec.querySelector('.meet__panel');
    var embed  = sec.querySelector('[data-meet-embed]');
    var pTitle = sec.querySelector('[data-meet-title]');
    var pNote  = sec.querySelector('[data-meet-note]');
    if (!panel || !embed) return;
    var trial = initTrialBooking(sec);
    // Zapis do 1. tridy: vlastni rezervace (zlute okenko) misto Google planovace (Tomas 3. 12. 2026).
    // Backend = Code.gs sekce ZAPIS (enrol-slots / zapis-form); endpoint bere z formulare zkusebniho bloku.
    var enrol = null;
    var trialForm = sec.querySelector('[data-trial-form]');
    if (trialForm && sec.querySelector('.meet__path[data-book="enrol"]')) {
      enrol = initTourBooking(sec, trialForm, {
        action: 'enrol-slots', source: 'zapis-form', cacheKey: 'flow_enrol_slots_v1', idPrefix: 'enrol-',
        stranka: IS_EN ? 'en/pro-zajemce/zapisy' : 'pro-zajemce/zapisy',
        gaEvent: 'enrol_booking_submit', fbCategory: 'Enrolment booking',
        extraField: '<div class="form-field"><label for="enrol-born">' + (IS_EN ? 'Child\'s date of birth' : 'Datum narození dítěte') +
          '</label><input class="form-input" id="enrol-born" name="datum_narozeni" type="date" required min="2018-01-01" max="2023-12-31"></div>',
        T: IS_EN ? {
          none: 'All enrolment times are booked at the moment. Write to info@skolaflow.cz or call +420 770 673 828 and we\'ll find a time together.',
          pick: 'Please pick a day and time first.',
          child: 'Child\'s full name', submit: 'Book enrolment →', calLabel: 'Enrolment dates',
          eventTitle: 'Grade 1 enrolment', doneHead: 'Your enrolment is booked!',
          doneText: 'The confirmation is on its way to your email. Please bring your child\'s birth certificate and valid ID of both parents. If the time was taken in the meantime, we\'ll email you right away so you can pick another one.'
        } : {
          none: 'Všechny časy zápisu jsou teď obsazené. Napište na info@skolaflow.cz nebo zavolejte na +420 770 673 828 a čas domluvíme spolu.',
          pick: 'Nejdřív prosím vyberte den a čas.',
          child: 'Jméno a příjmení dítěte', submit: 'Rezervovat zápis →', calLabel: 'Termíny zápisu',
          eventTitle: 'Zápis do 1. třídy', doneHead: 'Zápis máte rezervovaný!',
          doneText: 'Potvrzení vám posíláme e-mailem. S sebou rodný list dítěte a platné doklady totožnosti obou rodičů. Kdyby se čas mezitím obsadil, hned vám napíšeme, ať si vyberete jiný.'
        }
      });
    }

    function openPath(key, scrollToSection) {
      var path = sec.querySelector('.meet__path[data-path="' + key + '"]');
      if (!path || !path.dataset.book) return;
      sec.querySelectorAll('.meet__path').forEach(function (p) {
        p.setAttribute('aria-expanded', String(p === path));
      });
      var title = path.dataset.bookTitle || '';
      if (pTitle) pTitle.textContent = title;
      if (pNote) pNote.textContent = path.dataset.bookNote || '';
      if (path.dataset.book === 'trial' && trial) {
        // Zkusebni blok: vlastni rezervace (max 3 deti), ne Google iframe
        embed.innerHTML = '';
        embed.hidden = true;
        if (enrol) enrol.hide();
        trial.show();
      } else if (path.dataset.book === 'enrol' && enrol) {
        // Zapis do 1. tridy: vlastni rezervace, ne Google iframe
        embed.innerHTML = '';
        embed.hidden = true;
        if (trial) trial.hide();
        enrol.show();
      } else {
        if (trial) trial.hide();
        if (enrol) enrol.hide();
        // data-book="enrol" bez JS rezervace → zaloha: Google planovac z data-book-fallback
        var src = path.dataset.book === 'enrol' ? (path.dataset.bookFallback || '') : path.dataset.book;
        embed.innerHTML = '<iframe src="' + src + '" title="' + title.replace(/"/g, '&quot;') +
          '" width="100%" height="620" frameborder="0" style="border:0"></iframe>';
        embed.hidden = false;
      }
      panel.hidden = false;
      if (scrollToSection) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    sec.addEventListener('click', function (e) {
      var cta = e.target.closest('.meet__cta');
      if (!cta) return;
      var path = cta.closest('.meet__path');
      if (path) openPath(path.dataset.path, false);
    });

    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-book-open]');
      if (!a) return;
      e.preventDefault();
      openPath(a.getAttribute('data-book-open'), true);
    });

    // Primy odkaz na rezervaci (do e-mailu, reklamy, Messengeru):
    // skolaflow.cz/pro-zajemce/zapisy#zkusebni-blok  (EN: /en/pro-zajemce/zapisy#trial-block)
    var HASH = { 'zkusebni-blok': 'zkusebni', 'trial-block': 'zkusebni', 'zapisovy-den': 'zapis', 'enrolment-day': 'zapis' };
    function fromHash() {
      var key = HASH[(location.hash || '').replace('#', '')];
      if (!key) return;
      // Okamzity skok na rezervaci (plynuly posun nekdy nedobehne); znovu po nacteni obrazku.
      setTimeout(function () { openPath(key, false); sec.scrollIntoView({ block: 'start' }); }, 150);
      window.addEventListener('load', function () { sec.scrollIntoView({ block: 'start' }); }, { once: true });
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  // ───── ZKUSEBNI BLOK pro budouci prvnacky — vlastni rezervace (max 3 deti na termin).
  // Nahrazuje Google planovac, ktery umi jen 1 misto. Backend = trial-blok.gs v Apps Scriptu:
  //  - terminy + volna mista: GET ?action=trial-slots (CORS jde, 3–36 s → nacitame hned
  //    pri otevreni stranky a drzime posledni odpoved v localStorage)
  //  - rezervace: POST source=trial-blok-form, mode no-cors, odpoved se necte. Kapacitu
  //    hlida Apps Script pod zamkem a vysledek (potvrzeni / plno) posila rodici e-mailem.
  function initTrialBooking(sec) {
    var box = sec.querySelector('[data-trial]');
    if (!box) return null;
    var form     = box.querySelector('[data-trial-form]');
    var slotsEl  = box.querySelector('[data-trial-slots]');
    var statusEl = box.querySelector('[data-trial-status]');
    var endpoint = form && form.dataset.endpoint;
    if (!form || !slotsEl || !statusEl || !endpoint) return null;

    var CACHE_KEY = 'flow_trial_slots_v1';
    var DOW = IS_EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var T = IS_EN ? {
      loading: 'Loading available dates…',
      error:   'We couldn\'t load the dates right now. Please refresh the page, or call +420 770 673 828.',
      none:    'All dates are fully booked at the moment. Write to info@skolaflow.cz and we\'ll find one together.',
      pick:    'Please pick a date first.',
      full:    'full',
      sending: 'Booking…'
    } : {
      loading: 'Načítám volné termíny…',
      error:   'Termíny se teď nepodařilo načíst. Zkuste obnovit stránku, nebo zavolejte na +420 770 673 828.',
      none:    'Všechny termíny jsou teď obsazené. Napište na info@skolaflow.cz a termín domluvíme spolu.',
      pick:    'Nejdřív prosím vyberte termín.',
      full:    'plno',
      sending: 'Rezervuji…'
    };
    var picked = null, data = null, started = false;

    function day(iso) { var m = iso.split('-'); return new Date(+m[0], +m[1] - 1, +m[2]); }
    function short(s) {
      var d = day(s.date);
      return IS_EN ? DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]
                   : DOW[d.getDay()] + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '.';
    }
    function long(s) {
      var d = day(s.date);
      var t = s.start.replace(/^0/, '') + '–' + s.end.replace(/^0/, '');
      return IS_EN ? DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() + ', ' + t
                   : DOW[d.getDay()] + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear() + ', ' + t;
    }
    function left(n) {
      if (IS_EN) return n === 1 ? '1 spot left' : n + ' spots left';
      return n === 1 ? 'volné 1 místo' : (n < 5 ? 'volná ' + n + ' místa' : 'volných ' + n + ' míst');
    }
    function status(msg) { statusEl.textContent = msg || ''; statusEl.hidden = !msg; }
    function setField(name, val) { var f = form.querySelector('[name="' + name + '"]'); if (f) f.value = val; }

    // ── Kalendar: mesicni mrizka, zvyraznene dny s volnymi misty, prepinani mesicu
    var MONTHS = IS_EN
      ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      : ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];
    var WEEK = IS_EN ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
    var pickedEl = box.querySelector('[data-trial-picked]');
    var layout = box.querySelector('[data-trial-layout]');
    var view = null, byDate = {}, minM = 0, maxM = 0;

    function iso(y, m, d) { return y + '-' + (m < 9 ? '0' : '') + (m + 1) + '-' + (d < 10 ? '0' : '') + d; }
    function mIndex(y, m) { return y * 12 + m; }
    // Pocet volnych mist jako kratky text pod datem (driv tecky – lide je cetli obracene).
    function freeLabel(n) {
      var t = n <= 0 ? T.full : (IS_EN ? n + ' free' : n + (n === 1 ? ' volné' : ' volná'));
      return '<small class="trial__left" aria-hidden="true">' + t + '</small>';
    }

    function drawCal() {
      var y = view.y, m = view.m, cap = (data && data.cap) || 3;
      var first = new Date(y, m, 1);
      var offset = (first.getDay() + 6) % 7;
      var daysIn = new Date(y, m + 1, 0).getDate();
      var cur = mIndex(y, m);
      var h = '<div class="trial__cal-head">' +
        '<button type="button" class="trial__nav" data-nav="-1"' + (cur <= minM ? ' disabled' : '') + ' aria-label="' + (IS_EN ? 'Previous month' : 'Předchozí měsíc') + '">‹</button>' +
        '<span class="trial__month">' + MONTHS[m] + ' ' + y + '</span>' +
        '<button type="button" class="trial__nav" data-nav="1"' + (cur >= maxM ? ' disabled' : '') + ' aria-label="' + (IS_EN ? 'Next month' : 'Další měsíc') + '">›</button>' +
        '</div><div class="trial__grid" role="grid">';
      WEEK.forEach(function (w) { h += '<span class="trial__wd">' + w + '</span>'; });
      for (var i = 0; i < offset; i++) h += '<span class="trial__day trial__day--blank"></span>';
      for (var d = 1; d <= daysIn; d++) {
        var s = byDate[iso(y, m, d)];
        if (!s) { h += '<span class="trial__day">' + d + '</span>'; continue; }
        if (s.left <= 0) {
          h += '<span class="trial__day trial__day--full" title="' + T.full + '">' + d + freeLabel(0) + '</span>';
          continue;
        }
        var sel = picked && picked.date === s.date;
        h += '<button type="button" class="trial__day trial__day--free" data-date="' + s.date + '" aria-pressed="' + sel + '" aria-label="' +
          long(s) + ', ' + left(s.left) + '">' + d + freeLabel(s.left) + '</button>';
      }
      h += '</div>';
      slotsEl.innerHTML = h;
    }

    slotsEl.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-nav]');
      if (nav && !nav.disabled) {
        var mi = mIndex(view.y, view.m) + (+nav.dataset.nav);
        view = { y: Math.floor(mi / 12), m: mi % 12 };
        drawCal();
        return;
      }
      var b = e.target.closest('.trial__day--free');
      if (b && byDate[b.dataset.date]) pick(byDate[b.dataset.date]);
    });

    function pick(s) {
      picked = s;
      var d = day(s.date);
      view = { y: d.getFullYear(), m: d.getMonth() };
      drawCal();
      setField('termin', s.date);
      setField('event_date', s.date);
      setField('event_title', (IS_EN ? 'Trial block, ' : 'Zkušební blok, ') + long(s));
      if (pickedEl) pickedEl.innerHTML = '<span>' + (IS_EN ? 'Selected date' : 'Vybraný termín') + '</span><b>' + long(s) + '</b><small>' + left(s.left) + '</small>';
      status('');
    }

    function render(d) {
      data = d;
      byDate = {};
      var list = (d && d.slots) || [];
      list.forEach(function (s) { byDate[s.date] = s; });
      var free = list.filter(function (s) { return s.left > 0; });
      if (!free.length) { status(T.none); if (layout) layout.hidden = true; return; }
      status('');
      var a = day(list[0].date), z = day(list[list.length - 1].date);
      minM = mIndex(a.getFullYear(), a.getMonth());
      maxM = mIndex(z.getFullYear(), z.getMonth());
      var keep = picked && free.filter(function (s) { return s.date === picked.date; })[0];
      pick(keep || free[0]);
      if (layout) layout.hidden = false;
      form.hidden = false;
    }

    function readCache() {
      try {
        var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        return c && Array.isArray(c.slots) && Date.now() - c.t < 6 * 3600 * 1000 ? c : null;
      } catch (e) { return null; }
    }
    function writeCache(d) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) {} }

    function load() {
      if (started) return;
      started = true;
      var cached = readCache();
      if (cached) render(cached); else { status(T.loading); if (layout) layout.hidden = true; }
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
      fetch(endpoint + '?action=trial-slots&_=' + Date.now(), ctrl ? { signal: ctrl.signal } : {})
        .then(function (r) { return r.json(); })
        .then(function (d) {
          clearTimeout(timer);
          if (!d || !d.ok || !Array.isArray(d.slots)) throw new Error('bad payload');
          d.t = Date.now();
          writeCache(d);
          if (!box.hasAttribute('data-trial-done')) render(d);
        })
        .catch(function (err) {
          clearTimeout(timer);
          console.warn('Zkusebni blok: terminy se nenacetly', err);
          if (!cached && !box.hasAttribute('data-trial-done')) { status(T.error); if (layout) layout.hidden = true; }
        });
    }

    function done(s, name) {
      box.setAttribute('data-trial-done', '');
      // Lokalne ubereme misto, at stejny prohlizec hned nevidi stare volno.
      if (data && data.slots) {
        data.slots.forEach(function (x) { if (x.date === s.date) x.left = Math.max(0, x.left - 1); });
        writeCache(data);
      }
      var first = (name || '').split(' ')[0];
      box.innerHTML = '<div class="form-success">' +
        '<div class="form-success__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l5 5L20 7"/></svg></div>' +
        (IS_EN
          ? '<h3>Booked' + (first ? ', ' + first.replace(/[<>&"]/g, '') : '') + '!</h3>' +
            '<p class="form-success__event">' + long(s) + '</p>' +
            '<p>The confirmation with all the details is on its way to your email. If the date filled up in the meantime, we\'ll email you right away so you can pick another one.</p>'
          : '<h3>Máte rezervováno!</h3>' +
            '<p class="form-success__event">' + long(s) + '</p>' +
            '<p>Potvrzení se všemi detaily vám posíláme e-mailem. Kdyby se termín mezitím zaplnil, hned vám napíšeme, ať si vyberete jiný.</p>') +
        '</div>';
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!picked) { status(T.pick); return; }
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var s = picked;
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var btn = form.querySelector('button[type=submit]');
      var orig = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = T.sending; }
      setField('booking_id', Date.now() + '-' + Math.floor(Math.random() * 1e6));
      fetch(endpoint, { method: 'POST', mode: 'no-cors', body: new FormData(form) })
        .then(function () {
          if (window.dataLayer) window.dataLayer.push({ event: 'trial_booking_submit', source: 'zapisy', trial_date: s.date });
          if (window.fbq && window.__flowConsent && window.__flowConsent.marketing) {
            window.fbq('track', 'Lead', { content_name: 'zapisy', content_category: 'Trial block booking' });
            window.fbq('track', 'CompleteRegistration', { content_name: 'zapisy', content_category: 'Trial block booking', status: 'submitted' });
          }
          done(s, name);
        })
        .catch(function (err) {
          console.error('Zkusebni blok: odeslani selhalo', err);
          if (btn) { btn.disabled = false; btn.innerHTML = orig; }
          alert(IS_EN
            ? 'Booking failed. Please try again or call +420 770 673 828.'
            : 'Rezervaci se nepodařilo odeslat. Zkuste to prosím znovu, nebo zavolejte na +420 770 673 828.');
        });
    });

    load(); // nacitat hned, ne az po kliknuti — Apps Script odpovida i desitky vterin
    return {
      show: function () { box.hidden = false; },
      hide: function () { box.hidden = true; }
    };
  }

  // ───── SCHOOL TOUR s vedenim — vlastni rezervace (max 3 rodiny na termin), misto Google planovace.
  // Stejny princip jako zkusebni blok, jen v jednom dni muze byt vic casu (9:00 a 10:45).
  //  - terminy + volna mista: GET ?action=tour-slots → { slots: [{date, start, end, cap, left}] }
  //    Nacita se, az se sekce .meet blizi k obrazovce (ne na kazde strance hned), cache 6 h.
  //  - rezervace: POST source=school-tour-form, mode no-cors, odpoved se necte. Kapacitu hlida
  //    Apps Script pod zamkem a vysledek (potvrzeni / plno) posila rodici e-mailem.
  //  - Markup si funkce vyrobi sama → staci zmenit flow.js, ne 30 HTML stranek.
  //  - Treti parametr C (volitelny) = jina rezervace na stejnem principu (zapis do 1. tridy):
  //    action, source, cacheKey, idPrefix, stranka, eventTitle, extraField, gaEvent, fbCategory, T (texty).
  function initTourBooking(sec, srcForm, C) {
    C = C || {};
    var panel = sec.querySelector('.meet__panel');
    var endpoint = srcForm && srcForm.dataset.endpoint;
    if (!panel || !endpoint) return null;
    var srcInput = srcForm.querySelector('[name="source"]');
    var pageSource = C.stranka || (srcInput ? srcInput.value : '');
    var gdprA = srcForm.querySelector('.form-gdpr a');
    var gdprHref = gdprA ? gdprA.getAttribute('href') : 'gdpr';

    var CACHE_KEY = C.cacheKey || 'flow_tour_slots_v1';
    var T = IS_EN ? {
      loading: 'Loading available dates…',
      error:   'We couldn\'t load the dates right now. Please refresh the page, or call +420 770 673 828.',
      none:    'All tours are fully booked at the moment. Write to info@skolaflow.cz and we\'ll find a time together.',
      pick:    'Please pick a date and time first.',
      full:    'full', sending: 'Booking…',
      selDate: 'Selected date', pickTime: 'Pick a time',
      parent: 'Parent\'s name', child: 'Child\'s name', email: 'Email', phone: 'Phone',
      grade: 'Which grade are you interested in?', gradePh: 'Choose a grade', gradeNo: 'Not sure yet',
      gdpr: 'I agree to the processing of personal data under the <a href="' + gdprHref + '">GDPR policy</a>.',
      submit: 'Book a tour →',
      calLabel: 'School tour dates', eventTitle: 'School Tour',
      doneHead: 'Your tour is booked!',
      doneText: 'The confirmation with all the details is on its way to your email. If the time filled up in the meantime, we\'ll email you right away so you can pick another one.'
    } : {
      loading: 'Načítám volné termíny…',
      error:   'Termíny se teď nepodařilo načíst. Zkuste obnovit stránku, nebo zavolejte na +420 770 673 828.',
      none:    'Všechny prohlídky jsou teď obsazené. Napište na info@skolaflow.cz a termín domluvíme spolu.',
      pick:    'Nejdřív prosím vyberte den a čas.',
      full:    'plno', sending: 'Rezervuji…',
      selDate: 'Vybraný den', pickTime: 'Vyberte čas',
      parent: 'Jméno rodiče', child: 'Jméno dítěte', email: 'E-mail', phone: 'Telefon',
      grade: 'O který ročník máte zájem?', gradePh: 'Vyberte ročník', gradeNo: 'Zatím nevím',
      gdpr: 'Souhlasím se zpracováním osobních údajů dle <a href="' + gdprHref + '">zásad GDPR</a>.',
      submit: 'Rezervovat prohlídku →',
      calLabel: 'Termíny prohlídek', eventTitle: 'School Tour',
      doneHead: 'Máte rezervováno!',
      doneText: 'Potvrzení se všemi detaily vám posíláme e-mailem. Kdyby se termín mezitím zaplnil, hned vám napíšeme, ať si vyberete jiný.'
    };
    if (C.T) for (var tk in C.T) T[tk] = C.T[tk];
    var P = C.idPrefix || 'tour-';
    var DOW = IS_EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var MONTHS = IS_EN
      ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      : ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];
    var WEEK = IS_EN ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];

    var grades = '<option value="" disabled selected>' + T.gradePh + '</option>';
    for (var g = 1; g <= 9; g++) grades += '<option value="' + g + '">' + (IS_EN ? 'Grade ' + g : g + '. třída') + '</option>';
    grades += '<option value="nevim">' + T.gradeNo + '</option>';

    var box = document.createElement('div');
    box.className = 'trial tour';
    box.hidden = true;
    box.innerHTML =
      '<p class="trial__status" data-tour-status></p>' +
      '<div class="trial__layout" data-tour-layout hidden>' +
        '<div class="trial__cal" data-tour-cal aria-label="' + T.calLabel + '"></div>' +
        '<div class="trial__side">' +
          '<p class="trial__picked" data-tour-picked></p>' +
          '<div class="tour__times" data-tour-times role="group" aria-label="' + T.pickTime + '"></div>' +
          '<form class="form-closer__card" data-tour-form novalidate>' +
            '<input type="hidden" name="source" value="' + (C.source || 'school-tour-form') + '">' +
            (C.source ? '' : '<input type="hidden" name="meeting" value="kafe">') +
            '<input type="hidden" name="stranka" value="' + pageSource + '">' +
            (IS_EN ? '<input type="hidden" name="lang" value="en">' : '') +
            '<input type="hidden" name="termin" value=""><input type="hidden" name="cas" value="">' +
            '<input type="hidden" name="event_title" value=""><input type="hidden" name="event_date" value="">' +
            '<input type="hidden" name="booking_id" value="">' +
            '<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" class="form-closer__honeypot" aria-hidden="true">' +
            '<div class="form-closer__grid">' +
              '<div class="form-field"><label for="' + P + 'name">' + T.parent + '</label><input class="form-input" id="' + P + 'name" name="name" type="text" required autocomplete="name" placeholder="Jan Novák"></div>' +
              '<div class="form-field"><label for="' + P + 'child">' + T.child + '</label><input class="form-input" id="' + P + 'child" name="jmeno_ditete" type="text" required placeholder="' + (IS_EN ? 'Emma' : 'Eliška') + '"></div>' +
              '<div class="form-field"><label for="' + P + 'email">' + T.email + '</label><input class="form-input" id="' + P + 'email" name="email" type="email" required autocomplete="email" placeholder="' + (IS_EN ? 'you@email.com' : 'vas@email.cz') + '"></div>' +
              '<div class="form-field"><label for="' + P + 'phone">' + T.phone + '</label><input class="form-input" id="' + P + 'phone" name="phone" type="tel" required autocomplete="tel" placeholder="+420 ___ ___ ___"></div>' +
              (C.extraField || '<div class="form-field tour__grade"><label for="tour-grade">' + T.grade + '</label><select class="form-select" id="tour-grade" name="rocnik" required>' + grades + '</select></div>') +
            '</div>' +
            '<div class="form-closer__submit-row">' +
              '<label class="form-gdpr"><input type="checkbox" name="gdpr_consent" required><span>' + T.gdpr + '</span></label>' +
              '<button type="submit" class="btn btn-primary">' + T.submit + '</button>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>';
    var embedEl = panel.querySelector('[data-meet-embed]');
    if (embedEl && embedEl.nextSibling) panel.insertBefore(box, embedEl.nextSibling); else panel.appendChild(box);

    var form = box.querySelector('[data-tour-form]');
    var calEl = box.querySelector('[data-tour-cal]');
    var timesEl = box.querySelector('[data-tour-times]');
    var pickedEl = box.querySelector('[data-tour-picked]');
    var statusEl = box.querySelector('[data-tour-status]');
    var layout = box.querySelector('[data-tour-layout]');

    var data = null, started = false, byDate = {}, view = null, minM = 0, maxM = 0;
    var pickedDate = null, picked = null;   // picked = konkretni slot {date, start, end, cap, left}

    function day(iso) { var m = iso.split('-'); return new Date(+m[0], +m[1] - 1, +m[2]); }
    function iso(y, m, d) { return y + '-' + (m < 9 ? '0' : '') + (m + 1) + '-' + (d < 10 ? '0' : '') + d; }
    function mIndex(y, m) { return y * 12 + m; }
    function t0(t) { return String(t).replace(/^0/, ''); }
    function dayLabel(date) {
      var d = day(date);
      return IS_EN ? DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear()
                   : DOW[d.getDay()] + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear();
    }
    function slotLabel(s) { return dayLabel(s.date) + ', ' + t0(s.start) + '–' + t0(s.end); }
    function left(n) {
      if (IS_EN) return n === 1 ? '1 spot left' : n + ' spots left';
      return n === 1 ? 'volné 1 místo' : (n < 5 ? 'volná ' + n + ' místa' : 'volných ' + n + ' míst');
    }
    function freeOf(date) { return (byDate[date] || []).reduce(function (a, s) { return a + Math.max(0, s.left); }, 0); }
    function status(msg) { statusEl.textContent = msg || ''; statusEl.hidden = !msg; }
    function setField(name, val) { var f = form.querySelector('[name="' + name + '"]'); if (f) f.value = val; }

    function drawCal() {
      var y = view.y, m = view.m;
      var first = new Date(y, m, 1), offset = (first.getDay() + 6) % 7, daysIn = new Date(y, m + 1, 0).getDate();
      var cur = mIndex(y, m);
      var h = '<div class="trial__cal-head">' +
        '<button type="button" class="trial__nav" data-nav="-1"' + (cur <= minM ? ' disabled' : '') + ' aria-label="' + (IS_EN ? 'Previous month' : 'Předchozí měsíc') + '">‹</button>' +
        '<span class="trial__month">' + MONTHS[m] + ' ' + y + '</span>' +
        '<button type="button" class="trial__nav" data-nav="1"' + (cur >= maxM ? ' disabled' : '') + ' aria-label="' + (IS_EN ? 'Next month' : 'Další měsíc') + '">›</button>' +
        '</div><div class="trial__grid" role="grid">';
      WEEK.forEach(function (w) { h += '<span class="trial__wd">' + w + '</span>'; });
      for (var i = 0; i < offset; i++) h += '<span class="trial__day trial__day--blank"></span>';
      for (var d = 1; d <= daysIn; d++) {
        var ds = iso(y, m, d);
        if (!byDate[ds]) { h += '<span class="trial__day">' + d + '</span>'; continue; }
        var n = freeOf(ds);
        if (n <= 0) { h += '<span class="trial__day trial__day--full" title="' + T.full + '">' + d + '<small class="trial__left" aria-hidden="true">' + T.full + '</small></span>'; continue; }
        var times = byDate[ds].filter(function (s) { return s.left > 0; }).length;
        var sub = IS_EN ? (times === 1 ? '1 time' : times + ' times') : (times === 1 ? '1 čas' : times + (times < 5 ? ' časy' : ' časů'));
        h += '<button type="button" class="trial__day trial__day--free" data-date="' + ds + '" aria-pressed="' + (pickedDate === ds) +
          '" aria-label="' + dayLabel(ds) + ', ' + left(n) + '">' + d + '<small class="trial__left" aria-hidden="true">' + sub + '</small></button>';
      }
      calEl.innerHTML = h + '</div>';
    }

    function drawTimes() {
      var list = byDate[pickedDate] || [];
      timesEl.innerHTML = '<span class="tour__times-label">' + T.pickTime + '</span>' + list.map(function (s, i) {
        var off = s.left <= 0;
        var sel = picked && picked.date === s.date && picked.start === s.start;
        return '<button type="button" class="meet__slot tour__time" data-i="' + i + '" aria-pressed="' + !!sel + '"' + (off ? ' disabled' : '') + '>' +
          '<b>' + t0(s.start) + '–' + t0(s.end) + '</b><small>' + (off ? T.full : left(s.left)) + '</small></button>';
      }).join('');
    }

    function pickSlot(s) {
      picked = s;
      setField('termin', s.date);
      setField('cas', s.start);
      setField('event_date', s.date);
      setField('event_title', T.eventTitle + ', ' + slotLabel(s));
      drawTimes();
      status('');
    }

    function pickDay(date) {
      pickedDate = date;
      var d = day(date);
      view = { y: d.getFullYear(), m: d.getMonth() };
      drawCal();
      if (pickedEl) pickedEl.innerHTML = '<span>' + T.selDate + '</span><b>' + dayLabel(date) + '</b>';
      var keep = picked && picked.date === date && (byDate[date] || []).filter(function (s) { return s.start === picked.start && s.left > 0; })[0];
      var firstFree = (byDate[date] || []).filter(function (s) { return s.left > 0; })[0];
      if (keep || firstFree) pickSlot(keep || firstFree); else { picked = null; drawTimes(); }
    }

    calEl.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-nav]');
      if (nav && !nav.disabled) {
        var mi = mIndex(view.y, view.m) + (+nav.dataset.nav);
        view = { y: Math.floor(mi / 12), m: mi % 12 };
        drawCal();
        return;
      }
      var b = e.target.closest('.trial__day--free');
      if (b && byDate[b.dataset.date]) pickDay(b.dataset.date);
    });
    timesEl.addEventListener('click', function (e) {
      var b = e.target.closest('.tour__time');
      if (!b || b.disabled) return;
      var s = (byDate[pickedDate] || [])[+b.dataset.i];
      if (s) pickSlot(s);
    });

    function render(d) {
      data = d;
      byDate = {};
      var list = ((d && d.slots) || []).slice().sort(function (a, b) { return (a.date + ('0' + a.start).slice(-5)) < (b.date + ('0' + b.start).slice(-5)) ? -1 : 1; });
      list.forEach(function (s) { (byDate[s.date] = byDate[s.date] || []).push(s); });
      var free = list.filter(function (s) { return s.left > 0; });
      if (!free.length) { status(T.none); layout.hidden = true; return; }
      status('');
      var a = day(list[0].date), z = day(list[list.length - 1].date);
      minM = mIndex(a.getFullYear(), a.getMonth());
      maxM = mIndex(z.getFullYear(), z.getMonth());
      var keepDay = pickedDate && freeOf(pickedDate) > 0 ? pickedDate : free[0].date;
      pickDay(keepDay);
      layout.hidden = false;
    }

    function readCache() {
      try {
        var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        return c && Array.isArray(c.slots) && Date.now() - c.t < 6 * 3600 * 1000 ? c : null;
      } catch (e) { return null; }
    }
    function writeCache(d) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) {} }

    function load() {
      if (started) return;
      started = true;
      var cached = readCache();
      if (cached) render(cached); else { status(T.loading); layout.hidden = true; }
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
      fetch(endpoint + '?action=' + (C.action || 'tour-slots') + '&_=' + Date.now(), ctrl ? { signal: ctrl.signal } : {})
        .then(function (r) { return r.json(); })
        .then(function (d) {
          clearTimeout(timer);
          if (!d || !d.ok || !Array.isArray(d.slots)) throw new Error('bad payload');
          d.t = Date.now();
          writeCache(d);
          if (!box.hasAttribute('data-tour-done')) render(d);
        })
        .catch(function (err) {
          clearTimeout(timer);
          console.warn('School Tour: terminy se nenacetly', err);
          if (!cached && !box.hasAttribute('data-tour-done')) { status(T.error); layout.hidden = true; }
        });
    }

    function done(s) {
      box.setAttribute('data-tour-done', '');
      if (data && data.slots) {
        data.slots.forEach(function (x) { if (x.date === s.date && x.start === s.start) x.left = Math.max(0, x.left - 1); });
        writeCache(data);
      }
      box.innerHTML = '<div class="form-success">' +
        '<div class="form-success__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l5 5L20 7"/></svg></div>' +
        '<h3>' + T.doneHead + '</h3><p class="form-success__event">' + slotLabel(s) + '</p><p>' + T.doneText + '</p>' +
        '</div>';
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!picked) { status(T.pick); return; }
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var s = picked;
      var btn = form.querySelector('button[type=submit]');
      var orig = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = T.sending; }
      setField('booking_id', Date.now() + '-' + Math.floor(Math.random() * 1e6));
      fetch(endpoint, { method: 'POST', mode: 'no-cors', body: new FormData(form) })
        .then(function () {
          if (window.dataLayer) window.dataLayer.push({ event: C.gaEvent || 'tour_booking_submit', source: pageSource, tour_date: s.date });
          if (window.fbq && window.__flowConsent && window.__flowConsent.marketing) {
            window.fbq('track', 'Lead', { content_name: pageSource, content_category: C.fbCategory || 'School tour booking' });
            window.fbq('track', 'CompleteRegistration', { content_name: pageSource, content_category: C.fbCategory || 'School tour booking', status: 'submitted' });
          }
          done(s);
        })
        .catch(function (err) {
          console.error('School Tour: odeslani selhalo', err);
          if (btn) { btn.disabled = false; btn.innerHTML = orig; }
          alert(IS_EN
            ? 'Booking failed. Please try again or call +420 770 673 828.'
            : 'Rezervaci se nepodařilo odeslat. Zkuste to prosím znovu, nebo zavolejte na +420 770 673 828.');
        });
    });

    // Nacitat s predstihem: az se sekce blizi k obrazovce (Apps Script odpovida i desitky vterin)
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); load(); }
      }, { rootMargin: '1500px 0px' });
      io.observe(sec);
    } else load();

    return {
      show: function () { box.hidden = false; load(); },
      hide: function () { box.hidden = true; }
    };
  }

  // ───── ZAPISY BAR — pruh nad menu. Krizek ho skryje jen do dalsiho nacteni
  // stranky (Marv 1. 10. 2026: po refreshi ma byt videt znovu). Po 8. 2. 2027 se neukaze.
  function initZapisBar() {
    var bar = document.querySelector('[data-zapis-bar]');
    if (!bar) return;
    if (Date.now() >= new Date('2027-02-08T00:00:00').getTime()) { bar.hidden = true; return; }
    var btn = bar.querySelector('.zapis-bar__close');
    if (btn) btn.addEventListener('click', function () { bar.hidden = true; });
  }

  // Homepage: rozbalovaci "zavolejte mi" pod tremi cestami
  function initMeetCallback() {
    var btn = document.querySelector('.meet__callback-toggle');
    var form = document.getElementById('phone-callback-form');
    if (!btn || !form) return;
    btn.addEventListener('click', function () {
      form.hidden = !form.hidden;
      btn.setAttribute('aria-expanded', String(!form.hidden));
      if (!form.hidden) {
        var first = form.querySelector('input[name="name"]');
        if (first) first.focus({ preventScroll: true });
        form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // ───── Popup Den otevřených dveří (jen homepage)
  // Termín tahá ze stejného selectu jako sekce .meet — nic se nepíše ručně.
  function initDodPopup() {
    var pop = document.getElementById('dod-pop');
    if (!pop) return;

    var KEY = 'flow-dod-pop';
    var SNOOZE_CLOSE = 6 / 24;   // po zavreni: 6 hodin
    var SNOOZE_CLICK = 30;       // po kliknuti na rezervaci: 30 dni
    function snoozed() {
      try { return Date.now() < (parseInt(localStorage.getItem(KEY), 10) || 0); } catch (e) { return false; }
    }
    function snooze(days) {
      try { localStorage.setItem(KEY, String(Date.now() + days * 864e5)); } catch (e) {}
    }
    if (snoozed()) return;

    var shown = false;

    function fillDate() {
      var sel = document.getElementById('form-closer-meeting');
      if (!sel) return false;
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === 'zs-od') {
          var label = sel.options[i].dataset.dateLabel || sel.options[i].textContent;
          var el = pop.querySelector('[data-dod-date]');
          if (el) el.textContent = (IS_EN ? 'Next date: ' : 'Nejbližší termín: ') + label;
          return true;
        }
      }
      return false;   // v sheetu není žádný termín DOD
    }

    function close(days) {
      pop.classList.remove('is-open');
      document.body.style.overflow = '';
      snooze(days);
    }

    function show() {
      if (shown || snoozed()) return;
      if (!fillDate()) return;
      shown = true;
      pop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (window.dataLayer) window.dataLayer.push({ event: 'dod_popup_shown' });
    }

    pop.addEventListener('click', function (e) {
      if (e.target.closest('[data-dod-go]')) {
        close(SNOOZE_CLICK);
        if (window.dataLayer) window.dataLayer.push({ event: 'dod_popup_click' });
        var cta = document.querySelector('.meet__path[data-path="zs-od"] .meet__cta');
        if (cta) setTimeout(function () { cta.click(); }, 400);
        return;
      }
      if (e.target.closest('[data-dod-close]')) close(SNOOZE_CLOSE);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && pop.classList.contains('is-open')) close(SNOOZE_CLOSE);
    });

    // Marv 18. 9.: ukazat hned po prichodu na HP, po zavreni klid 6 hodin.
    document.addEventListener('flow:options-ready', show);
    setTimeout(show, 2500);   // pojistka, kdyby sheet nacital dele
    window.addEventListener('scroll', function () {
      if (window.scrollY > document.body.scrollHeight * 0.3) show();
    }, { passive: true });
  }

  function initLittleFlowOpenDay() {
    var card = document.getElementById('lf-openday');
    if (!card) return;

    var SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRjlj0pNn0yU3jyhngYBQmmzVrqStYlXxw0-nOlbgv2ua0eCAkJTm44-jUjiXEp2SR4pJk_e9yaqQxN/pub?gid=724100504&single=true&output=csv';
    var MONTHS = IS_EN
      ? ['January','February','March','April','May','June','July','August','September','October','November','December']
      : ['ledna','února','března','dubna','května','června','července','srpna','září','října','listopadu','prosince'];
    var DAYS = IS_EN
      ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
      : ['ne','po','út','st','čt','pá','so'];

    var dateEl = document.getElementById('lf-openday-date');
    var metaEl = document.getElementById('lf-openday-meta');

    function reveal(d, time) {
      var dateStr = IS_EN
        ? DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear()
        : DAYS[d.getDay()] + ' ' + d.getDate() + '. ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
      dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);   // "po" → "Po"
      if (dateEl) dateEl.textContent = dateStr;
      // Místo: všechny DOD probíhají v kampusu na Balabence
      var place = IS_EN
        ? 'Českomoravská 1a, 190 00 Prague 9, Balabenka'
        : 'Českomoravská 1a, 190 00 Praha 9, Balabenka';
      if (metaEl) metaEl.textContent = (time ? (IS_EN ? 'from ' : 'od ') + time + ' · ' : '') + place;
      card.hidden = false;
    }

    fetch(SHEET_CSV_URL + (SHEET_CSV_URL.indexOf('?') > -1 ? '&' : '?') + 't=' + Date.now())
      .then(function (r) { return r.ok ? r.text() : Promise.reject(r.status); })
      .then(function (text) {
        var lines = splitCsvRows(text);
        if (lines.length < 2) return;
        var header = lines[0].map(function (h) { return (h || '').trim().toLowerCase(); });
        var iType = header.indexOf('type'), iDate = header.indexOf('date'),
            iTime = header.indexOf('time'), iActive = header.indexOf('active');
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var best = null;
        for (var k = 1; k < lines.length; k++) {
          var c = lines[k];
          var type = iType >= 0 ? (c[iType] || '').trim() : '';
          var active = iActive >= 0 ? (c[iActive] || '').trim().toUpperCase() : 'TRUE';
          if (type !== 'ms-od' || active === 'FALSE') continue;
          var date = iDate >= 0 ? (c[iDate] || '').trim() : '';
          if (!date) continue;
          var d = new Date(date + 'T00:00:00');
          if (isNaN(d.getTime()) || d < today) continue;       // schovej minulé termíny
          if (!best || d < best.d) best = { d: d, time: iTime >= 0 ? (c[iTime] || '').trim() : '' };
        }
        if (best) reveal(best.d, best.time);                    // jinak kartička zůstane skrytá
      })
      .catch(function (err) { console.warn('Little FLOW open-day CSV fetch failed:', err); });
  }

  // ───── Lightbox (gallery klik → full photo modal s prev/next navigaci)
  function initLightbox() {
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
    if (!triggers.length) return;

    // Auto-inject lightbox container (jednou per page)
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('hidden', '');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Detail fotografie');
    box.innerHTML =
      '<button class="lightbox__close" aria-label="Zavřít fotografii" type="button">×</button>' +
      '<button class="lightbox__nav lightbox__nav--prev" aria-label="Předchozí fotografie" type="button">‹</button>' +
      '<button class="lightbox__nav lightbox__nav--next" aria-label="Další fotografie" type="button">›</button>' +
      '<p class="lightbox__caption"></p>';
    document.body.appendChild(box);

    // <img> se vklada az pri otevreni — prazdny <img> bez src je chyba (audit Damdit 10/2026)
    var imgEl = document.createElement('img');
    imgEl.className = 'lightbox__image';
    var capEl = box.querySelector('.lightbox__caption');
    var closeBtn = box.querySelector('.lightbox__close');
    var prevBtn = box.querySelector('.lightbox__nav--prev');
    var nextBtn = box.querySelector('.lightbox__nav--next');
    var currentIndex = 0;
    var lastFocused = null;

    function extractSrc(t) {
      var src = t.getAttribute('href') || t.getAttribute('data-lightbox-src') || '';
      if (src) return src;
      // fallback: background-image v dceri
      var photo = t.querySelector('[style*="background-image"]');
      if (photo) {
        var m = photo.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
        if (m) return m[1];
      }
      return '';
    }

    function show(index) {
      currentIndex = (index + triggers.length) % triggers.length;  // wraparound
      var t = triggers[currentIndex];
      var src = extractSrc(t);
      var caption = t.getAttribute('data-caption') || '';
      var alt = '';
      var imgIn = t.querySelector('img');
      if (imgIn) alt = imgIn.alt;
      if (!src) return;

      if (!imgEl.parentNode) box.insertBefore(imgEl, capEl);
      imgEl.src = src;
      imgEl.alt = alt || caption || '';
      capEl.innerHTML = caption;
    }

    function open(index) {
      lastFocused = document.activeElement;
      show(index);
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      box.hidden = true;
      imgEl.removeAttribute('src');
      if (imgEl.parentNode) imgEl.parentNode.removeChild(imgEl);
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    function prev() { show(currentIndex - 1); }
    function next() { show(currentIndex + 1); }

    triggers.forEach(function (t, idx) {
      t.addEventListener('click', function (e) {
        e.preventDefault();
        open(idx);
      });
    });

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function (e) { e.stopPropagation(); prev(); });
    nextBtn.addEventListener('click', function (e) { e.stopPropagation(); next(); });

    box.addEventListener('click', function (e) {
      if (e.target === box) close();
    });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    });

    // Touch swipe (mobile)
    var touchStartX = 0;
    var touchEndX = 0;
    var SWIPE_THRESHOLD = 50; // px
    box.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (box.hidden) return;
      if (e.changedTouches.length === 1) {
        touchEndX = e.changedTouches[0].clientX;
        var delta = touchEndX - touchStartX;
        if (delta > SWIPE_THRESHOLD) prev();
        else if (delta < -SWIPE_THRESHOLD) next();
      }
    }, { passive: true });
  }

  // ───── Smooth scroll pro anchor odkazy
  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;
      var hash = link.getAttribute('href');
      if (hash === '#' || hash.length < 2) return;
      var target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // ───── Messenger FAB — show after 300px scroll
  function initMessengerFab() {
    var fab = document.querySelector('.msg-fab');
    if (!fab) return;
    var threshold = 300;
    var ticking = false;

    function update() {
      if (window.scrollY > threshold) {
        fab.classList.add('is-visible');
      } else {
        fab.classList.remove('is-visible');
      }
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    // Initial check (in case page loads scrolled)
    update();
  }

  // ───── Smart hide sticky nav — scroll down hides, scroll up shows
  function initSmartHideNav() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    var lastY = window.scrollY;
    var threshold = 100; // px — pod tímto bodem nikdy neskrývat
    var ticking = false;

    function update() {
      var currentY = window.scrollY;
      if (currentY <= threshold) {
        header.classList.remove('is-hidden');
      } else if (currentY > lastY + 4) {
        // scroll dolů (s malou tolerancí proti micro-jitteru)
        header.classList.add('is-hidden');
      } else if (currentY < lastY - 4) {
        // scroll nahoru
        header.classList.remove('is-hidden');
      }
      lastY = currentY;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
  }

  // ───── Loom facade: nahled + Play, iframe az po kliknuti (setri ~MB JS na HP)
  function initLoomFacade() {
    document.querySelectorAll('.video-loom__facade[data-loom-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.loom.com/embed/' + btn.getAttribute('data-loom-id') + '?autoplay=1';
        iframe.title = btn.getAttribute('data-loom-title') || 'Video';
        iframe.setAttribute('allow', 'autoplay; fullscreen');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('frameborder', '0');
        btn.parentNode.replaceChild(iframe, btn);
        iframe.focus();
      });
    });
  }

  // ───── Bootstrap
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  function init() {
    setFooterYear();
    initMobileNav();
    initCallbackForm();
    initFormCloserDropdown();
    initMeetSection();
    initBookSection();
    initZapisBar();
    initMeetCallback();
    initDodPopup();
    initLittleFlowOpenDay();
    initLightbox();
    initLoomFacade();
    initSmoothScroll();
    initSmartHideNav();
    initMessengerFab();
    initConversionPageEvents();
    loadSearch();
  }

  // ───── Vyhledávání na webu (Marv 11. 11. 2026) — vše v assets/js/search.js
  function loadSearch() {
    if (!document.querySelector('.site-header')) return;
    var s = document.createElement('script');
    s.src = '/assets/js/search.js?v=20261111a';
    s.defer = true;
    document.head.appendChild(s);
  }

  // ───── Conversion page events (CompleteRegistration on /dekujeme-za-zajem)
  function initConversionPageEvents() {
    var path = window.location.pathname.replace(/\.html$|\/$/g, '');
    var isThankYou = /\/dekujeme-za-zajem$/.test(path);
    if (!isThankYou) return;

    // GTM dataLayer event
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'conversion_complete',
        conversion_type: 'callback_submitted'
      });
    }

    // FB Pixel CompleteRegistration — consent-gated
    if (window.fbq && window.__flowConsent && window.__flowConsent.marketing) {
      window.fbq('track', 'CompleteRegistration', {
        content_name: 'Callback form thank-you',
        status: 'submitted'
      });
    }
  }
})();
