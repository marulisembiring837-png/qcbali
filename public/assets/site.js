// Novma QC Independent Bali: small enhancements only. The site works without JavaScript.
(function () {
  // Mobile menu
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  }

  // Email links: the address is put together here so spam bots cannot read it from the HTML.
  document.querySelectorAll('.js-mail, .js-mail-text').forEach(function (a) {
    var addr = a.getAttribute('data-u') + '@' + a.getAttribute('data-d');
    a.href = 'mailto:' + addr + (a.getAttribute('data-q') || '');
    if (a.classList.contains('js-mail-text')) {
      var s = a.querySelector('span');
      if (s) s.textContent = addr;
    }
  });

  // Remember a language the visitor picks, so the automatic choice does not override it.
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      var l = a.getAttribute('data-lang');
      try { localStorage.setItem('lang', l); } catch (e) {}
      document.cookie = 'lang=' + l + ';path=/;max-age=31536000;SameSite=Lax';
    });
  });
})();
