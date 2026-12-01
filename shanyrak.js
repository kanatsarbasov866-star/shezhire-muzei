/* Қазақ шаңырағының 3D моделі (Three.js r128) */
(function () {
  const stage = document.getElementById('stage');
  if (!window.THREE || !stage) return;
  try {
    const T = THREE;
    const rd = new T.WebGLRenderer({ antialias: true, alpha: true });
    rd.setPixelRatio(Math.min(devicePixelRatio, 2));
    rd.outputEncoding = T.sRGBEncoding;
    rd.toneMapping = T.ACESFilmicToneMapping;
    rd.toneMappingExposure = 1.15;
    stage.prepend(rd.domElement);
    const fb = stage.querySelector('.fallback'); if (fb) fb.remove();

    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(32, 1, .1, 100);

    /* жылы студиялық жарық шағылысы (алтын мен лак жылтырауы үшін) */
    const pm = new T.PMREMGenerator(rd);
    const env = new T.Scene();
    const sky = new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
    const cols = []; const pos = sky.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 20; const c = new T.Color().setHSL(.08, .55, .12 + .35 * Math.max(0, y)); cols.push(c.r, c.g, c.b); }
    sky.geometry.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); env.add(sky);
    [[6, 8, 4, 3.2], [-7, 5, 2, 1.6], [0, 9, -6, 1.2]].forEach(([x, y, z, k]) => { const p = new T.Mesh(new T.PlaneGeometry(6, 3), new T.MeshBasicMaterial({ color: new T.Color(1, .93, .8).multiplyScalar(k), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); env.add(p); });
    scene.environment = pm.fromScene(env, .04).texture;

    /* ағаш текстурасы */
    function woodTex(base, dark) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
      g.fillStyle = base; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 140; i++) {
        const y = Math.random() * 512, a = Math.random() * 6 + 2, f = Math.random() * .02 + .005;
        g.strokeStyle = dark; g.globalAlpha = Math.random() * .25 + .05; g.lineWidth = Math.random() * 2.5 + .5; g.beginPath();
        for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin(x * f + i) * a);
        g.stroke();
      }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
    }

    /* қошқар мүйіз өрнегі бар жолақ */
    function ornTex() {
      const W = 1536, H = 96, n = 16, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5e130d'); gr.addColorStop(.5, '#8a2217'); gr.addColorStop(1, '#5e130d');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#e8bf5a'; g.lineCap = 'round'; g.lineJoin = 'round';
      g.lineWidth = 4; g.beginPath(); g.moveTo(0, 7); g.lineTo(W, 7); g.moveTo(0, H - 7); g.lineTo(W, H - 7); g.stroke();
      const horn = new Path2D('M50 86 C50 70 50 58 41 50 C32 42 18 45 18 57 C18 66 28 69 33 63 C37 58 33 52 28 54 M50 86 C50 70 50 58 59 50 C68 42 82 45 82 57 C82 66 72 69 67 63 C63 58 67 52 72 54 M50 50 C45 42 45 30 50 20 C55 30 55 42 50 50 M30 30 C36 24 44 24 47 30 M70 30 C64 24 56 24 53 30');
      const w = W / n;
      for (let i = 0; i < n; i++) {
        g.save(); g.translate(i * w + w / 2, H / 2); const flip = i % 2 ? -1 : 1; g.scale(.82, .82 * flip); g.translate(-50, -52);
        g.lineWidth = 5.5; g.stroke(horn); g.restore();
      }
      const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.set(3, 1); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
    }

    const wood = new T.MeshStandardMaterial({ map: woodTex('#7b4523', '#3b1c0c'), roughness: .5, metalness: 0, envMapIntensity: .6 });
    const woodL = new T.MeshStandardMaterial({ map: woodTex('#9a5f30', '#4a250f'), roughness: .45, envMapIntensity: .6 });
    const uykM = new T.MeshStandardMaterial({ map: woodTex('#7a2214', '#2e0a04'), roughness: .4, envMapIntensity: .7 });
    const gold = new T.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: .28 });
    const ornM = new T.MeshStandardMaterial({ map: ornTex(), roughness: .45, metalness: .1, envMapIntensity: .8 });

    const S = new T.Group(); scene.add(S);
    const R = 1.5, RW = .09, RH = .34, Rin = R - RW, Rout = R + RW;

    /* шеңбер (сақина) */
    const outer = new T.Mesh(new T.CylinderGeometry(Rout, Rout, RH, 160, 1, true), ornM); S.add(outer);
    const inner = new T.Mesh(new T.CylinderGeometry(Rin, Rin, RH, 160, 1, true), wood); inner.material = wood.clone(); inner.material.side = T.BackSide; S.add(inner);
    [RH / 2, -RH / 2].forEach(y => { const r = new T.Mesh(new T.RingGeometry(Rin, Rout, 160), wood); r.rotation.x = -Math.PI / 2 * (y > 0 ? 1 : -1); r.position.y = y; S.add(r); });
    [RH / 2, -RH / 2].forEach(y => { const t = new T.Mesh(new T.TorusGeometry(Rout + .004, .02, 12, 200), gold); t.rotation.x = Math.PI / 2; t.position.y = y; S.add(t); });
    const tIn = new T.Mesh(new T.TorusGeometry(Rin + .01, .014, 10, 200), gold); tIn.rotation.x = Math.PI / 2; tIn.position.y = RH / 2; S.add(tIn);

    /* күлдіреуіш: сфералық күмбез бойымен иілген жалпақ тақтайшалар */
    const H = .95, base = RH / 2 - .02, rho = (Rin * Rin + H * H) / (2 * H), cy = base + H - rho;
    const domeY = (x, z) => cy + Math.sqrt(Math.max(0, rho * rho - x * x - z * z));
    const TH = .055, WD = .085, offs = [-.5 * Rin, 0, .5 * Rin];
    function slat(off, along) {
      const L = Math.sqrt(Rin * Rin - off * off) - .005, top = [], bot = [];
      for (let i = 0; i <= 60; i++) { const x = -L + 2 * L * i / 60, y = domeY(x, off); top.push(new T.Vector2(x, y)); bot.unshift(new T.Vector2(x, y - TH)); }
      const sh = new T.Shape([...top, ...bot]);
      const g = new T.ExtrudeGeometry(sh, { depth: WD, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 1 });
      g.translate(0, 0, -WD / 2);
      const m = new T.Mesh(g, woodL);
      if (along) { m.rotation.y = Math.PI / 2; m.position.x = off; } else m.position.z = off;
      S.add(m);
    }
    offs.forEach(o => { slat(o, false); slat(o, true); });
    /* қиылыстардағы алтын шегелер */
    offs.forEach(a => offs.forEach(b => { const s = new T.Mesh(new T.SphereGeometry(.045, 16, 12), gold); s.position.set(a, domeY(a, b) + .004, b); S.add(s); }));
    const top = new T.Mesh(new T.SphereGeometry(.07, 20, 14), gold); top.position.set(0, domeY(0, 0) + .02, 0); S.add(top);

    /* уықтар */
    const N = 36, UL = 2.1, drop = .5;
    for (let i = 0; i < N; i++) {
      const a = (i + .5) / N * Math.PI * 2, dir = new T.Vector3(Math.cos(a), -drop, Math.sin(a)).normalize();
      const u = new T.Mesh(new T.CylinderGeometry(.032, .042, UL, 10), uykM);
      const start = new T.Vector3(Math.cos(a) * (Rout - .02), -.02, Math.sin(a) * (Rout - .02));
      u.position.copy(start.clone().add(dir.clone().multiplyScalar(UL / 2)));
      u.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); S.add(u);
      const cap = new T.Mesh(new T.CylinderGeometry(.048, .048, .05, 12), gold); cap.position.copy(start.clone().add(dir.clone().multiplyScalar(.1))); cap.quaternion.copy(u.quaternion); S.add(cap);
    }
    scene.fog = new T.Fog(0x2f1b10, 7.2, 10.5);

    /* жарық */
    scene.add(new T.HemisphereLight(0xffe7c4, 0x2a1408, .55));
    const key = new T.DirectionalLight(0xfff1dc, 1.6); key.position.set(4, 7, 5); scene.add(key);
    const rim = new T.DirectionalLight(0xffb45c, 1.0); rim.position.set(-5, 3, -4); scene.add(rim);

    cam.position.set(0, 3.7, 6.4); cam.lookAt(0, -.3, 0);
    S.rotation.x = .1;

    function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    new ResizeObserver(size).observe(stage); size();

    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let spin = calm ? 0 : .0025, down = false, lx = 0, vel = 0;
    stage.addEventListener('pointerdown', e => { down = true; lx = e.clientX; vel = 0; stage.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing'; });
    stage.addEventListener('pointermove', e => { if (!down) return; const d = (e.clientX - lx) * .008; S.rotation.y += d; vel = d; lx = e.clientX; });
    const up = () => { down = false; stage.style.cursor = ''; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    const home = document.getElementById('v-home');
    (function loop() {
      if (!down) { S.rotation.y += spin + vel; vel *= .94; }
      if (home.classList.contains('on')) rd.render(scene, cam);
      requestAnimationFrame(loop);
    })();
  } catch (e) { console.warn(e); }
})();
