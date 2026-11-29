(function initCalmNewYear() {
  const KEY = 'physcalc_ny_calm';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let enabled = localStorage.getItem(KEY) !== 'off';
  let animId = null;

  /* 1. Шапочка на логотип и кнопка-переключатель ❄️ */
  function decorateHeader() {
    const header = document.querySelector('header');
    if (!header) return;

    const logoBox = header.querySelector('.rounded-xl.bg-gradient-to-br');
    if (logoBox && !logoBox.querySelector('.ny-santa-hat')) {
      logoBox.classList.add('ny-logo-box');
      const hat = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      hat.setAttribute('viewBox', '0 0 40 32');
      hat.setAttribute('class', 'ny-santa-hat');
      hat.setAttribute('aria-hidden', 'true');
      hat.innerHTML = `
        <path d="M6 24 C10 8, 24 4, 33 13 C28 13, 25 17, 25 24 Z" fill="#dc2626"/>
        <rect x="4" y="21.5" width="23" height="5.8" rx="2.9" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.7"/>
        <circle cx="34" cy="14" r="3.4" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.7"/>
      `;
      logoBox.appendChild(hat);
    }

    const themeBtn = document.getElementById('themeToggle') || document.getElementById('theme-toggle');
    if (themeBtn && !document.getElementById('ny-toggle-btn')) {
      const btn = document.createElement('button');
      btn.id = 'ny-toggle-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Снег и гирлянда');
      btn.className =
        'min-h-[38px] min-w-[38px] p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors touch-btn flex items-center justify-center cursor-pointer';
      btn.innerHTML = `
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/>
          <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7 12l-2.5 2.5M19.5 9.5L17 12l2.5 2.5"/>
        </svg>
      `;
      btn.addEventListener('click', () => {
        enabled = !enabled;
        localStorage.setItem(KEY, enabled ? 'on' : 'off');
        applyState();
      });
      themeBtn.parentNode.insertBefore(btn, themeBtn);
    }
  }

  /* 2. Тонкая аккуратная гирлянда */
  function buildGarland() {
    const header = document.querySelector('header');
    if (!header) return;

    let wrap = document.getElementById('ny-garland');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'ny-garland';
      wrap.setAttribute('aria-hidden', 'true');
      header.appendChild(wrap);
    }

    const w = Math.max(window.innerWidth, 320);
    const step = w < 640 ? 52 : 64;
    const count = Math.ceil(w / step);
    const colors = ['#f59e0b', '#ef4444', '#fcd34d', '#10b981'];

    let wire = 'M 0 1';
    let lights = '';

    for (let i = 0; i < count; i++) {
      const x1 = i * step;
      const x2 = (i + 1) * step;
      const cx = (x1 + x2) / 2;
      const sag = 8;
      wire += ` Q ${cx} ${sag}, ${x2} 1`;

      const col = colors[i % colors.length];
      const delay = ((i % 5) * 0.75).toFixed(2);
      lights += `
        <circle cx="${cx}" cy="${sag + 1.5}" r="3.1" fill="${col}" class="ny-light"
                style="filter: drop-shadow(0 0 5px ${col}); --d: ${delay}s"/>
      `;
    }

    wrap.innerHTML = `
      <svg width="100%" height="22" viewBox="0 0 ${count * step} 22" preserveAspectRatio="none">
        <path d="${wire}" class="ny-wire"/>
        ${lights}
      </svg>
    `;
  }

  /* 3. Мягкий спокойный снег */
  let canvas, ctx, flakes = [];

  function initCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'ny-snow-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resizeCanvas();
  }

  function createFlake(w, h, randomY) {
    const r = 1 + Math.random() * 2.1;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -8,
      r,
      vy: 0.25 + r * 0.16,
      amp: 0.18 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: 0.006 + Math.random() * 0.01,
      alpha: 0.22 + Math.random() * 0.45,
      gold: Math.random() < 0.22
    };
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = w < 640 ? 22 : 40;
    if (flakes.length !== count) {
      flakes = Array.from({ length: count }, () => createFlake(w, h, true));
    }
  }

  function renderSnow() {
    if (!enabled || reduced || document.hidden) {
      animId = null;
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const isDark = document.documentElement.classList.contains('dark');
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += f.speed;
      f.y += f.vy;
      f.x += Math.sin(f.phase) * f.amp;

      if (f.y > h + 8) {
        flakes[i] = createFlake(w, h, false);
        continue;
      }
      if (f.x < -8) f.x = w + 8;
      if (f.x > w + 8) f.x = -8;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);

      if (isDark) {
        ctx.fillStyle = f.gold
          ? `rgba(253, 230, 138, ${f.alpha * 0.85})`
          : `rgba(255, 252, 245, ${f.alpha})`;
      } else {
        ctx.fillStyle = f.gold
          ? `rgba(217, 119, 6, ${f.alpha * 0.45})`
          : `rgba(148, 163, 184, ${f.alpha * 0.55})`;
      }
      ctx.fill();
    }

    animId = requestAnimationFrame(renderSnow);
  }

  function applyState() {
    document.documentElement.classList.toggle('ny-off', !enabled);
    const btn = document.getElementById('ny-toggle-btn');
    if (btn) {
      btn.classList.toggle('ny-active', enabled);
      btn.title = enabled ? 'Выключить снег и гирлянду' : 'Включить снег и гирлянду';
    }
    if (enabled && !reduced) {
      initCanvas();
      if (!animId) animId = requestAnimationFrame(renderSnow);
    } else {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      if (ctx && canvas) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function init() {
    decorateHeader();
    buildGarland();
    applyState();

    let t = null;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        buildGarland();
        resizeCanvas();
      }, 150);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animId) {
        cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden && enabled && !reduced) {
        applyState();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();