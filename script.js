/* ── Build zigzag timeline ── */
(function buildTimeline() {
  const wrap = document.getElementById('vt-wrap');
  if (!wrap) return;

  let index = 0;

  for (let m = 0; m <= 23 * 60 + 30; m += 30) {
    const h    = Math.floor(m / 60);
    const mn   = m % 60;
    const dh   = h % 12 === 0 ? 12 : h % 12;
    const ampm = h < 12 ? 'AM' : 'PM';
    const time = `${dh}:${mn === 0 ? '00' : '30'} ${ampm}`;
    const isOdd = index % 2 === 0;   // odd rows: time LEFT, event RIGHT

    const row = document.createElement('div');
    row.className = 'vt-row' + (mn === 0 ? ' on-hour' : '');

    if (isOdd) {
      // Time on LEFT, event on RIGHT
      row.innerHTML = `
        <div class="vt-left">
          <span class="vt-time">${time}</span>
        </div>
        <div class="vt-connector left"></div>
        <div class="vt-node"></div>
        <div class="vt-connector right"></div>
        <div class="vt-right">
          <span class="vt-event"></span>
        </div>
      `;
    } else {
      // Event on LEFT, time on RIGHT
      row.innerHTML = `
        <div class="vt-left">
          <span class="vt-event"></span>
        </div>
        <div class="vt-connector left"></div>
        <div class="vt-node"></div>
        <div class="vt-connector right"></div>
        <div class="vt-right">
          <span class="vt-time">${time}</span>
        </div>
      `;
    }

    wrap.appendChild(row);
    index++;
  }
})();


/* ── Floating hearts & sparkles animation ── */
(function setupAnimation() {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* Draw a heart shape */
  function drawHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle   = color;
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s * 2, -s * 0.6,  -s * 2, -s * 1.8, 0, -s * 0.8);
    ctx.bezierCurveTo( s * 2, -s * 1.8,   s * 2, -s * 0.6, 0,  s * 0.4);
    ctx.fill();
    ctx.restore();
  }

  /* Rose/blush palette */
  const HEART_COLORS = [
    'rgba(217,139,139,1)',
    'rgba(235,184,184,1)',
    'rgba(245,210,210,1)',
    'rgba(200,100,100,1)',
    'rgba(255,220,220,1)',
  ];

  const GLYPHS = ['✦', '✧', '·', '˖', '✿'];

  /* Ambient floating hearts */
  function makeHeart(initial) {
    return {
      x:        rnd(0, window.innerWidth),
      y:        initial ? rnd(0, window.innerHeight) : window.innerHeight + 20,
      size:     rnd(4, 14),
      speedY:   rnd(0.35, 0.95),
      drift:    rnd(-0.35, 0.35),
      rot:      rnd(-0.3, 0.3),
      sway:     rnd(0.018, 0.045),
      swayAmp:  rnd(0.5, 1.5),
      alpha:    rnd(0.10, 0.35),
      color:    HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      age:      rnd(0, 999),
      type:     Math.random() < 0.55 ? 'heart' : 'glyph',
      glyph:    GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
    };
  }

  const hearts = Array.from({ length: 70 }, () => makeHeart(true));

  /* Twinkling sparkle dots */
  function makeSpark() {
    return {
      x:     rnd(0, window.innerWidth),
      y:     rnd(0, window.innerHeight),
      r:     rnd(1.2, 3.5),
      phase: rnd(0, Math.PI * 2),
      twSpd: rnd(0.035, 0.08),
      hue:   rnd(340, 360),
      driftX: rnd(-0.1, 0.1),
      driftY: rnd(-0.15, -0.04),
    };
  }

  const sparks = Array.from({ length: 50 }, () => makeSpark());

  /* Click burst: heart explosion */
  const burst = [];
  document.addEventListener('click', e => {
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + rnd(-0.25, 0.25);
      const spd = rnd(2.5, 6.0);
      burst.push({
        x:      e.clientX,
        y:      e.clientY,
        vx:     Math.cos(ang) * spd,
        vy:     Math.sin(ang) * spd,
        size:   rnd(6, 16),
        alpha:  rnd(0.7, 1.0),
        color:  HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
        life:   0,
        max:    rnd(40, 80),
        type:   Math.random() < 0.6 ? 'heart' : 'glyph',
        glyph:  GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      });
    }
    while (burst.length > 250) burst.shift();
  });

  let t = 0;

  function loop() {
    t++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    /* ── Ambient hearts / glyphs ── */
    for (const h of hearts) {
      h.age++;
      h.y -= h.speedY;
      h.x += h.drift + Math.sin(h.age * h.sway) * h.swayAmp;
      if (h.y < -30) Object.assign(h, makeHeart(false));

      if (h.type === 'heart') {
        drawHeart(ctx, h.x, h.y, h.size, h.color, h.alpha);
      } else {
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        ctx.globalAlpha = h.alpha;
        ctx.fillStyle   = h.color;
        ctx.font        = `${h.size * 1.4}px serif`;
        ctx.textAlign   = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(h.glyph, 0, 0);
        ctx.restore();
      }
    }

    /* ── Twinkling sparkles ── */
    for (const s of sparks) {
      s.x += s.driftX;
      s.y += s.driftY;
      if (s.y < -10) { Object.assign(s, makeSpark()); s.y = canvas.height + 10; }

      const tw = 0.25 + 0.75 * Math.abs(Math.sin(s.phase + t * s.twSpd));

      ctx.save();
      /* Glow halo */
      ctx.globalAlpha = tw * 0.40;
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
      g.addColorStop(0, `hsla(${s.hue},75%,70%,1)`);
      g.addColorStop(1, `hsla(${s.hue},75%,70%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
      ctx.fill();
      /* Bright core */
      ctx.globalAlpha = tw * 0.80;
      ctx.fillStyle   = `hsl(${s.hue},85%,80%)`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * tw, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* ── Burst particles ── */
    for (let i = burst.length - 1; i >= 0; i--) {
      const b = burst[i];
      b.life++;
      b.x  += b.vx;
      b.y  += b.vy;
      b.vy += 0.12;   // gravity
      b.alpha -= 1 / b.max;
      if (b.alpha <= 0) { burst.splice(i, 1); continue; }

      if (b.type === 'heart') {
        drawHeart(ctx, b.x, b.y, b.size, b.color, b.alpha);
      } else {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.globalAlpha = b.alpha;
        ctx.fillStyle   = b.color;
        ctx.font        = `${b.size * 1.4}px serif`;
        ctx.textAlign   = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.glyph, 0, 0);
        ctx.restore();
      }
    }

    requestAnimationFrame(loop);
  }

  loop();
})();