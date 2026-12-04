(function () {
  var data = null, loading = false;
  var fab, panel, log, chips, input;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function norm(s) { return s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function score(t, kws) {
    var s = 0;
    kws.forEach(function (k) {
      var hit = k.length <= 3
        ? new RegExp('(^| )' + esc(k) + '( |$)').test(t)
        : t.indexOf(k) !== -1;
      if (hit) s += k.indexOf(' ') > -1 ? 2 : 1;
    });
    return s;
  }

  function addMsg(text, who, link) {
    var b = el('div', 'cb-msg ' + who);
    b.appendChild(el('p', '', text));
    if (link) {
      var a = el('a', 'cb-link', link.label + ' \u2192');
      a.href = link.href;
      a.addEventListener('click', function () { if (window.innerWidth <= 600) toggle(false); });
      b.appendChild(a);
    }
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
  }

  function send(text) {
    text = text.trim();
    if (!text || !data) return;
    addMsg(text, 'user');
    var typing = el('div', 'cb-msg bot cb-typing');
    typing.innerHTML = '<span></span><span></span><span></span>';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    setTimeout(function () {
      typing.remove();
      var t = norm(text), best = null, top = 0;
      data.intents.forEach(function (it) {
        var s = score(t, it.keywords);
        if (s > top) { top = s; best = it; }
      });
      if (best) addMsg(best.answer, 'bot', best.link);
      else addMsg(data.fallback, 'bot', { label: 'Go to contact', href: '#contact' });
    }, 450);
  }

  function load() {
    if (data || loading) return;
    loading = true;
    fetch('data/chatbot.json')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        data = j;
        addMsg(data.greeting, 'bot');
        data.chips.forEach(function (c) {
          var b = el('button', 'cb-chip', c);
          b.type = 'button';
          b.addEventListener('click', function () { send(c); });
          chips.appendChild(b);
        });
      })
      .catch(function () {
        addMsg('The assistant is unavailable right now. Please use the contact form instead.', 'bot', { label: 'Go to contact', href: '#contact' });
      })
      .finally(function () { loading = false; });
  }

  function toggle(open) {
    panel.classList.toggle('open', open);
    panel.setAttribute('aria-hidden', String(!open));
    fab.setAttribute('aria-expanded', String(open));
    if (open) { load(); setTimeout(function () { input.focus(); }, 60); }
  }

  function init() {
    fab = el('button', 'cb-fab');
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Open chat assistant');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';

    panel = el('div', 'cb-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Chat assistant');
    panel.setAttribute('aria-hidden', 'true');

    var head = el('div', 'cb-head');
    var titles = el('div', 'cb-titles');
    titles.appendChild(el('strong', '', 'Ask about Lihle'));
    titles.appendChild(el('span', '', 'Quick answers from this portfolio'));
    var close = el('button', 'cb-close', '\u00d7');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close chat');
    close.addEventListener('click', function () { toggle(false); });
    head.appendChild(titles);
    head.appendChild(close);

    log = el('div', 'cb-log');
    log.setAttribute('aria-live', 'polite');
    chips = el('div', 'cb-chips');

    var form = el('form', 'cb-form');
    input = el('input');
    input.type = 'text';
    input.placeholder = 'Type your question...';
    input.maxLength = 200;
    input.setAttribute('aria-label', 'Your question');
    var go = el('button', 'cb-send', 'Send');
    go.type = 'submit';
    form.appendChild(input);
    form.appendChild(go);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      send(input.value);
      input.value = '';
    });

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(chips);
    panel.appendChild(form);
    document.body.appendChild(panel);
    document.body.appendChild(fab);

    fab.addEventListener('click', function () { toggle(!panel.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  }

  init();
})();
