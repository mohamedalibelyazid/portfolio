/* =========================================================
   MAB — Portfolio · motion
   Vanilla JS, aucune dépendance.
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isDesktop = () => innerWidth > 900;

  document.body.classList.add('is-loading');
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Loader ---------- */
  const start = performance.now();
  const finishLoading = () => {
    const wait = reduce ? 0 : Math.max(0, 1700 - (performance.now() - start));
    setTimeout(() => {
      document.body.classList.remove('is-loading');
      document.body.classList.add('loaded');
    }, wait);
  };
  if (document.readyState === 'complete') finishLoading();
  else addEventListener('load', finishLoading, { once: true });
  setTimeout(() => document.body.classList.add('loaded'), 4000); // filet de sécurité

  /* ---------- Split words (titres) ---------- */
  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const isGrad = n.parentElement.classList.contains('grad');
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const wi = document.createElement('span');
            wi.className = 'wi' + (isGrad ? ' grad' : '');
            wi.style.setProperty('--i', i++);
            wi.textContent = part;
            w.append(wi);
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
          // background-clip:text ne survit pas aux enfants transformés : on déplace le dégradé sur chaque mot
          if (n.classList.contains('grad')) n.classList.remove('grad');
        }
      });
    };
    walk(el);
  };
  $$('[data-split], [data-split-scroll]').forEach(splitWords);

  /* ---------- Statement scrub ---------- */
  const scrubEl = $('[data-scrub]');
  const scrubWords = [];
  if (scrubEl) {
    const words = scrubEl.textContent.trim().split(/\s+/);
    scrubEl.innerHTML = words
      .map((w) => `<span class="sw${/\d|%/.test(w) ? ' hl' : ''}">${w}</span>`)
      .join(' ');
    scrubWords.push(...$$('.sw', scrubEl));
    if (reduce) scrubWords.forEach((w) => w.classList.add('on'));
  }

  /* ---------- Reveal on view ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal], [data-split-scroll]').forEach((el) => io.observe(el));

  /* ---------- Counters ---------- */
  const fmt = new Intl.NumberFormat('fr-FR');
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.count;
      countIO.unobserve(el);
      if (reduce) { el.textContent = fmt.format(target); return; }
      const dur = 2200;
      const t0 = performance.now();
      const tick = (now) => {
        const t = clamp((now - t0) / dur);
        const eased = 1 - Math.pow(2, -10 * t);
        el.textContent = fmt.format(Math.round(target * (t === 1 ? 1 : eased)));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Flight map (étude de cas) ---------- */
  const svg = $('.flights');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const hub = { x: 300, y: 225 };
    const cities = [
      [95, 90], [170, 60], [260, 48], [365, 58], [470, 80], [540, 140],
      [555, 250], [500, 330], [410, 360], [190, 350], [80, 300], [60, 190],
    ];
    let html = `
      <defs>
        <linearGradient id="arcGrad" x1="0" x2="1"><stop offset="0" stop-color="#2997ff"/><stop offset="1" stop-color="#8e6bff"/></linearGradient>
        <linearGradient id="riskGrad" x1="0" x2="1"><stop offset="0" stop-color="#ff9f0a"/><stop offset="1" stop-color="#ff375f"/></linearGradient>
      </defs>`;
    for (let x = 15; x < 600; x += 22) for (let y = 15; y < 400; y += 22) html += `<circle class="grid-dot" cx="${x}" cy="${y}" r="1"/>`;
    cities.forEach(([x, y], i) => {
      const mx = (hub.x + x) / 2;
      const my = (hub.y + y) / 2 - Math.hypot(x - hub.x, y - hub.y) * 0.35;
      const d = `M${hub.x},${hub.y} Q${mx},${my} ${x},${y}`;
      const risk = i === 3 || i === 8;
      const delay = (i * 0.12).toFixed(2);
      const dur = (3.5 + (i % 4) * 0.8).toFixed(1);
      html += `<path id="arc${i}" class="arc${risk ? ' risk' : ''}" d="${d}" style="--delay:${delay}s"/>`;
      html += `<circle class="city" cx="${x}" cy="${y}" r="3" style="--delay:${(+delay + 1.2).toFixed(2)}s"/>`;
      html += `<circle class="plane${risk ? ' risk' : ''}" r="2.6" opacity="0">
        <animateMotion dur="${dur}s" begin="${(2 + i * 0.3).toFixed(1)}s" repeatCount="indefinite" keyPoints="${i % 2 ? '0;1' : '1;0'}" keyTimes="0;1" calcMode="linear"><mpath href="#arc${i}"/></animateMotion>
        <set attributeName="opacity" to="1" begin="${(2 + i * 0.3).toFixed(1)}s"/>
      </circle>`;
    });
    html += `<circle class="hub-ring" cx="${hub.x}" cy="${hub.y}" r="6"/><circle class="hub" cx="${hub.x}" cy="${hub.y}" r="6"/>`;
    svg.innerHTML = html;
    $$('.arc', svg).forEach((p) => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
  }

  /* ---------- Hero canvas : champ de points ondulant ---------- */
  const canvas = $('.hero-canvas');
  const ctx = canvas.getContext('2d');
  let cw, ch, dpr, heroVisible = true;
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  const resizeCanvas = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = canvas.clientWidth; ch = canvas.clientHeight;
    canvas.width = cw * dpr; canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const drawField = (t) => {
    ctx.clearRect(0, 0, cw, ch);
    const gap = cw < 700 ? 26 : 32;
    mouse.x = lerp(mouse.x, mouse.tx, 0.08);
    mouse.y = lerp(mouse.y, mouse.ty, 0.08);
    for (let x = gap / 2; x < cw; x += gap) {
      for (let y = gap / 2; y < ch; y += gap) {
        const z = Math.sin(x * 0.009 + t * 0.6) * Math.cos(y * 0.012 + t * 0.45) +
                  Math.sin((x + y) * 0.004 - t * 0.3) * 0.6;
        const n = (z + 1.6) / 3.2; // 0..1
        const dx = x - mouse.x, dy = y - mouse.y;
        const m = Math.max(0, 1 - Math.hypot(dx, dy) / 220);
        const r = 0.5 + n * 1.4 + m * 2.2;
        const a = 0.05 + n * 0.32 + m * 0.5;
        ctx.fillStyle = m > 0.05 ? `rgba(${lerp(255, 41, m) | 0},${lerp(255, 151, m) | 0},255,${a})` : `rgba(255,255,255,${a})`;
        ctx.beginPath();
        ctx.arc(x + dx * m * -0.15, y + dy * m * -0.15 + z * 6, r, 0, 6.283);
        ctx.fill();
      }
    }
  };
  resizeCanvas();
  addEventListener('resize', resizeCanvas);
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(canvas);
  if (reduce) drawField(0);

  /* ---------- Pointer : curseur, glow, magnétisme, tilt ---------- */
  const cursor = $('.cursor');
  const cur = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2 };
  const glow = $('.hero-glow');
  addEventListener('pointermove', (e) => {
    cur.tx = e.clientX; cur.ty = e.clientY;
    if (finePointer) cursor.classList.add('on');
    const r = canvas.getBoundingClientRect();
    mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top;
    glow.style.setProperty('--gx', `${(e.clientX / innerWidth - 0.5) * 120}px`);
    glow.style.setProperty('--gy', `${(e.clientY / innerHeight - 0.5) * 120}px`);
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.remove('on'));
  $$('a, button, .card, .edu, .marquee-row span').forEach((el) => {
    el.addEventListener('pointerenter', () => cursor.classList.add('big'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('big'));
  });

  if (finePointer && !reduce) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', `${px * 100}%`);
        el.style.setProperty('--my', `${py * 100}%`);
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 8}deg) rotateY(${(px - 0.5) * 8}deg) translateZ(0)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Navigation : état + section active ---------- */
  const nav = $('.nav');
  const navLinks = $$('.nav nav a');
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => sectionIO.observe(s));

  /* ---------- Scroll-driven ---------- */
  const progress = $('.progress');
  const heroInner = $('.hero-inner');
  const statement = $('.statement');
  const caseSec = $('.case');
  const caseVisual = $('.case-visual');
  const caseSteps = $$('.case-steps li');
  const projects = $('.projects');
  const track = $('.track');
  const contactGlow = $('.contact-glow');
  let lastY = scrollY;
  let trackDistance = 0;

  const sectionProgress = (el) => {
    const r = el.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total > 0 ? clamp(-r.top / total) : (r.top < innerHeight * 0.5 ? 1 : 0);
  };

  const layout = () => {
    if (isDesktop() && !reduce) {
      trackDistance = Math.max(0, track.scrollWidth - innerWidth);
      projects.style.height = `${trackDistance + innerHeight * 1.4}px`;
    } else {
      trackDistance = 0;
      projects.style.height = '';
      track.style.transform = '';
    }
  };
  layout();
  addEventListener('resize', layout);
  addEventListener('load', layout);

  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    nav.classList.toggle('scrolled', y > 10);
    nav.classList.toggle('hidden', y > lastY && y > innerHeight * 0.8);
    lastY = y;

    if (reduce) return;

    // Hero : recul en profondeur
    const h = clamp(y / (innerHeight * 0.8));
    heroInner.style.transform = `translate3d(0, ${h * 120}px, 0) scale(${1 - h * 0.12})`;
    heroInner.style.opacity = `${1 - h * 1.1}`;

    // Statement : mot par mot
    if (scrubWords.length) {
      const p = sectionProgress(statement);
      const lit = Math.floor(p * 1.25 * scrubWords.length);
      scrubWords.forEach((w, i) => w.classList.toggle('on', i < lit));
    }

    // Étude de cas : zoom + étapes
    if (isDesktop()) {
      const p = sectionProgress(caseSec);
      caseVisual.style.setProperty('--s', (0.86 + 0.14 * clamp(p / 0.2)).toFixed(4));
      let current = -1;
      caseSteps.forEach((li, i) => {
        const on = p > 0.12 + i * 0.19;
        li.classList.toggle('on', on);
        if (on) current = i;
      });
      caseSteps.forEach((li, i) => li.classList.toggle('current', i === current));
    }
    const cr = caseSec.getBoundingClientRect();
    if (cr.top < innerHeight * 0.6) caseSec.classList.add('drawn');

    // Projets : défilement horizontal
    if (trackDistance) {
      const p = sectionProgress(projects);
      track.style.transform = `translate3d(${-p * trackDistance}px, 0, 0)`;
    }

    // Contact : lueur qui monte
    const r = contactGlow.parentElement.getBoundingClientRect();
    const cp = clamp(1 - r.top / innerHeight);
    contactGlow.style.setProperty('--cy', `${(1 - cp) * 300}px`);
  };

  /* ---------- Boucle principale ---------- */
  let t = 0;
  const loop = () => {
    cur.x = lerp(cur.x, cur.tx, 0.2);
    cur.y = lerp(cur.y, cur.ty, 0.2);
    cursor.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
    if (heroVisible && !reduce) { t += 0.016; drawField(t); }
    requestAnimationFrame(loop);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  requestAnimationFrame(loop);
})();
