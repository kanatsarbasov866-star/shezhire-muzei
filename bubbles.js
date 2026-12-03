/* «Шежіре шоғыры» — музей қорының интерактивті шеңбер-көпіршіктері */
(function () {
  const field = document.getElementById('bubField'), fl = document.getElementById('bubF'), cap = document.getElementById('bubCap');
  if (!field) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* деректер: сайттағы бар материалдан жиналады */
  const items = [];
  const add = (cat, img, title, sub, person) => items.push({ cat, img, title, sub, person });
  ARTIFACTS.forEach(a => { add('zhad', 'zhad/' + a[0], a[1], a[3]); items[items.length - 1].cap = a[1] + ' – ' + a[2]; });
  GALLERY.slice(0, 6).forEach(g => add('zal', g[0], g[1], 'Музей экспозициясы'));
  GALLERY.slice(6).forEach(g => add('arhiv', g[0], g[1], 'Архив суреті'));
  PLACES.forEach(p => add('auyl', p.img, p.t, 'Ауылдың тарихи орны', null));
  VETERANS.filter(p => p.img).forEach(p => add('uos', p.img, p.n, p.s, p));
  UOS_WALL.forEach(x => add('uos', 'uos/' + x[0], x[1], 'Ұлы Отан соғысының ардагері', { img: 'uos/' + x[0], n: x[1], s: 'Ұлы Отан соғысының ардагері' }));
  TYL.forEach(x => add('tyl', 'tyl/' + x[0], x[1], 'Еңбек ардагері', { img: 'tyl/' + x[0], n: x[1], s: 'Еңбек ардагері' }));
  TEACHERS.filter(p => p.img).forEach(p => add('ustaz', p.img, p.n, p.s, p));
  FAMOUS.filter(p => p.img).forEach(p => add('tulga', p.img, p.n, p.s || 'Танымал тұлға', p));
  PLACES.forEach((p, i) => items[items.findIndex(x => x.img === p.img)].desc = p.d);

  const CATS = [['zhad', 'Жәдігерлер'], ['zal', 'Музей залы'], ['arhiv', 'Архив суреттері'], ['auyl', 'Ауыл тарихы'], ['uos', 'ҰОС ардагерлері'], ['tyl', 'Еңбек ардагерлері'], ['ustaz', 'Ұстаздар'], ['tulga', 'Танымал тұлғалар'], ['all', 'Барлығы']];
  let filter = 'zhad', sel = 0;
  fl.innerHTML = CATS.map(([k, t]) => `<li><button data-c="${k}" class="${k === 'zhad' ? 'on' : ''}">${t}<small>${k === 'all' ? items.length : items.filter(x => x.cat === k).length}</small></button></li>`).join('');

  const tip = document.createElement('div'); tip.className = 'bub-tip'; field.append(tip);
  const nodes = items.map((it, i) => {
    const b = document.createElement('button'); b.className = 'bub-n'; b.type = 'button';
    b.style.backgroundImage = `url("img/${it.img}.jpg")`; b.setAttribute('aria-label', it.title);
    b.addEventListener('click', () => choose(i));
    field.append(b);
    return { el: b, x: 0, y: 0, vx: 0, vy: 0, r: 0, seed: .65 + ((i * 37) % 11) / 20 };
  });
  let W = 0, H = 0, hover = -1, mx = -1e4, my = -1e4, started = false;

  const active = i => filter === 'all' || items[i].cat === filter;
  function choose(i) {
    if (i === sel) { const it = items[i]; if (it.person) SHEZHIRE.openPerson(it.person); else SHEZHIRE.openPhoto(`img/${it.img}.jpg`, it.cap || it.title); return; }
    sel = i; nodes[i].vx += (W / 2 - nodes[i].x) * .05; nodes[i].vy += (H / 2 - nodes[i].y) * .05; caption();
  }
  function caption() {
    const it = items[sel];
    cap.innerHTML = `<div><h3>${esc(it.title)}</h3><p>${esc(it.sub || '')}</p></div><button class="btn ghost" type="button" id="bubMore">Толығырақ</button>`;
    document.getElementById('bubMore').onclick = () => choose(sel);
    nodes.forEach((n, i) => n.el.classList.toggle('sel', i === sel));
  }
  fl.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return; filter = b.dataset.c;
    fl.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    if (!active(sel)) { sel = items.findIndex((x, i) => active(i)); }
    nodes.forEach((n, i) => { if (active(i)) { n.vx += (Math.random() - .5) * 30; n.vy += (Math.random() - .5) * 30; } });
    caption();
  });
  field.addEventListener('pointermove', e => { const r = field.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; tip.style.left = mx + 'px'; tip.style.top = my + 'px'; });
  field.addEventListener('pointerleave', () => { mx = my = -1e4; });

  function size() {
    W = field.clientWidth; H = field.clientHeight;
    if (!started && W) { nodes.forEach(n => { const a = Math.random() * 6.28; n.x = W / 2 + Math.cos(a) * 5; n.y = H / 2 + Math.sin(a) * 5; }); started = true; }
  }
  new ResizeObserver(size).observe(field);

  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function step() {
    if (!W) return;
    /* тышқан астындағы шеңбер орнында тұрады */
    let h = -1;
    if (mx > -1e3) for (let i = 0; i < nodes.length; i++) { const n = nodes[i]; if (n.r > 4 && Math.hypot(n.x - mx, n.y - my) < n.r) { h = i; break; } }
    if (h !== hover) { hover = h; tip.style.opacity = h < 0 ? 0 : 1; if (h >= 0) tip.textContent = items[h].title; }
    const still = hover >= 0;
    const k = Math.min(W, H) / 640, nAct = nodes.filter((n, i) => active(i)).length;
    const big = Math.min(W, H) * (nAct > 12 ? .22 : nAct > 1 ? .24 : .3);
    const free = Math.max(0,   .5 * W * H - Math.PI * (big + 8) ** 2);
    const small = Math.max(14, Math.min(78 * k, Math.sqrt(free / (Math.max(nAct - 1, 1) * Math.PI * 1.05)) - 4 * k));
    nodes.forEach((n, i) => {
      const on = active(i), tr = !on ? 0 : i === sel ? big : small * n.seed * (i === hover ? 1.15 : 1);
      n.r += (tr - n.r) * (calm ? 1 : .12);
      n.el.classList.toggle('off', !on);
      const cx = W / 2, cy = H / 2;
      if (i === sel) { n.vx += (cx - n.x) * .08; n.vy += (cy - n.y) * .08; }
      else if (i !== hover) { n.vx += (cx - n.x) * .004; n.vy += (cy - n.y) * .004; }
    });
    for (let it = 0; it < 3; it++) for (let a = 0; a < nodes.length; a++) {
      const A = nodes[a]; if (A.r < 1) continue;
      for (let b = a + 1; b < nodes.length; b++) {
        const B = nodes[b]; if (B.r < 1) continue;
        let dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || .01; const m = A.r + B.r + 7 * k;
        if (d < m) {
          const o = (m - d) / d; dx *= o; dy *= o;
          const fa = a === sel || a === hover, fb = b === sel || b === hover;
          if (fa && fb) continue;
          const wa = fa ? 0 : fb ? 1 : .5, wb = 1 - wa;
          A.x -= dx * wa; A.y -= dy * wa; B.x += dx * wb; B.y += dy * wb;
        }
      }
    }
    nodes.forEach((n, i) => {
      if (i === hover) { n.vx = n.vy = 0; }
      const damp = still ? .6 : .82; n.vx *= damp; n.vy *= damp; n.x += n.vx; n.y += n.vy;
      n.x = Math.max(n.r + 4, Math.min(W - n.r - 4, n.x)); n.y = Math.max(n.r + 4, Math.min(H - n.r - 4, n.y));
      n.el.style.transform = `translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px) scale(${(n.r / 200).toFixed(4)})`;
      n.el.style.setProperty('--ib', (200 / Math.max(n.r, 1)).toFixed(2));
      n.el.style.opacity = n.r < 2 ? 0 : 1;
    });
  }
  const view = document.getElementById('v-zhadigerler');
  (function loop() { if (view.classList.contains('on')) step(); requestAnimationFrame(loop); })();
  caption();
})();
