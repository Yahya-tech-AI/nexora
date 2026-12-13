/* ===== NEXORA prototype ===== */
(function () {
  'use strict';

  /* ---------- clock ---------- */
  var clock = document.getElementById('clock');
  function tick() {
    var d = new Date();
    var h = String(d.getHours()).padStart(2, '0');
    var m = String(d.getMinutes()).padStart(2, '0');
    clock.textContent = h + ':' + m;
  }
  tick();
  setInterval(tick, 15000);

  /* ---------- fragmented apps unify ---------- */
  var frags = Array.prototype.slice.call(document.querySelectorAll('.frag'));
  var unified = false;
  function unify() {
    unified = !unified;
    frags.forEach(function (f, i) {
      if (unified) {
        f.classList.add('frag-unified');
        f.style.transform = 'translateY(' + (i % 2 ? 4 : -4) + 'px)';
      } else {
        f.classList.remove('frag-unified');
        f.style.transform = 'none';
      }
    });
  }
  var fragBox = document.getElementById('fragmented');
  fragBox.addEventListener('click', unify);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !unified) { unify(); io.disconnect(); }
      });
    }, { threshold: 0.6 });
    io.observe(fragBox);
  }

  /* ---------- window manager ---------- */
  var wall = document.getElementById('desktopWall');
  var layer = document.getElementById('winLayer');
  var z = 10;
  var open = {};
  var cascade = 0;

  function bounds() {
    return { w: wall.clientWidth, h: wall.clientHeight };
  }

  function place(w, h) {
    var b = bounds();
    var maxW = b.w - 24;
    var maxH = b.h - 120;
    var width = Math.min(w, maxW);
    var height = Math.min(h, maxH);
    var step = (cascade++ % 5) * 26;
    var x = Math.max(12, Math.min(24 + step, b.w - width - 12));
    var y = Math.max(14, Math.min(20 + step, b.h - height - 90));
    return { x: x, y: y, w: width, h: height };
  }

  function focusWin(el) {
    Object.keys(open).forEach(function (k) {
      if (open[k]) open[k].el.classList.remove('focused');
    });
    el.classList.add('focused');
    el.style.zIndex = ++z;
  }

  var apps = {};

  function openApp(id) {
    if (open[id]) {
      focusWin(open[id].el);
      open[id].el.style.display = 'flex';
      setDockActive(id);
      return;
    }
    var app = apps[id];
    if (!app) return;
    var p = place(app.w, app.h);
    var el = document.createElement('div');
    el.className = 'window focused';
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
    el.style.width = p.w + 'px';
    el.style.height = p.h + 'px';
    el.style.zIndex = ++z;
    el.innerHTML =
      '<div class="win-bar">' +
        '<span class="win-dots"><i></i><i></i><i></i></span>' +
        '<span class="win-title">' + app.title + '</span>' +
        '<button class="win-close" aria-label="Close">×</button>' +
      '</div>' +
      '<div class="win-body">' + app.body + '</div>';
    layer.appendChild(el);
    open[id] = { el: el, app: app };
    if (app.init) app.init(el);
    setDockActive(id);

    el.querySelector('.win-close').addEventListener('click', function (e) {
      e.stopPropagation();
      closeApp(id);
    });

    var bar = el.querySelector('.win-bar');
    bar.addEventListener('pointerdown', function (start) {
      if (start.target.closest('.win-close')) return;
      focusWin(el);
      var sx = start.clientX, sy = start.clientY;
      var ox = el.offsetLeft, oy = el.offsetTop;
      bar.setPointerCapture(start.pointerId);
      function move(e) {
        var b = bounds();
        var nx = ox + (e.clientX - sx);
        var ny = oy + (e.clientY - sy);
        nx = Math.max(-el.offsetWidth + 60, Math.min(nx, b.w - 60));
        ny = Math.max(0, Math.min(ny, b.h - 44));
        el.style.left = nx + 'px';
        el.style.top = ny + 'px';
      }
      function up() {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        bar.removeEventListener('pointercancel', up);
      }
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
      bar.addEventListener('pointercancel', up);
    });
    bar.addEventListener('dblclick', function () { closeApp(id); });
  }

  function closeApp(id) {
    if (!open[id]) return;
    open[id].el.remove();
    delete open[id];
    setDockActive(null);
    var last = Object.keys(open).pop();
    if (last) setDockActive(last);
  }

  function setDockActive(id) {
    document.querySelectorAll('.dock-item').forEach(function (b) {
      b.classList.toggle('active', b.dataset.app === id);
    });
  }

  /* ---------- app content ---------- */

  /* Files */
  apps.files = {
    title: 'Files — NEXORA Core',
    w: 330, h: 330,
    body:
      '<div class="file-grid">' +
        '<div class="file"><span class="fi">▤</span><span>Roadmap.nx</span></div>' +
        '<div class="file"><span class="fi">◫</span><span>Pitch deck</span></div>' +
        '<div class="file"><span class="fi">✦</span><span>AI notes</span></div>' +
        '<div class="file"><span class="fi">▦</span><span>Launch plan</span></div>' +
        '<div class="file"><span class="fi">◈</span><span>Brand kit</span></div>' +
        '<div class="file"><span class="fi">▤</span><span>Budget.sheet</span></div>' +
      '</div>' +
      '<div class="sidebrain"><strong>AI sidebrain</strong> — 3 files relate to your launch deck. Want them grouped?</div>'
  };

  /* AI */
  apps.ai = {
    title: 'NEXORA AI',
    w: 340, h: 380,
    body:
      '<div class="chat">' +
        '<div class="chat-log" id="chatLog">' +
          '<div class="msg ai">I have your files, apps and flows in context. Ask me anything.</div>' +
        '</div>' +
        '<div class="suggest">' +
          '<button data-q="Summarise my day">Summarise my day</button>' +
          '<button data-q="Automate my reports">Automate my reports</button>' +
          '<button data-q="Where is the pitch deck?">Find the pitch deck</button>' +
        '</div>' +
        '<form class="chat-input" id="chatForm">' +
          '<input id="chatInput" placeholder="Ask NEXORA…" autocomplete="off" />' +
          '<button type="submit">Send</button>' +
        '</form>' +
      '</div>',
    init: function (el) {
      var log = el.querySelector('#chatLog');
      var form = el.querySelector('#chatForm');
      var input = el.querySelector('#chatInput');

      function reply(q) {
        var t = q.toLowerCase();
        var a;
        if (t.indexOf('day') > -1) {
          a = 'You have 14 tasks. Three are urgent: the deck review, the beta invite email, and the cloud sync fix. I moved the rest to tomorrow.';
        } else if (t.indexOf('report') > -1 || t.indexOf('automat') > -1) {
          a = 'Done. I made a Flow: every Friday at 17:00, collect the week, build a PDF, and send it to your team. It is in NEXORA Flow.';
        } else if (t.indexOf('deck') > -1 || t.indexOf('find') > -1 || t.indexOf('pitch') > -1) {
          a = 'The pitch deck is in Files, last edited 2 days ago by you. I also found an older copy in Cloud trash.';
        } else if (t.indexOf('hello') > -1 || t.indexOf('hi') > -1) {
          a = 'Hello. Want the short version of your day, or the full plan?';
        } else {
          a = 'I can act on that across Core, Connect, Flow and Cloud. Say the word and I will set it up.';
        }
        var d = document.createElement('div');
        d.className = 'msg ai';
        d.textContent = a;
        log.appendChild(d);
        log.scrollTop = log.scrollHeight;
      }

      function send(q) {
        q = (q || '').trim();
        if (!q) return;
        var u = document.createElement('div');
        u.className = 'msg user';
        u.textContent = q;
        log.appendChild(u);
        log.scrollTop = log.scrollHeight;
        setTimeout(function () { reply(q); }, 450);
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        send(input.value);
        input.value = '';
      });
      el.querySelectorAll('.suggest button').forEach(function (b) {
        b.addEventListener('click', function () { send(b.dataset.q); });
      });
    }
  };

  /* Connect */
  apps.connect = {
    title: 'Connect — third-party apps',
    w: 320, h: 340,
    body:
      '<div class="conn-list">' +
        ['GM|Gmail|Mail and calendar|on',
         'SL|Slack|Team chat|on',
         'NO|Notion|Docs and wiki|',
         'SP|Spotify|Music and focus|on',
         'GH|GitHub|Code and issues|',
         'DR|Drive|Cloud storage|'
        ].map(function (row) {
          var p = row.split('|');
          return '<div class="conn">' +
            '<span class="conn-ico">' + p[0] + '</span>' +
            '<span class="conn-name">' + p[1] + '<small>' + p[2] + '</small></span>' +
            '<button class="switch ' + p[3] + '" aria-label="Toggle ' + p[1] + '"></button>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="sidebrain" style="margin-top:12px"><strong>Connected.</strong> NEXORA AI can now read and act in these apps.</div>'
  };

  /* Flow */
  apps.flow = {
    title: 'Flow — automation',
    w: 330, h: 340,
    body:
      '<div class="flow-item">' +
        '<div class="flow-top"><strong>Friday report</strong><button class="switch on" aria-label="Toggle flow"></button></div>' +
        '<div class="flow-rule">When it is <b>Friday 17:00</b> → collect <b>GitHub + Notion</b> → build PDF → send to <b>Slack</b>.</div>' +
        '<span class="flow-ran">Ran 4 times this month</span>' +
      '</div>' +
      '<div class="flow-item">' +
        '<div class="flow-top"><strong>Inbox to tasks</strong><button class="switch on" aria-label="Toggle flow"></button></div>' +
        '<div class="flow-rule">When an email is <b>starred</b> → make a task in <b>Core</b> → add deadline.</div>' +
        '<span class="flow-ran">Ran 12 times this week</span>' +
      '</div>' +
      '<div class="flow-item">' +
        '<div class="flow-top"><strong>Focus mode</strong><button class="switch" aria-label="Toggle flow"></button></div>' +
        '<div class="flow-rule">When a meeting starts → mute chat → start <b>Spotify</b> focus playlist.</div>' +
        '<span class="flow-ran">Paused</span>' +
      '</div>'
  };

  /* Cloud */
  apps.cloud = {
    title: 'Cloud — sync',
    w: 320, h: 330,
    body:
      '<div class="cloud-stats">' +
        '<div class="cloud-card"><span>Storage</span><strong>6.4 GB</strong><div class="bar"><i style="width:64%"></i></div></div>' +
        '<div class="cloud-card"><span>Devices</span><strong>3</strong><div class="bar"><i style="width:100%"></i></div></div>' +
      '</div>' +
      '<div class="device"><span>Founder laptop</span><span>Synced</span></div>' +
      '<div class="device"><span>Phone</span><span>Synced</span></div>' +
      '<div class="device"><span>Studio tablet</span><span>Synced</span></div>' +
      '<div class="sidebrain" style="margin-top:14px"><strong>Last sync</strong> — 8 seconds ago. All settings match.</div>'
  };

  /* Studio */
  apps.studio = {
    title: 'Studio — build a mini-app',
    w: 330, h: 340,
    body:
      '<div class="blocks">' +
        '<div class="block">＋ Screen: Inbox</div>' +
        '<div class="block">▤ Block: list from Connect</div>' +
        '<div class="block">✦ Block: AI summarise</div>' +
        '<div class="block">⇄ Block: Flow trigger</div>' +
      '</div>' +
      '<button class="studio-btn" id="shipApp">Ship to Marketplace</button>' +
      '<div class="studio-out" id="studioOut"></div>',
    init: function (el) {
      var out = el.querySelector('#studioOut');
      el.querySelector('#shipApp').addEventListener('click', function () {
        out.textContent = '✓ Packaged. Review takes about 2 minutes.';
      });
    }
  };

  /* ---------- global listeners ---------- */
  document.getElementById('dock').addEventListener('click', function (e) {
    var b = e.target.closest('.dock-item');
    if (b) openApp(b.dataset.app);
  });
  document.getElementById('orb').addEventListener('click', function () { openApp('ai'); });
  document.getElementById('bar-ai').addEventListener('click', function () { openApp('ai'); });

  /* switch toggles: event delegation */
  document.addEventListener('click', function (e) {
    var s = e.target.closest('.switch');
    if (s) s.classList.toggle('on');
  });

  /* open two windows at start */
  openApp('files');
  openApp('ai');

  window.addEventListener('resize', function () {
    var b = bounds();
    Object.keys(open).forEach(function (k) {
      var el = open[k].el;
      if (el.offsetLeft + 60 > b.w) el.style.left = Math.max(8, b.w - el.offsetWidth - 8) + 'px';
      if (el.offsetTop > b.h - 50) el.style.top = Math.max(0, b.h - 60) + 'px';
    });
  });

  /* ---------- founder decision ---------- */
  var verdicts = {
    A: {
      title: 'Ship real code. That is the honest move.',
      body: 'You skip the hype and find out fast whether the core idea holds. The risk: you build a desktop app that looks like every other launcher, and no one notices. Fix: build the AI layer first, because that is the only part people cannot get elsewhere. Keep it to one platform and one killer flow.',
      risk: 55, reward: 62
    },
    B: {
      title: 'Big vision. Empty wallet.',
      body: 'A full AI-native OS prototype can win the demo and lose the company. Engineering cost is huge and a prototype is not a product. But it does one thing well: it shows the world what an AI-first computer feels like. Use it as the pitch, not the product.',
      risk: 88, reward: 90
    },
    C: {
      title: 'The smart, cheap opening move.',
      body: 'This prototype is that move. A stunning interactive site costs little, spreads fast, and gives you a waitlist before you spend on engineering. Build demand, then build the MVP for the people who already asked to join. The risk: a beautiful lie with no product behind it. Keep the beta date real.',
      risk: 35, reward: 78
    },
    D: {
      title: 'Absolute chaos. 💀',
      body: 'Three hard things at once means three half-done things. Focus is the only resource a pre-seed founder cannot buy. The honest version of D: run C in public, build A in private, and keep B as the story you tell. Same ambition, one team.',
      risk: 96, reward: 70
    }
  };

  var choices = document.querySelectorAll('.choice');
  var verdict = document.getElementById('verdict');
  var verdictPick = document.getElementById('verdictPick');
  var verdictTitle = document.getElementById('verdictTitle');
  var verdictBody = document.getElementById('verdictBody');
  var riskBar = document.getElementById('riskBar');
  var rewardBar = document.getElementById('rewardBar');

  choices.forEach(function (c) {
    c.addEventListener('click', function () {
      var key = c.dataset.choice;
      var v = verdicts[key];
      choices.forEach(function (x) { x.classList.toggle('chosen', x === c); });
      verdictPick.textContent = key;
      verdictTitle.textContent = v.title;
      verdictBody.textContent = v.body;
      riskBar.style.width = '0%';
      rewardBar.style.width = '0%';
      verdict.hidden = false;
      requestAnimationFrame(function () {
        riskBar.style.width = v.risk + '%';
        rewardBar.style.width = v.reward + '%';
      });
      verdict.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  document.getElementById('againBtn').addEventListener('click', function () {
    choices.forEach(function (x) { x.classList.remove('chosen'); });
    verdict.hidden = true;
  });

  /* ---------- waitlist (prototype only) ---------- */
  var form = document.getElementById('waitlist');
  var email = document.getElementById('email');
  var msg = document.getElementById('waitlistMsg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = email.value.trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (!ok) {
      msg.textContent = 'Enter a valid email address.';
      msg.classList.add('err');
      return;
    }
    msg.classList.remove('err');
    msg.textContent = 'You are on the list: ' + v + '. This is a prototype, so nothing was sent.';
    email.value = '';
  });
})();
