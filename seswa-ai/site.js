// Seswa AI Labs: motion layer. Everything here is progressive enhancement:
// the page reads fully without it, and it backs off under reduced motion.
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // ---- Neural network canvas in the hero ----
  const band = $('.hero-band');
  const cv = $('.net');
  if (cv && band) {
    const ctx = cv.getContext('2d');
    const mouse = { x: -9999, y: -9999 };
    let W = 0, H = 0, dpr = 1, nodes = [], running = false, raf = 0;
    const LINK = 140, LIME = '200,241,105';

    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = band.clientWidth; H = band.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(clamp(W * H / 16000, 28, 90));
      nodes = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: Math.random() * 1.6 + .8, p: Math.random() * Math.PI * 2
      }));
    };

    const draw = (t = 0) => {
      ctx.clearRect(0, 0, W, H);
      for (const a of nodes) {
        if (!reduce) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > W) a.vx *= -1;
          if (a.y < 0 || a.y > H) a.vy *= -1;
          const dx = mouse.x - a.x, dy = mouse.y - a.y, d = Math.hypot(dx, dy);
          if (d < 200 && d > 1) { a.x += dx / d * .25; a.y += dy / d * .25; }
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(${LIME},${(1 - d / LINK) * .22})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 190) {
          ctx.strokeStyle = `rgba(${LIME},${(1 - dm / 190) * .55})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        const pulse = .55 + .45 * Math.sin(t / 900 + a.p);
        ctx.fillStyle = `rgba(${LIME},${.35 + pulse * .5})`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r + (dm < 190 ? 1.2 : 0), 0, Math.PI * 2); ctx.fill();
      }
      if (running) raf = requestAnimationFrame(draw);
    };

    const start = () => { if (!running && !reduce) { running = true; raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    size(); draw();
    const netRO = new ResizeObserver(() => { size(); if (!running) draw(); });
    netRO.observe(band);
    const netIO = new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop());
    netIO.observe(band);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

    band.addEventListener('pointermove', e => {
      const r = band.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      band.style.setProperty('--mx', mouse.x + 'px');
      band.style.setProperty('--my', mouse.y + 'px');
    });
    band.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  }

  // ---- Decode effect on the accent line ----
  const sc = $('[data-scramble]');
  if (sc && !reduce) {
    const final = sc.textContent, glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_#';
    const t0 = performance.now() + 450, dur = 1100;
    const tick = now => {
      const k = clamp((now - t0) / dur, 0, 1), done = Math.floor(k * final.length);
      sc.textContent = [...final].map((c, i) =>
        i < done || c === ' ' || c === '.' ? c : glyphs[(Math.random() * glyphs.length) | 0].toLowerCase()).join('');
      if (k < 1) requestAnimationFrame(tick); else sc.textContent = final;
    };
    requestAnimationFrame(tick);
  }

  // ---- Reveal on scroll ----
  const revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: .1 });
  $$('[data-r]').forEach(el => revealIO.observe(el));

  // ---- Mission statement: split into words for the scroll highlight ----
  const st = $('[data-words]');
  let words = [];
  if (st) {
    st.innerHTML = st.textContent.trim().split(/\s+/)
      .map(w => `<span class="w">${w.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)}</span>`).join(' ');
    words = $$('.w', st);
  }

  // ---- Scroll-linked: progress bar, header state, mission words, path, active nav ----
  const bar = $('.progress');
  const top = $('.top');
  const path = $('.path');
  const steps = path ? $$('li', path) : [];
  const links = $$('.top nav a');
  const secs = $$('main section[id]');
  let ticking = false;

  const onScroll = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    bar?.style.setProperty('--s', max > 0 ? y / max : 0);
    top?.classList.toggle('scrolled', y > 10);

    if (words.length) {
      const r = st.getBoundingClientRect();
      const k = reduce ? 1 : clamp((vh * .85 - r.top) / (r.height + vh * .3), 0, 1);
      const lit = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
    }
    if (path) {
      const r = path.getBoundingClientRect();
      const k = reduce ? 1 : clamp((vh * .9 - r.top) / (vh * .55), 0, 1);
      path.style.setProperty('--p', k);
      steps.forEach((li, i) => li.classList.toggle('on', k >= i / steps.length + .02 || k === 1));
    }
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < vh * .4) cur = s; });
    links.forEach(a => a.classList.toggle('on', cur && a.getAttribute('href') === '#' + cur.id));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  if (fine && !reduce) {
    // ---- Magnetic buttons ----
    $$('[data-mag]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * .22}px,${y * .32}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    // ---- 3D tilt + parallax on the hero photo ----
    const art = $('[data-tilt]');
    if (art) {
      art.addEventListener('pointermove', e => {
        const r = art.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        art.style.setProperty('--ry', `${x * 10}deg`);
        art.style.setProperty('--rx', `${-y * 8}deg`);
        art.style.setProperty('--px', `${-x * 14}px`);
        art.style.setProperty('--py', `${-y * 14}px`);
      });
      art.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(p => art.style.removeProperty(p)));
    }

    // ---- Spotlight that follows the cursor on cards ----
    $$('.card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--x', `${e.clientX - r.left}px`);
      c.style.setProperty('--y', `${e.clientY - r.top}px`);
    }));

    // ---- Footer wordmark lights up under the cursor ----
    const g = $('.giant');
    if (g) {
      g.addEventListener('pointermove', e => {
        const r = g.getBoundingClientRect();
        g.style.setProperty('--gx', `${e.clientX - r.left}px`);
        g.style.setProperty('--gy', `${e.clientY - r.top}px`);
        g.classList.add('lit');
      });
      g.addEventListener('pointerleave', () => g.classList.remove('lit'));
    }
  }
}
