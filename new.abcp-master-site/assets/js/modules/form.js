/* Форма заявки: маска телефона, проверка полей, отправка в Telegram.
   У <form> в data-endpoint указан адрес облачной функции (см. /cloud-function/README.md),
   которая пересылает заявку в Telegram-бот. Токен бота на сайте не хранится. */
(function (w, d) {
  var A = w.ABCP;
  A.register('form', function () {
    var f = A.qs('#contact-form'); if (!f) return;
    var st = A.qs('.form__status', f), ph = f.elements.phone;
    var btn = A.qs('button[type="submit"]', f);

    function msg(t, ok) { st.textContent = t; st.className = 'form__status ' + (ok ? 'is-ok' : 'is-err'); }
    function mark(el, bad) {
      var p = el.closest('.field,.check,.fieldset');
      if (p) p.classList.toggle('is-invalid', !!bad);
    }
    function methods() {
      return A.qsa('input[name="method"]:checked', f).map(function (i) { return i.value; });
    }
    function goal(name) { try { if (w.ym) w.ym(113879736, 'reachGoal', name); } catch (e) {} }

    // Цели Метрики: клики по телефону и мессенджерам
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href') || '';
      if (h.indexOf('tel:') === 0) goal('click_phone');
      else if (h.indexOf('t.me/') > -1) goal('click_telegram');
      else if (h.indexOf('max.ru/') > -1) goal('click_max');
    });

    // Маска телефона
    ph.addEventListener('input', function () {
      var s = ph.value.replace(/\D/g, '');
      if (s[0] === '8') s = '7' + s.slice(1);
      if (s && s[0] !== '7') s = '7' + s;
      s = s.slice(0, 11);
      var o = '';
      if (s) {
        o = '+7';
        if (s.length > 1) o += ' (' + s.slice(1, 4);
        if (s.length >= 4) o += ')';
        if (s.length > 4) o += ' ' + s.slice(4, 7);
        if (s.length > 7) o += '-' + s.slice(7, 9);
        if (s.length > 9) o += '-' + s.slice(9, 11);
      }
      ph.value = o;
    });

    A.qsa('input,textarea', f).forEach(function (el) {
      el.addEventListener('input', function () { mark(el, false); });
      el.addEventListener('change', function () { mark(el, false); });
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.elements.company_hp.value) return; // защита от ботов

      var n = f.elements.name, c = f.elements.consent;
      var chosen = methods();
      var methodField = A.qs('.fieldset', f);
      var bad = false;

      [
        [n, n.value.trim().length < 2],
        [ph, ph.value.replace(/\D/g, '').length < 11],
        [c, !c.checked]
      ].forEach(function (x) { mark(x[0], x[1]); if (x[1]) bad = true; });

      if (!chosen.length) { mark(methodField, true); bad = true; } else { mark(methodField, false); }
      if (bad) { msg('Проверьте выделенные поля.', false); return; }

      var endpoint = f.dataset.endpoint;
      if (!endpoint) {
        msg('Форма временно недоступна. Позвоните +7 (979) 034-68-64 или напишите в Telegram: @abcp_master.', false);
        return;
      }

      var payload = {
        name: n.value.trim(),
        phone: ph.value,
        methods: chosen.join(', '),
        site: f.elements.site.value.trim(),
        task: f.elements.task.value.trim(),
        page: w.location.href,
        company_hp: ''
      };

      btn.disabled = true;
      msg('Отправляю…', true);
      // text/plain, чтобы браузер не делал предварительный CORS-запрос
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(payload) })
        .then(function (r) { if (!r.ok) throw new Error('bad'); return r.json(); })
        .then(function (j) {
          if (!j || !j.ok) throw new Error('bad');
          goal('form_submit');
          msg('Спасибо! Заявка отправлена, отвечу в течение одного рабочего часа.', true);
          f.reset();
        })
        .catch(function () {
          msg('Не удалось отправить. Позвоните +7 (979) 034-68-64 или напишите в Telegram: @abcp_master.', false);
        })
        .then(function () { btn.disabled = false; });
    });
  });
})(window, document);
