/* ==========================================================
   CRaWL — NEW YEAR 2027 SCENE
   File: assets/js/new-year.js
   ----------------------------------------------------------
   Shows above the home page hero on 1 January 2027 only
   (India time). At midnight IST it removes itself, and on any
   other date this file does nothing at all.

   The scene: "2026" is written in water drops over a dark
   Himalayan river. The drops fall, the river ripples, and the
   same water rises again as "2027" while the first sun of the
   year climbs from behind the ridge and becomes its zero.

   Load with one line, directly after <main id="main">:
     script src="assets/js/new-year.js"

   Preview on any date:  index.html?newyear=1
   To remove: delete that one line (and this file).
   No libraries. Nothing else on the site is changed.
   ========================================================== */
(function () {
  "use strict";

  var SHOW_ON = "2027-01-01";
  var preview = /[?&]newyear=1\b/.test(location.search) || window.CRAWL_NY_PREVIEW;

  /* India is UTC+5:30 all year, so no time-zone library is needed */
  function istDate() {
    return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  }
  if (!preview && istDate() !== SHOW_ON) return;
  if (document.getElementById("newYear")) return;

  var me = document.currentScript;
  var hero = document.querySelector(".hero");
  if (!hero && !(me && me.parentNode)) return;

  /* ---------------------------------------------------- style */
  var css = document.createElement("style");
  css.textContent = [
    ".ny{position:relative;overflow:hidden;isolation:isolate;color:#fff;",
    "  height:clamp(430px,68vh,660px);background:#215C87;cursor:pointer;",
    "  -webkit-tap-highlight-color:transparent}",
    ".ny canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
    /* same left-hand shade as the hero below, so the two waters join up */
    ".ny::after{content:'';position:absolute;left:0;right:0;bottom:0;height:34%;pointer-events:none;",
    "  background:linear-gradient(90deg,rgba(3,17,36,.72) 0%,rgba(4,22,44,.46) 47%,rgba(6,30,58,.12) 100%);",
    "  -webkit-mask-image:linear-gradient(transparent,#000 90%);mask-image:linear-gradient(transparent,#000 90%)}",
    ".ny-in{position:relative;z-index:1;height:100%;display:flex;flex-direction:column;",
    "  justify-content:center;padding-bottom:9vh;pointer-events:none}",
    ".ny-in h2{font-family:var(--font-display,inherit);font-weight:700;color:#fff;",
    "  font-size:clamp(38px,5.2vw,74px);line-height:1.06;letter-spacing:-.02em;margin:0;",
    "  text-shadow:0 2px 26px rgba(4,18,40,.55)}",
    ".ny-in p{margin:18px 0 0;max-width:25em;font-size:clamp(16.5px,1.35vw,20px);line-height:1.5;",
    "  color:#E6F0F9;text-shadow:0 1px 14px rgba(4,18,40,.7)}",
    ".ny-in>*{animation:nyUp 1.1s cubic-bezier(.2,.7,.2,1) both}",
    ".ny-in p{animation-delay:.18s}",
    "@keyframes nyUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}",
    "@media(max-width:820px){",
    "  .ny{height:clamp(470px,74vh,600px)}",
    "  .ny-in{justify-content:flex-end;padding-bottom:44px}",
    "  .ny-in p{margin-top:10px}}",
    "@media(prefers-reduced-motion:reduce){.ny{cursor:default}.ny-in>*{animation:none}}",
    "@media print{.ny{display:none}}"
  ].join("\n");
  document.head.appendChild(css);

  /* --------------------------------------------------- markup */
  var box = document.createElement("section");
  box.className = "ny";
  box.id = "newYear";
  box.setAttribute("aria-label", "Happy New Year 2027");
  box.innerHTML =
    '<canvas aria-hidden="true"></canvas>' +
    '<div class="wrap ny-in">' +
      "<h2>Happy<br>New Year</h2>" +
      "<p>Warm wishes for 2027 from all of us at the Climate Research and Water Lab, IIT&nbsp;Roorkee.</p>" +
    "</div>";
  if (hero) hero.parentNode.insertBefore(box, hero);
  else me.parentNode.insertBefore(box, me.nextSibling);

  var cv = box.querySelector("canvas");
  var g = cv.getContext("2d");
  if (!g) return;

  var still = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------- layout */
  var W, H, D, HZ, R, CX, CY, small;      /* size, dpr, horizon, sun/zero */
  var drops = [], stars = [], ridges = [], rings = [], sparks = [], rockets = [];

  /* repeatable random numbers, so the mountains are the same for everyone */
  function rng(s) {
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function mix(a, b, t) {
    return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * t) + "," +
      Math.round(a[1] + (b[1] - a[1]) * t) + "," +
      Math.round(a[2] + (b[2] - a[2]) * t) + ")";
  }

  function size() {
    W = box.clientWidth; H = box.clientHeight;
    D = Math.min(window.devicePixelRatio || 1, 1.75);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    small = W <= 820;
    HZ = Math.round(H * (small ? 0.56 : 0.66));
    R = small ? Math.min(W * 0.118, H * 0.12) : Math.min(W * 0.066, H * 0.165);
    /* CX is the centre of the zero; the four digits are centred on mid */
    var mid = small ? W / 2 : Math.min(W * 0.715, W / 2 + 330);
    CX = mid - R * 0.97;
    CY = small ? H * 0.25 : H * 0.33;
    ridge(); sky(); letters();
  }

  function sky() {
    var r = rng(77), n = small ? 60 : 130;
    stars = [];
    for (var i = 0; i < n; i++)
      stars.push({ x: r() * W, y: r() * HZ * 0.8, s: 0.5 + r() * 1.1, p: r() * 6.28 });
  }

  /* three ridgelines by midpoint displacement: far, middle, near */
  function ridge() {
    ridges = [[4242, 0.30, 0.155], [911, 0.20, 0.10], [3307, 0.10, 0.055]].map(function (q) {
      var r = rng(q[0]), pts = [0.5, 0.85, 0.45, 0.95, 0.6], amp = 0.34;
      for (var k = 0; k < 6; k++) {
        var out = [];
        for (var i = 0; i < pts.length - 1; i++) {
          out.push(pts[i], (pts[i] + pts[i + 1]) / 2 + (r() - 0.5) * amp);
        }
        out.push(pts[pts.length - 1]);
        pts = out; amp *= 0.54;
      }
      return pts.map(function (v) { return HZ - H * (q[1] * v * 0.72 + q[2] * 0.15); });
    });
  }

  /* sample a digit into points, in units of pixels around (x, CY) */
  function digit(ch, x, n, r) {
    var s = Math.ceil(R * 3), c = document.createElement("canvas");
    c.width = c.height = s;
    var k = c.getContext("2d");
    k.fillStyle = "#fff"; k.textAlign = "center"; k.textBaseline = "alphabetic";
    k.font = "700 100px Sora,'Source Sans 3',Arial,sans-serif";
    var m = k.measureText(ch), h = m.actualBoundingBoxAscent || 72;
    var px = 100 * (2 * R) / h;
    k.font = "700 " + px + "px Sora,'Source Sans 3',Arial,sans-serif";
    k.fillText(ch, s / 2, s / 2 + R);
    var d = k.getImageData(0, 0, s, s).data, pts = [], guard = 0;
    while (pts.length < n && guard++ < n * 60) {
      var i = Math.floor(r() * s), j = Math.floor(r() * s);
      if (d[(j * s + i) * 4 + 3] > 140) pts.push([x + i - s / 2, CY + j - s / 2]);
    }
    return pts;
  }
  function ringPts(x, n, r) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = r() * 6.283, q = R * (0.79 + 0.21 * r());
      pts.push([x + Math.cos(a) * q, CY + Math.sin(a) * q]);
    }
    return pts;
  }

  function letters() {
    var r = rng(2027), n = small ? 210 : 440;
    var x = [CX - R * 2.12, CX, CX + R * 2.12, CX + R * 4.06];
    var a = digit("2", x[0], n, r), z = ringPts(x[1], n, r),
        b = digit("2", x[2], n, r), six = digit("6", x[3], n, r), sev = digit("7", x[3], n, r);
    var from = a.concat(z, b, six), to = a.concat(z, b, sev);
    var wide = H - HZ;
    drops = from.map(function (p, i) {
      var q = to[i] || p;
      return {
        x0: p[0], y0: p[1], x1: q[0], y1: q[1],
        wx: p[0] + (r() - 0.5) * R * 1.5,          /* where it meets the water */
        wy: HZ + wide * (0.06 + 0.5 * r() * r()),
        t0: 1.5 + r() * 1.25 + (1 - (p[1] - CY + R) / (2 * R)) * 0.5,
        t1: 3.5 + r() * 1.3,
        s: (small ? 0.9 : 1.15) + r() * (small ? 0.9 : 1.25),
        p: r() * 6.28, hit: false, c: i % 5
      };
    });
  }

  /* -------------------------------------------------- fireworks */
  var TINT = ["#FFE2A8", "#9FDCFF", "#FFFFFF", "#FFC07A", "#BFE9FF"];

  function launch(x, y) {
    if (rockets.length > 5) return;
    rockets.push({ x: x, y: HZ - 4, x0: x, ty: y, t: 0, c: TINT[Math.floor(Math.random() * TINT.length)] });
  }
  function burst(k) {
    var n = small ? 46 : 76, v = (small ? 62 : 92) * (0.8 + Math.random() * 0.45);
    for (var i = 0; i < n; i++) {
      var a = i / n * 6.283 + Math.random() * 0.1, q = v * (i % 3 ? 1 : 0.58) * (0.9 + Math.random() * 0.2);
      sparks.push({ x: k.x, y: k.ty, vx: Math.cos(a) * q, vy: Math.sin(a) * q,
        t: 0, life: 1.7 + Math.random() * 0.9, c: i % 3 ? k.c : "#FFFFFF" });
    }
  }
  function ringAt(x, y, s) {
    if (rings.length < 90) rings.push({ x: x, y: y, t: 0, s: s || 1 });
  }

  /* ------------------------------------------------------- draw */
  function dot(x, y, s) { g.moveTo(x + s, y); g.arc(x, y, s, 0, 6.283); }

  function paint(T, dt) {
    var dawn = ease((T - 3.1) / 4.6), up = ease((T - 3.3) / 3.6), i, d;
    g.setTransform(D, 0, 0, D, 0, 0);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;

    /* sky: deep night to blue hour */
    var s = g.createLinearGradient(0, 0, 0, HZ);
    s.addColorStop(0, mix([4, 15, 36], [10, 38, 80], dawn));
    s.addColorStop(0.55, mix([8, 32, 66], [38, 92, 145], dawn));
    s.addColorStop(1, mix([18, 58, 98], [240, 176, 122], dawn));
    g.fillStyle = s; g.fillRect(0, 0, W, HZ + 1);

    /* stars */
    g.fillStyle = "#fff";
    for (i = 0; i < stars.length; i++) {
      d = stars[i];
      g.globalAlpha = (0.35 + 0.35 * Math.sin(T * 1.3 + d.p)) * (1 - dawn * 0.8);
      g.fillRect(d.x, d.y, d.s, d.s);
    }
    g.globalAlpha = 1;

    /* the sun: from behind the ridge up into the zero */
    var sy = HZ - R * 0.2 + (CY - HZ + R * 0.2) * up, sr = R * 0.7;
    if (up > 0) {
      g.globalCompositeOperation = "lighter";
      var gr = g.createRadialGradient(CX, sy, sr * 0.5, CX, sy, R * 5.2);
      gr.addColorStop(0, "rgba(255,190,110," + 0.62 * up + ")");
      gr.addColorStop(0.3, "rgba(255,150,80," + 0.22 * up + ")");
      gr.addColorStop(1, "rgba(255,140,80,0)");
      g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
      g.globalCompositeOperation = "source-over";
      var sd = g.createRadialGradient(CX - sr * 0.2, sy - sr * 0.25, 0, CX, sy, sr);
      sd.addColorStop(0, "#FFF8E2"); sd.addColorStop(0.6, "#FFDD94"); sd.addColorStop(1, "#FFB65C");
      g.globalAlpha = clamp(up * 5);
      g.fillStyle = sd; g.beginPath(); dot(CX, sy, sr); g.fill();
      g.globalAlpha = 1;
    }

    /* fireworks go off behind the mountains' edge, in front of the sky */
    g.globalCompositeOperation = "lighter";
    for (i = rockets.length - 1; i >= 0; i--) {
      d = rockets[i]; d.t += dt / 0.85;
      if (d.t >= 1) { burst(d); rockets.splice(i, 1); continue; }
      var e = 1 - (1 - d.t) * (1 - d.t), ry = HZ + (d.ty - HZ) * e;
      var tr = g.createLinearGradient(0, ry, 0, ry + 34);
      tr.addColorStop(0, d.c); tr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = tr; g.fillRect(d.x - 0.9, ry, 1.8, 34);
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      d = sparks[i]; d.t += dt;
      if (d.t > d.life) { sparks.splice(i, 1); continue; }
      var drag = Math.pow(0.22, dt);
      d.vx *= drag; d.vy = d.vy * drag + 34 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt;
      g.globalAlpha = Math.pow(1 - d.t / d.life, 1.3);
      g.strokeStyle = d.c; g.lineWidth = 1.7; g.lineCap = "round";
      g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.vx * 0.1, d.y - d.vy * 0.1 - 0.5); g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";

    /* ridges, far to near */
    var far = [[20, 56, 96], [12, 42, 78], [6, 27, 56]], lit = [[104, 124, 158], [50, 84, 126], [17, 52, 90]];
    for (var k = 0; k < 3; k++) {
      var p = ridges[k], st = W / (p.length - 1);
      g.fillStyle = mix(far[k], lit[k], dawn);
      g.beginPath(); g.moveTo(0, HZ + 1);
      for (i = 0; i < p.length; i++) g.lineTo(i * st, p[i]);
      g.lineTo(W, HZ + 1); g.closePath(); g.fill();
    }

    /* drops, airborne or holding a digit */
    var wet = [];
    for (var c = 0; c < 5; c++) {
      g.fillStyle = ["#FFFFFF", "#D8F0FF", "#A9DEFF", "#FFFFFF", "#FFE9C4"][c];
      g.beginPath();
      for (i = c; i < drops.length; i += 5) {
        d = drops[i];
        var x, y, q;
        if (T < d.t0) { x = d.x0; y = d.y0; }
        else if (T < d.t1) {
          q = (T - d.t0) / 0.72;
          if (q >= 1) {
            if (!d.hit) { d.hit = true; if (i % 7 === 0) ringAt(d.wx, d.wy, 0.7 + (i % 4) * 0.22); }
            continue;
          }
          x = d.x0 + (d.wx - d.x0) * q; y = d.y0 + (d.wy - d.y0) * q * q;
          if (y > HZ) { wet.push(x, y, d.s); continue; }
        } else {
          q = (T - d.t1) / 1.7; var e2 = 1 - Math.pow(1 - clamp(q), 3);
          x = d.wx + (d.x1 - d.wx) * e2 + Math.sin(clamp(q) * 3.14) * R * 0.5 * Math.sin(d.p);
          y = d.wy + (d.y1 - d.wy) * e2;
          if (y > HZ) { wet.push(x, y, d.s); continue; }
        }
        dot(x + Math.sin(T * 1.1 + d.p) * 0.7, y + Math.cos(T * 1.4 + d.p) * 0.8,
            d.s * (0.86 + 0.2 * Math.sin(T * 2.1 + d.p * 3)));
      }
      g.fill();
    }

    /* the river: the sky above, mirrored, squeezed and rippled */
    var wh = H - HZ, step = 3, sq = HZ / wh * 0.94;
    g.fillStyle = mix([8, 32, 62], [33, 92, 135], dawn); g.fillRect(0, HZ, W, wh);
    for (var yy = 0; yy < wh; yy += step) {
      var f = yy / wh, src = HZ - yy * sq - step * sq;
      if (src < 0) src = 0;
      var off = (Math.sin(yy * 0.42 - T * 2.3) * 1.6 + Math.sin(yy * 0.13 + T * 1.2) * 3.4) * (0.35 + f * 2.1);
      g.globalAlpha = 0.84 - f * 0.34;
      g.drawImage(cv, 0, Math.floor(src * D), cv.width, Math.max(1, Math.ceil(step * sq * D)),
        off - 12, HZ + yy, W + 24, step + 0.6);
    }
    g.globalAlpha = 1;

    /* settle into #215C87, the top colour of the hero below */
    var w = g.createLinearGradient(0, HZ, 0, H);
    w.addColorStop(0, "rgba(10,38,74,.10)"); w.addColorStop(0.45, "rgba(20,66,106,.36)");
    w.addColorStop(1, "rgba(33,92,135,1)");
    g.fillStyle = w; g.fillRect(0, HZ, W, wh);

    /* ripple rings and drops below the waterline */
    g.lineWidth = 1.1;
    for (i = rings.length - 1; i >= 0; i--) {
      d = rings[i]; d.t += dt;
      var life = 2.1, o = d.t / life;
      if (o >= 1) { rings.splice(i, 1); continue; }
      var near = 0.45 + (d.y - HZ) / wh * 1.2, rr = (6 + 62 * Math.sqrt(o)) * d.s * near;
      g.strokeStyle = "rgba(226,243,255," + 0.55 * (1 - o) * (1 - o) + ")";
      g.beginPath(); g.ellipse(d.x, d.y, rr, rr * 0.24, 0, 0, 6.283); g.stroke();
      if (o > 0.12) { g.beginPath(); g.ellipse(d.x, d.y, rr * 0.55, rr * 0.13, 0, 0, 6.283); g.stroke(); }
    }
    g.fillStyle = "#E4F4FF"; g.beginPath();
    for (i = 0; i < wet.length; i += 3) dot(wet[i], wet[i + 1], wet[i + 2]);
    g.fill();

    /* keep the greeting readable without boxing it */
    var tx = small ? g.createLinearGradient(0, H * 0.5, 0, H) : g.createLinearGradient(0, 0, W * 0.56, 0);
    tx.addColorStop(0, small ? "rgba(5,22,48,0)" : "rgba(5,22,48,.56)");
    if (small) tx.addColorStop(0.55, "rgba(5,22,48,.46)");
    tx.addColorStop(1, "rgba(5,22,48,0)");
    g.fillStyle = tx; g.fillRect(0, 0, W, H);
  }

  /* ------------------------------------------------------- loop */
  var T = 0, last = 0, raf = 0, seen = true, nextFire = 0.5, nextDrip = 9, over = false;

  function auto() {
    if (T > nextFire) {
      var left = Math.random() < 0.5;
      var fx = W * (left ? 0.08 + Math.random() * 0.36 : 0.5 + Math.random() * 0.46);
      if (Math.abs(fx - CX) < R * 1.5) fx = CX + R * (left ? -1.6 : 1.6);   /* keep clear of the sun */
      launch(fx, HZ * (0.13 + Math.random() * 0.3));
      nextFire = T + (T < 9 ? 0.75 + Math.random() * 0.7 : 1.9 + Math.random() * 2.2);
    }
    if (T > nextDrip) {
      ringAt(CX + R * (Math.random() * 6.4 - 3), HZ + (H - HZ) * (0.12 + Math.random() * 0.5), 0.9);
      nextDrip = T + 0.9 + Math.random() * 1.3;
    }
  }
  function frame(now) {
    raf = 0;
    if (over) return;
    var dt = Math.min((now - last) / 1000, 0.12); last = now;
    T += dt; auto(); paint(T, dt); wake();
  }
  function wake() {
    if (!raf && seen && !document.hidden && !still && !over) raf = requestAnimationFrame(frame);
  }
  function start() { last = performance.now(); wake(); }

  size();
  paint(still ? 60 : 0, 0);
  if (!still) start();

  /* the digits are sampled from the site's own display font once it is in */
  if (document.fonts && document.fonts.load) {
    document.fonts.load("700 100px Sora", "267").then(function () {
      if (T < 1.4 || still) { letters(); if (still) paint(60, 0); }
    }, function () {});
  }

  var rz;
  window.addEventListener("resize", function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      if (over || (box.clientWidth === W && box.clientHeight === H)) return;
      size(); sparks = []; rockets = []; rings = []; paint(still ? 60 : T, 0);
    }, 120);
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      seen = e[e.length - 1].isIntersecting; if (seen) start();
    }).observe(box);
  }

  /* click or tap the sky to send up a firework; the river, to ripple it */
  box.addEventListener("click", function (e) {
    if (still) return;
    var b = box.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (y < HZ * 0.9) launch(x, y); else ringAt(x, Math.max(y, HZ + 6), 1.5);
  });

  /* a page left open past midnight IST tidies itself up */
  if (!preview) {
    var clock = setInterval(function () {
      if (istDate() === SHOW_ON) return;
      over = true; clearInterval(clock); box.remove(); css.remove();
    }, 30000);
  }
})();
