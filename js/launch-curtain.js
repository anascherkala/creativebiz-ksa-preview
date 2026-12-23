/* ==========================================================================
   LAUNCH DAY CURTAIN  (temporary, home page only)

   After launch day: change  ENABLED = true  to  false. That is all.

   The curtain comes every time the home page is opened or refreshed.
   Only coming back from the Services or Contact page skips it.
   ========================================================================== */
(function () {
  'use strict';

  const ENABLED = true;
  const BUTTON_TEXT = 'Launch Website';

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!ENABLED || /[?&]nocurtain/.test(location.search)) return;
  // Skip only when the visitor comes back from our own Services or Contact page
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    const type = nav ? nav.type : 'navigate';
    const from = document.referrer ? new URL(document.referrer) : null;
    const inside = from && from.origin === location.origin && /\/(services|contact)(\.html)?$/.test(from.pathname);
    if (type === 'back_forward' || (inside && type !== 'reload')) return;
  } catch (_) {}

  /* ---------- 1. Build the layer above the website ---------- */
  const el = document.createElement('div');
  el.className = 'launch';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Creative Biz website launch');
  el.innerHTML =
    '<div class="launch__veil"></div>' +
    '<canvas class="launch__cloth" aria-hidden="true"></canvas>' +
    '<canvas class="launch__fx" aria-hidden="true"></canvas>' +
    '<div class="launch__seam"></div>' +
    '<p class="launch__sr">Creative Biz. The future just got a fresh page. Happy New Year 2027.</p>' +
    '<button type="button" class="launch__btn"><span></span>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>';
  root.appendChild(el);
  root.classList.add('launch-locked');
  if (document.body) document.body.inert = true;

  const cloth = el.querySelector('.launch__cloth');
  const fx = el.querySelector('.launch__fx');
  const btn = el.querySelector('.launch__btn');
  btn.firstChild.textContent = BUTTON_TEXT;

  /* ---------- 2. Poster artwork, laid out for this screen ---------- */
  const GOLD = '#e9b87a';
  let W = 0, H = 0, L = null, art = null, logo = null, artIsWide = null;
  const poster = document.createElement('canvas');

  const loadImg = (src) => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

  function layout() {
    W = el.clientWidth; H = el.clientHeight;
    const wide = W / H > 0.95;
    if (wide) {
      const u = Math.min(W / 1440, H / 810);
      const x = Math.max(24, W * 0.066);
      const top = H * 0.5 - 302 * u;
      L = {
        wide, x, u,
        logo: { x, y: top, w: 210 * u },
        head: { x, y: top + 132 * u, size: 74 * u, lead: 80 * u },
        year: { x: x + 3 * u, y: top + 440 * u, size: 21 * u, track: 9 * u, align: 'left' },
        hny: { x, y: top + 492 * u, size: 45 * u, align: 'left' },
        btn: { x, y: top + 532 * u, h: Math.max(50, 62 * u), f: Math.max(16, 20 * u), centre: false },
        sky: [[0.5, 0.17, 0.12], [0.63, 0.12, 0.15], [0.86, 0.15, 0.17], [0.94, 0.27, 0.09], [0.55, 0.3, 0.08], [0.36, 0.1, 0.09]]
      };
    } else {
      // scene is anchored to the bottom, so measure everything from there
      const s = W / 900;                             // poster units to screen
      const shift = Math.max(0, 385 * s - Math.max(168, H * 0.18));   // tablets: lower the scene, more sky
      const tower = H + shift - 1030 * s;                    // top of the tall tower
      const cEnd = H + shift - 385 * s;                      // bottom of the golden C
      const room = tower - H * 0.045;
      const size = Math.min(W * 0.098, room * 0.17);
      const lw = Math.min(W * 0.42, room * 0.62);
      const free = H - cEnd;
      const hnySize = Math.min(W * 0.077, free * 0.21);
      L = {
        wide, u: s, shift,
        logo: { x: (W - lw) / 2, y: H * 0.045, w: lw },
        head: { x: W * 0.13, y: Math.min(tower - size * 3.5, H * 0.045 + lw * 0.333 + (room - lw * 0.333 - size * 3.3) * 0.55), size, lead: size * 1.1 },
        year: { x: W / 2, y: cEnd + free * 0.39 - hnySize * 1.12, size: Math.min(16, W * 0.036) * Math.max(1, W / 480), track: W * 0.014, align: 'center' },
        hny: { x: W / 2, y: cEnd + free * 0.39, size: hnySize, align: 'center' },
        btn: { x: W / 2, y: cEnd + free * 0.51, h: Math.min(64, Math.max(50, free * 0.32)), f: 18, centre: true },
        sky: [[0.74, 0.3, 0.2], [0.8, 0.44, 0.11], [0.22, 0.47, 0.13], [0.62, 0.17, 0.12], [0.9, 0.2, 0.1]]
      };
    }
    const b = L.btn;
    btn.style.height = b.h + 'px';
    btn.style.minHeight = b.h + 'px';
    btn.style.fontSize = b.f + 'px';
    btn.style.top = b.y + 'px';
    btn.style.left = b.centre ? '0' : b.x + 'px';
    btn.style.right = b.centre ? '0' : 'auto';
    btn.style.margin = b.centre ? '0 auto' : '0';
    btn.style.width = b.centre ? 'max-content' : 'auto';
  }

  function paintPoster() {
    const q = Math.min(window.devicePixelRatio || 1, 2, 4096 / Math.max(W, H), 2880 / W);
    poster.width = Math.round(W * q);
    poster.height = Math.round(H * q);
    const c = poster.getContext('2d');
    c.setTransform(poster.width / W, 0, 0, poster.height / H, 0, 0);
    c.imageSmoothingQuality = 'high';
    const k = Math.max(W / art.width, H / art.height);
    const w = art.width * k, h = art.height * k;
    c.drawImage(art, L.wide ? W - w : (W - w) / 2, L.wide ? (H - h) * 0.72 : H + L.shift - h, w, h);

    if (L.wide) {                                     // calm the city behind the words
      const sh = c.createLinearGradient(0, 0, W * 0.52, 0);
      sh.addColorStop(0, 'rgba(1, 36, 33, 0.62)'); sh.addColorStop(0.6, 'rgba(1, 36, 33, 0.42)'); sh.addColorStop(1, 'rgba(1, 36, 33, 0)');
      c.fillStyle = sh; c.fillRect(0, 0, W * 0.52, H);
    }

    const lg = L.logo;
    c.drawImage(logo, lg.x, lg.y, lg.w, lg.w * logo.height / logo.width);

    c.textBaseline = 'alphabetic';
    c.shadowColor = 'rgba(0, 20, 18, 0.55)';
    c.shadowBlur = 22 * q;
    const hd = L.head;
    c.font = '300 ' + hd.size + 'px "Launch Poppins", Poppins, sans-serif';
    c.fillStyle = '#ffffff';
    c.fillText('The Future', hd.x, hd.y + hd.lead);
    c.fillText('Just Got', hd.x, hd.y + hd.lead * 2);
    c.fillStyle = GOLD;
    c.fillText('A Fresh Page', hd.x, hd.y + hd.lead * 3);

    const yr = L.year;
    c.font = '300 ' + yr.size + 'px "Launch Poppins", Poppins, sans-serif';
    const digits = '2027'.split('').map((d) => [d, c.measureText(d).width]);
    const total = digits.reduce((a, d) => a + d[1], 0) + yr.track * 3;
    let x = yr.align === 'center' ? yr.x - total / 2 : yr.x;
    digits.forEach((d) => { c.fillText(d[0], x, yr.y); x += d[1] + yr.track; });

    const hn = L.hny;
    c.font = 'italic 900 ' + hn.size + 'px "Launch Lato", Lato, sans-serif';
    const tw = c.measureText('HAPPY NEW YEAR').width;
    const x0 = hn.align === 'center' ? hn.x - tw / 2 : hn.x;
    const g = c.createLinearGradient(x0, 0, x0 + tw, 0);
    g.addColorStop(0, '#c98a4c'); g.addColorStop(0.35, '#ffd9a4'); g.addColorStop(0.7, '#eab273'); g.addColorStop(1, '#c78b50');
    c.fillStyle = g;
    c.fillText('HAPPY NEW YEAR', x0, hn.y);
    c.shadowBlur = 0;
  }

  /* ---------- 3. The cloth (WebGL, two halves of real folds) ---------- */
  const CLOTH = [
    'uniform float uT,uTime,uN,uHalf,uH;uniform vec3 uMouse;',
    'float ease(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}',
    // how far this height of the curtain has travelled: the rail leads, the hem follows
    'float open(float v){return ease((uT-.17*v*v)/.83);}',
    'float width(float p){return mix(1.,.15,p);}',
    'float slide(float v){return .34*ease((uT-.52-.1*v)/.38);}',
    'float swing(float v){return .05*v*v*sin(uT*15.-v*2.2)*smoothstep(.12,.4,uT)*(1.-uT*.6);}'
  ].join('\n');

  const VS = 'precision highp float;attribute vec2 a;uniform float uSide;varying vec2 vUv;varying vec3 vN;varying float vF,vP,vU;\n' + CLOTH + [
    'float th;',
    'vec3 pos(float u,float v){',
    ' float p=open(v),w=width(p),b=sin(3.14159*p);',
    ' float g=1.-pow(max(1.-u,0.),1.+.55*b);',
    ' th=6.28318*uN*u+.55*sin(v*2.3+u*4.+uTime*.35)*(1.-.5*p)+.5*sin(u*11.)+uTime*.22*(1.-p);',
    ' float A=(.0105+.31*sqrt(max(0.,1.-w*w))/uN)*(.78+.34*v);',
    ' float z=A*(sin(th)+.22*sin(2.*th+1.3+v));',
    ' float mx=uHalf+uSide*(uHalf-g*uHalf);',        // screen x of this point at rest
    ' vec2 d=(vec2(mx,(v*1.12-.06)*uH)-uMouse.xy)/(uHalf*.32);',
    ' z+=.03*uMouse.z*exp(-dot(d,d))*(1.-p);',
    ' float x=g*w-slide(v)+swing(v)*u;',
    ' x-=.32*A*sin(2.*th)*p;',
    ' return vec3(x*uHalf,(v*1.12-.06)*uH,z*uHalf);}',
    'void main(){',
    ' float u=a.x,v=a.y,e=.0025;',
    ' vec3 q=pos(u,v);vF=sin(th);',
    ' vec3 du=pos(u+e,v)-pos(u-e,v),dv=pos(u,v+.01)-pos(u,v-.01);',
    ' vec3 n=normalize(cross(du,dv));',
    ' vN=vec3(n.x*uSide*-1.,n.y,n.z);',
    ' vP=open(v);vU=u;',
    ' float sx=uSide<0.?q.x:2.*uHalf-q.x;',
    ' float ux=uSide<0.?u*.5:1.-u*.5;',
    ' vUv=vec2(ux,q.y/uH);',
    ' float k=1.+q.z/uHalf*.42*vP;',
    ' vec2 s=vec2(sx,q.y+uH*.012*vP*v*sin(th));',
    ' s=(s-vec2(uHalf,uH*.5))*k;',
    ' gl_Position=vec4(s.x/uHalf,-s.y/(uH*.5),-q.z/uHalf*.5,1.);}'
  ].join('\n');

  const FS = 'precision highp float;varying vec2 vUv;varying vec3 vN;varying float vF,vP,vU;uniform sampler2D uTex;\n' + CLOTH + [
    'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'void main(){',
    ' vec3 n=normalize(vN);if(n.z<0.)n=-n;',
    ' vec3 l=normalize(vec3(-.42,-.3,.86)),h=normalize(l+vec3(0.,0.,1.));',
    ' vec3 t=texture2D(uTex,vUv).rgb;',
    ' float dif=max(dot(n,l),0.)/.86;',
    ' float depth=mix(1.,.5+.5*smoothstep(-1.,.7,vF),.22+.6*vP);',
    ' vec3 c=t*(.22+.8*dif)*depth;',
    ' float sheen=pow(1.-n.z,1.6);',
    ' c+=vec3(.03,.17,.13)*sheen*(.35+.65*dif)*(.4+vP);',             // velvet edge light
    ' c+=vec3(1.,.82,.55)*pow(max(dot(n,h),0.),42.)*.075*vP;',         // satin highlight
    ' float px=(1.-vU)*uHalf;',
    ' float trim=smoothstep(0.,.12,vP)*(1.-smoothstep(9.,11.,px));',    // gold braid on the opening edge
    ' vec3 gold=vec3(.93,.70,.40)*(.35+.85*dif)*(.82+.18*sin(vUv.y*uH*.9+px*.9));',
    ' c=mix(c,gold,trim);',
    ' c*=1.-.5*exp(-px/2.2)*(1.-smoothstep(0.,.1,vP));',                // centre seam at rest
    ' c+=(hash(gl_FragCoord.xy)-.5)*.014;',
    ' gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  // soft shadow that the cloth throws on the website
  const SVS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*2.-1.,a.y);gl_Position=vec4(v.x,1.-2.*a.y,.9,1.);}';
  const SFS = 'precision highp float;varying vec2 v;\n' + CLOTH + [
    'void main(){float y=(v.y+.06)/1.12;float e=width(open(y))-slide(y)+swing(y);',
    ' float d=(1.-abs(v.x)-e)*uHalf;',
    ' float s=.62*exp(-max(d,0.)/(uHalf*.11))*smoothstep(0.,.08,uT);',
    ' gl_FragColor=vec4(0.,0.,0.,s);}'
  ].join('\n');

  let gl = null, prog, shadow, tex, grid, idx, nIdx;
  const US = 220, VSN = 48;

  function program(v, f) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach((s) => {
      const o = gl.createShader(s[0]);
      gl.shaderSource(o, s[1]);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    });
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    ['uT', 'uTime', 'uN', 'uHalf', 'uH', 'uMouse', 'uSide', 'uTex'].forEach((n) => { u[n] = gl.getUniformLocation(p, n); });
    return { p, u };
  }

  function initGL() {
    gl = cloth.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return false;
    try {
      prog = program(VS, FS);
      shadow = program(SVS, SFS);
    } catch (e) { console.warn('Launch curtain: simple mode', e); gl = null; return false; }
    const pts = [], ix = [];
    for (let j = 0; j <= VSN; j++) for (let i = 0; i <= US; i++) pts.push(i / US, j / VSN);
    for (let j = 0; j < VSN; j++) for (let i = 0; i < US; i++) {
      const k = j * (US + 1) + i;
      ix.push(k, k + 1, k + US + 1, k + 1, k + US + 2, k + US + 1);
    }
    nIdx = ix.length;
    grid = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, grid);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
    idx = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture();
    return true;
  }

  function uploadPoster() {
    if (!gl) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, poster);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]));
  }

  const mouse = { x: 0, y: 0, z: 0, on: 0 };
  function drawCloth(T, time) {
    gl.viewport(0, 0, cloth.width, cloth.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const set = (o) => {
      gl.useProgram(o.p);
      gl.uniform1f(o.u.uT, T);
      gl.uniform1f(o.u.uTime, time);
      gl.uniform1f(o.u.uN, Math.max(4, Math.min(9, Math.round(W / 170))));
      gl.uniform1f(o.u.uHalf, W / 2);
      gl.uniform1f(o.u.uH, H);
      gl.uniform3f(o.u.uMouse, mouse.x, mouse.y, mouse.z);
    };
    if (T > 0) {
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      set(shadow);
      gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.BLEND);
    }
    gl.enable(gl.DEPTH_TEST);
    set(prog);
    gl.uniform1i(prog.u.uTex, 0);
    [-1, 1].forEach((s) => {
      gl.uniform1f(prog.u.uSide, s);
      gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    });
  }

  /* ---------- 4. Fireworks ---------- */
  const fc = fx.getContext('2d');
  const TINT = [[255, 205, 130], [255, 224, 170], [120, 230, 130], [255, 190, 110]];
  let bursts = [], glitter = [], nextBurst = 0.4, zone = 0;

  function burst(x, y, r, tint) {
    const n = Math.round(46 + r * 0.32);
    const rays = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + Math.random() * 0.12;
      rays.push([Math.cos(a), Math.sin(a), 0.42 + Math.pow(Math.random(), 0.6) * 0.62, Math.random()]);
    }
    bursts.push({ x, y, r, t: -0.75, c: tint || TINT[Math.random() * TINT.length | 0], rays, life: 2.5 + Math.random() * 0.6 });
  }

  function drawFx(dt) {
    fc.clearRect(0, 0, W, H);
    fc.globalCompositeOperation = 'lighter';
    fc.lineCap = 'round';
    const lw = Math.max(0.9, Math.min(1.7, W / 900));
    bursts = bursts.filter((b) => (b.t += dt) < b.life);
    bursts.forEach((b) => {
      const col = b.c.join(',');
      if (b.t < 0) {                                  // rising spark
        const k = 1 + b.t / 0.75, y = b.y + (1 - k * (2 - k)) * H * 0.24;
        const g = fc.createLinearGradient(0, y, 0, y + 46);
        g.addColorStop(0, 'rgba(' + col + ',.95)'); g.addColorStop(1, 'rgba(' + col + ',0)');
        fc.strokeStyle = g; fc.lineWidth = lw * 1.3;
        fc.beginPath(); fc.moveTo(b.x, y); fc.lineTo(b.x, y + 46); fc.stroke();
        return;
      }
      const q = b.t / b.life, fade = Math.pow(1 - q, 1.5);
      const at = (t) => 1 - Math.exp(-3.3 * Math.max(0, t));
      const r1 = at(b.t), drop = b.r * 0.13 * b.t * b.t;
      if (b.t < 0.5) {                                // flash
        const f = fc.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 0.9);
        f.addColorStop(0, 'rgba(' + col + ',' + (0.5 * (1 - b.t * 2)) + ')'); f.addColorStop(1, 'rgba(' + col + ',0)');
        fc.fillStyle = f; fc.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      b.rays.forEach((p) => {
        const e = b.r * p[2], r0 = at(b.t - 0.45 - p[3] * 0.5);
        const x1 = b.x + p[0] * e * r1, y1 = b.y + p[1] * e * r1 + drop * p[2];
        const x0 = b.x + p[0] * e * r0, y0 = b.y + p[1] * e * r0 + drop * p[2] * 0.7;
        const tw = q > 0.35 ? 0.55 + 0.45 * Math.sin(b.t * 26 + p[3] * 40) : 1;
        fc.strokeStyle = 'rgba(' + col + ',' + (fade * 0.72 * tw).toFixed(3) + ')';
        fc.lineWidth = lw * (0.7 + p[3] * 0.5);
        fc.beginPath(); fc.moveTo(x0, y0); fc.lineTo(x1, y1); fc.stroke();
        fc.fillStyle = 'rgba(255,246,222,' + (fade * tw).toFixed(3) + ')';
        fc.fillRect(x1 - lw * 0.8, y1 - lw * 0.8, lw * 1.6, lw * 1.6);
      });
    });
    glitter = glitter.filter((g) => (g.t += dt) < g.life && g.y < H + 20);
    glitter.forEach((g) => {
      g.vy += 150 * dt; g.vx *= 1 - 0.9 * dt; g.vy *= 1 - 0.9 * dt;
      g.x += (g.vx + Math.sin(g.t * 3 + g.p) * 26) * dt; g.y += g.vy * dt;
      const a = Math.min(1, (g.life - g.t) / 1.2), f = Math.abs(Math.cos(g.t * g.s + g.p));
      fc.fillStyle = 'rgba(' + g.c.join(',') + ',' + (a * (0.35 + 0.65 * f)).toFixed(3) + ')';
      fc.save(); fc.translate(g.x, g.y); fc.rotate(g.p + g.t * 1.4); fc.fillRect(-g.z / 2, -g.z * f / 2, g.z, Math.max(1, g.z * f * 0.6)); fc.restore();
    });
  }

  /* ---------- 5. Run ---------- */
  const OPEN_SECONDS = 4.6, PARTY_SECONDS = 9;
  let running = true, last = 0, clock = 0, started = 0, freed = false, raf = 0;

  function frame(ms) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const now = ms / 1000, dt = Math.min(0.05, last ? now - last : 0.016);
    last = now; clock += dt;
    mouse.z += ((started ? 0 : mouse.on) - mouse.z) * Math.min(1, dt * 4);

    const since = started ? clock - started : 0;
    const T = Math.max(0, Math.min(1, (since - 0.62) / OPEN_SECONDS));
    if (started && since > 0.62) el.classList.add('is-opening');
    if (T < 1) drawCloth(T, clock); else if (cloth.style.display !== 'none') cloth.style.display = 'none';

    if (clock > nextBurst) {
      if (!started) {
        const z = L.sky[zone++ % L.sky.length];
        burst(z[0] * W + (Math.random() - 0.5) * W * 0.05, z[1] * H, z[2] * (L.wide ? H * 1.05 : W), zone % 4 === 3 ? TINT[2] : null);
        nextBurst = clock + 0.6 + Math.random() * 0.5;
      } else if (since > 1 && since < PARTY_SECONDS - 3.4) {
        burst((0.1 + Math.random() * 0.8) * W, (0.1 + Math.random() * 0.42) * H, Math.min(W * 0.3, H * 0.24) * (0.6 + Math.random() * 0.6));
        nextBurst = clock + 0.24 + Math.random() * 0.26;
      }
    }
    drawFx(dt);

    if (started && T > 0.72 && !freed) release();
    if (started && since > PARTY_SECONDS) finish();
  }

  function release() {                                // website becomes usable
    freed = true;
    el.classList.add('is-open');
    el.removeAttribute('aria-modal');
    root.classList.remove('launch-locked');
    document.body.inert = false;
  }

  function finish() {
    running = false;
    cancelAnimationFrame(raf);
    if (!freed) release();
    const x = gl && gl.getExtension('WEBGL_lose_context');
    if (x) x.loseContext();
    el.remove();
    window.dispatchEvent(new Event('launch:done'));
  }

  function launch() {
    if (started || !el.classList.contains('is-ready')) return;
    started = clock || 0.001;
    if (!location.hash) window.scrollTo(0, 0);
    if (!gl || reduced) {
      el.classList.add('launch--simple', 'is-opening');
      release();
      setTimeout(finish, 900);
      return;
    }
    el.classList.add('is-starting');
    nextBurst = clock + 0.9;
    const b = btn.getBoundingClientRect();
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * 6.283, v = 90 + Math.random() * 330;
      glitter.push({ x: b.left + Math.random() * b.width, y: b.top + b.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, life: 2.4 + Math.random() * 1.6, z: 4 + Math.random() * 5, s: 5 + Math.random() * 7, p: Math.random() * 6, c: TINT[Math.random() * 4 | 0] });
    }
    for (let i = 0; i < 90; i++) {
      glitter.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.9, vx: 0, vy: 90, t: 0, life: 7.5, z: 4 + Math.random() * 6, s: 4 + Math.random() * 6, p: Math.random() * 6, c: TINT[Math.random() * 4 | 0] });
    }
  }

  async function prepare() {
    layout();
    if (artIsWide !== L.wide) {
      art = await loadImg(L.wide ? 'images/launch-desktop.jpg' : 'images/launch-mobile.jpg');
      artIsWide = L.wide;
    }
    const d = Math.min(window.devicePixelRatio || 1, 2, 2880 / W);
    cloth.width = Math.round(W * d); cloth.height = Math.round(H * d);
    const e = Math.min(window.devicePixelRatio || 1, 1.5);
    fx.width = Math.round(W * e); fx.height = Math.round(H * e);
    fc.setTransform(fx.width / W, 0, 0, fx.height / H, 0, 0);
    paintPoster();
    uploadPoster();
    if (gl) drawCloth(0, clock);
    else { const c = cloth.getContext('2d'); if (c) c.drawImage(poster, 0, 0, cloth.width, cloth.height); }
  }

  let timer = 0;
  window.addEventListener('resize', () => {
    if (!running || started) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (running && !started) prepare(); }, 160);
  });
  el.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = 1; });
  el.addEventListener('pointerleave', () => { mouse.on = 0; });
  btn.addEventListener('click', launch);
  el.addEventListener('keydown', (e) => {             // Enter or Space also launches
    if (e.target !== btn && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); launch(); }
  });

  (async () => {
    try {
      const fonts = Promise.all(['300 40px "Launch Poppins"', '600 18px "Launch Poppins"', 'italic 900 40px "Launch Lato"'].map((f) => document.fonts.load(f, 'A2')));
      logo = await loadImg('images/launch-logo.png');
      await Promise.race([fonts, new Promise((r) => setTimeout(r, 4000))]);
      initGL();
      await prepare();
    } catch (e) {                                     // never block the website
      console.warn('Launch curtain skipped', e);
      finish();
      return;
    }
    el.classList.add('is-ready');
    el.tabIndex = -1;
    el.style.outline = 'none';
    el.focus({ preventScroll: true });
    if (gl && !reduced) raf = requestAnimationFrame(frame);
  })();
})();
