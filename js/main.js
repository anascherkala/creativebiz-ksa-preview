/* ==========================================================================
   CREATIVE BIZ KSA — ZERO-DEPENDENCY FUTURISTIC INTERACTIVE ENGINE (V2)
   Neon Scroll Progress Bar | Full-Page 3D Particle Network | Hero Geodesic
   3D Magnetic Card Tilt | Laser-Spine Timeline | Staggered Scroll Reveals
   ========================================================================== */

(function () {
  'use strict';

  /* 0. HYDRATE OFFICIAL COMPANY DATA FROM js/site-data.js */
  const data = window.CREATIVE_BIZ_DATA || {};
  if (data.phone1) {
    const clean1 = data.phone1.replace(/\s+/g, '');
    document.querySelectorAll('[data-phone-link="1"]').forEach((el) => el.setAttribute('href', 'tel:' + clean1));
    document.querySelectorAll('[data-phone-text="1"]').forEach((el) => { el.textContent = data.phone1; });
  }
  if (data.phone2) {
    const clean2 = data.phone2.replace(/\s+/g, '');
    document.querySelectorAll('[data-phone-link="2"]').forEach((el) => el.setAttribute('href', 'tel:' + clean2));
    document.querySelectorAll('[data-phone-text="2"]').forEach((el) => { el.textContent = data.phone2; });
  }
  if (data.email) {
    document.querySelectorAll('[data-email-link]').forEach((el) => el.setAttribute('href', 'mailto:' + data.email));
    document.querySelectorAll('[data-email-text]').forEach((el) => { el.textContent = data.email; });
  }
  if (data.socials) {
    Object.keys(data.socials).forEach((key) => {
      const url = data.socials[key];
      if (!url) return;
      document.querySelectorAll('[data-social="' + key + '"]').forEach((el) => el.setAttribute('href', url));
    });
  }
  if (data.maps) {
    document.querySelectorAll('[data-map="jeddah"]').forEach((el) => { if (data.maps.jeddah) el.setAttribute('src', data.maps.jeddah); });
    document.querySelectorAll('[data-map="dammam"]').forEach((el) => { if (data.maps.dammam) el.setAttribute('src', data.maps.dammam); });
  }

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = Math.max(2027, new Date().getFullYear()); });

  /* Endless review strip: each review is written once in the page, the copy is made here */
  document.querySelectorAll('.marquee-track').forEach((track) => {
    Array.from(track.children).forEach((card) => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    });
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. INJECT SCROLLING NEON PROGRESS BAR RIGHT BELOW NAVBAR */
  const neonTrack = document.createElement('div');
  neonTrack.className = 'scroll-neon-track';
  const neonBar = document.createElement('div');
  neonBar.className = 'scroll-neon-bar';
  neonTrack.appendChild(neonBar);
  document.body.appendChild(neonTrack);

  /* 2. NAVBAR SCROLL STATE, NEON BAR & LASER-SPINE TIMELINE PROGRESS */
  const navbar = document.querySelector('.navbar');
  const roadmapGrids = Array.from(document.querySelectorAll('.roadmap-grid'));
  const laserFills = roadmapGrids.map((grid) => {
    const fill = document.createElement('div');
    fill.className = 'roadmap-laser-fill';
    grid.prepend(fill);
    return { grid: grid, fill: fill, steps: Array.from(grid.querySelectorAll('.roadmap-step')) };
  });

  const handleScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    neonBar.style.width = pct.toFixed(2) + '%';

    if (navbar) navbar.classList.toggle('scrolled', scrollTop > 24);

    // Update glowing laser spine inside each 9-step timeline
    const triggerY = window.innerHeight * 0.62;
    laserFills.forEach((item) => {
      const rect = item.grid.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (triggerY - rect.top) / rect.height));
      item.fill.style.height = (progress * 100).toFixed(1) + '%';
      item.steps.forEach((step) => {
        const sRect = step.getBoundingClientRect();
        step.classList.toggle('is-lit', sRect.top < triggerY + 40);
      });
    });
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* 3. MOBILE DRAWER */
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  const mobileClose = document.querySelector('.mobile-drawer__close');
  if (mobileBtn && mobileDrawer) {
    const toggleDrawer = (open) => {
      mobileDrawer.classList.toggle('open', open);
      document.body.classList.toggle('no-scroll', open);
    };
    mobileBtn.addEventListener('click', () => toggleDrawer(true));
    if (mobileClose) mobileClose.addEventListener('click', () => toggleDrawer(false));
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(false));
    });
  }

  /* 4. LIVE KSA CLOCK (Asia/Riyadh) */
  const ksaClockEls = document.querySelectorAll('[data-ksa-clock]');
  const updateKsaClock = () => {
    try {
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Riyadh',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      const timeStr = fmt.format(new Date());
      ksaClockEls.forEach((el) => { el.textContent = 'KSA ' + timeStr; });
    } catch (_) {}
  };
  updateKsaClock();
  setInterval(updateKsaClock, 30000);

  /* 5. CURSOR SPOTLIGHT + 3D MAGNETIC TILT ON GLASS CARDS */
  document.querySelectorAll('.glass-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', x + 'px');
      card.style.setProperty('--mouse-y', y + 'px');

      if (!reduced && window.innerWidth > 900) {
        const rotateY = ((x / rect.width) - 0.5) * 7;
        const rotateX = ((y / rect.height) - 0.5) * -7;
        card.style.transform = 'perspective(900px) rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) translateY(-6px)';
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* 6. 3D PROUD PARTNER DECK SWITCHER */
  const partnerDeck = document.querySelector('.partner-deck');
  if (partnerDeck) {
    const cards = Array.from(partnerDeck.querySelectorAll('.partner-card'));
    const prevBtn = document.querySelector('[data-partner-prev]');
    const nextBtn = document.querySelector('[data-partner-next]');
    const counterEl = document.querySelector('[data-partner-counter]');
    let activeIndex = 0;
    let autoTimer = null;

    const renderDeck = () => {
      const total = cards.length;
      cards.forEach((card, i) => {
        card.setAttribute('data-pos', String((i - activeIndex + total) % total));
      });
      if (counterEl) counterEl.textContent = '0' + (activeIndex + 1) + ' / 0' + total;
    };

    const nextCard = () => { activeIndex = (activeIndex + 1) % cards.length; renderDeck(); };
    const prevCard = () => { activeIndex = (activeIndex - 1 + cards.length) % cards.length; renderDeck(); };
    const resetAuto = () => {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = setInterval(nextCard, 5200);
    };

    if (nextBtn) nextBtn.addEventListener('click', () => { nextCard(); resetAuto(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevCard(); resetAuto(); });
    cards.forEach((card) => card.addEventListener('click', () => { nextCard(); resetAuto(); }));

    renderDeck();
    resetAuto();
  }

  /* 7. YOUTUBE CINEMA MODAL */
  const videoModal = document.getElementById('video-modal');
  const videoFrame = document.getElementById('video-modal-frame');
  const videoTriggers = document.querySelectorAll('[data-open-video]');
  const videoClose = document.querySelector('[data-close-video]');

  if (videoModal && videoFrame) {
    const openVideo = () => {
      if (data.videoEmbed) videoFrame.setAttribute('src', data.videoEmbed);
      videoModal.classList.add('open');
      document.body.classList.add('no-scroll');
    };
    const closeVideo = () => {
      videoModal.classList.remove('open');
      document.body.classList.remove('no-scroll');
      videoFrame.setAttribute('src', '');
    };
    videoTriggers.forEach((btn) => btn.addEventListener('click', (e) => { e.preventDefault(); openVideo(); }));
    if (videoClose) videoClose.addEventListener('click', closeVideo);
    videoModal.addEventListener('click', (e) => { if (e.target === videoModal) closeVideo(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && videoModal.classList.contains('open')) closeVideo();
    });
  }

  /* 8. SEARCHABLE FAQ ACCORDION */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    if (!trigger || !panel) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      item.classList.toggle('open', !isOpen);
      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = !isOpen ? (panel.scrollHeight + 12) + 'px' : '0px';
    });
  });

  const faqSearch = document.getElementById('faq-search');
  if (faqSearch && faqItems.length) {
    faqSearch.addEventListener('input', () => {
      const q = faqSearch.value.trim().toLowerCase();
      faqItems.forEach((item) => {
        item.style.display = !q || item.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }

  /* 9. CONSULTATION FORM HANDLER */
  document.querySelectorAll('[data-consultation-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const get = (k) => String(fd.get(k) || '').trim();
      const name = (get('first_name') + ' ' + get('last_name')).trim();
      const lines = [
        'Hello Creative Biz, I would like a free consultation.',
        '',
        'Name: ' + name,
        'Email: ' + get('email'),
        'Service: ' + get('service'),
      ];
      if (get('message')) lines.push('Message: ' + get('message'));
      const number = String(data.phone1 || '+966532969536').replace(/\D/g, '');
      const url = 'https://wa.me/' + number + '?text=' + encodeURIComponent(lines.join('\n'));

      // Never say "received": the visitor still has to press Send in WhatsApp
      const feedback = form.querySelector('.form-feedback');
      if (feedback) {
        feedback.textContent = 'WhatsApp is opening with your details. Please press Send there to reach us. ';
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'Not opened? Tap here.';
        link.style.textDecoration = 'underline';
        feedback.appendChild(link);
        feedback.classList.add('show', 'form-feedback--success');
      }
      window.open(url, '_blank', 'noopener');
    });
  });

  /* 10. STAGGERED SCROLL REVEALS + ANIMATED KPI COUNTERS */
  if (!reduced && 'IntersectionObserver' in window) {
    const revealEls = Array.from(document.querySelectorAll('.reveal-up'));
    revealEls.forEach((el, idx) => {
      const siblingIndex = Array.from(el.parentElement ? el.parentElement.children : []).indexOf(el);
      const delay = Math.min(siblingIndex * 75, 360);
      el.style.opacity = '0';
      el.style.transform = 'translateY(32px) scale(0.985)';
      el.style.transition =
        'opacity 0.75s cubic-bezier(0.22,1,0.36,1) ' + delay + 'ms, ' +
        'transform 0.75s cubic-bezier(0.22,1,0.36,1) ' + delay + 'ms';
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0) scale(1)';
          setTimeout(() => {
            entry.target.style.transition = '';
            entry.target.style.transform = '';
          }, 1100);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach((el) => io.observe(el));

    const counterEls = document.querySelectorAll('[data-count]');
    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1400;
        const start = performance.now();
        const step = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.innerHTML = Math.round(target * eased) + '<span>' + suffix + '</span>';
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        counterIO.unobserve(el);
      });
    }, { threshold: 0.3 });
    counterEls.forEach((el) => counterIO.observe(el));
  }

  /* 11. FULL-PAGE 3D FLOATING NEON DOTS & NEURAL FILAMENTS BACKGROUND */
  if (!reduced) {
    const bgCanvas = document.createElement('canvas');
    bgCanvas.id = 'global-particles';
    bgCanvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(bgCanvas);

    const bctx = bgCanvas.getContext('2d');
    if (bctx) {
      let bw = 0;
      let bh = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resizeBg = () => {
        bw = window.innerWidth;
        bh = window.innerHeight;
        bgCanvas.width = bw * dpr;
        bgCanvas.height = bh * dpr;
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeBg();
      window.addEventListener('resize', resizeBg);

      const dotCount = window.innerWidth < 768 ? 42 : 78;
      const dots = [];
      for (let i = 0; i < dotCount; i++) {
        dots.push({
          x: Math.random() * bw,
          y: Math.random() * bh,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.42,
          r: 1.2 + Math.random() * 2.1,
          depth: 0.3 + Math.random() * 0.9,
          gold: Math.random() > 0.72,
          phase: Math.random() * Math.PI * 2,
        });
      }

      let pointerX = -9999;
      let pointerY = -9999;
      window.addEventListener('mousemove', (e) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
      });
      window.addEventListener('mouseleave', () => {
        pointerX = -9999;
        pointerY = -9999;
      });

      const drawGlobal = (t) => {
        requestAnimationFrame(drawGlobal);
        bctx.clearRect(0, 0, bw, bh);
        const scrollShift = (window.scrollY || 0) * 0.14;

        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < -20) d.x = bw + 20;
          if (d.x > bw + 20) d.x = -20;
          if (d.y < -20) d.y = bh + 20;
          if (d.y > bh + 20) d.y = -20;

          const drawY = ((d.y - scrollShift * d.depth) % bh + bh) % bh;
          d._dy = drawY;

          // Subtle pointer attraction/glow
          const mdx = pointerX - d.x;
          const mdy = pointerY - drawY;
          const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mDist < 170 && mDist > 1) {
            d.x += (mdx / mDist) * 0.25;
            d.y += (mdy / mDist) * 0.25;
          }

          const twinkle = 0.55 + 0.45 * Math.sin(t * 0.002 + d.phase);
          bctx.beginPath();
          bctx.arc(d.x, drawY, d.r * d.depth, 0, Math.PI * 2);
          bctx.fillStyle = d.gold
            ? 'rgba(243,217,139,' + (0.62 * twinkle).toFixed(2) + ')'
            : 'rgba(52,211,153,' + (0.58 * twinkle).toFixed(2) + ')';
          bctx.fill();
        }

        // Luminous connecting filaments between nearby dots
        bctx.lineWidth = 0.7;
        for (let i = 0; i < dots.length; i++) {
          for (let j = i + 1; j < dots.length; j++) {
            const dx = dots[i].x - dots[j].x;
            const dy = dots[i]._dy - dots[j]._dy;
            const d2 = dx * dx + dy * dy;
            if (d2 < 19500) {
              const alpha = (1 - d2 / 19500) * 0.16;
              bctx.strokeStyle = (dots[i].gold && dots[j].gold)
                ? 'rgba(243,217,139,' + alpha.toFixed(3) + ')'
                : 'rgba(52,211,153,' + alpha.toFixed(3) + ')';
              bctx.beginPath();
              bctx.moveTo(dots[i].x, dots[i]._dy);
              bctx.lineTo(dots[j].x, dots[j]._dy);
              bctx.stroke();
            }
          }
        }
      };
      requestAnimationFrame(drawGlobal);
    }
  }

  /* 12. HERO 3D EMERALD & GOLD GEODESIC NETWORK CANVAS */
  const canvas = document.getElementById('hero-webgl');
  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let w = 0;
      let h = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        w = canvas.clientWidth || window.innerWidth;
        h = canvas.clientHeight || window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize);

      const nodes = [];
      const sphereCount = 105;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < sphereCount; i++) {
        const y = 1 - (i / (sphereCount - 1)) * 2;
        const radius = Math.sqrt(1 - y * y);
        const theta = goldenAngle * i;
        nodes.push({
          x: Math.cos(theta) * radius * 235,
          y: y * 235,
          z: Math.sin(theta) * radius * 235,
          gold: i % 4 === 0,
        });
      }

      let rotY = 0;
      let rotX = 0.22;
      let targetMX = 0;
      let targetMY = 0;
      window.addEventListener('mousemove', (e) => {
        targetMX = (e.clientX / window.innerWidth - 0.5) * 0.55;
        targetMY = (e.clientY / window.innerHeight - 0.5) * 0.4;
      });

      const project = (pt, cx, cy, cosY, sinY, cosX, sinX) => {
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = pt.y * sinX + z1 * cosX;
        const fov = 760;
        const scale = fov / (fov + z2 + 320);
        return { sx: cx + x1 * scale, sy: cy + y2 * scale, scale: scale, z: z2 };
      };

      const draw = () => {
        requestAnimationFrame(draw);
        ctx.clearRect(0, 0, w, h);

        rotY += 0.0032;
        const ry = rotY + targetMX;
        const rx = rotX + targetMY;
        const cosY = Math.cos(ry);
        const sinY = Math.sin(ry);
        const cosX = Math.cos(rx);
        const sinX = Math.sin(rx);

        const cx = w > 1100 ? w * 0.68 : w * 0.5;
        const cy = h * 0.48;

        const projected = nodes.map((n) => ({
          p: project(n, cx, cy, cosY, sinY, cosX, sinX),
          gold: n.gold,
        }));

        ctx.lineWidth = 0.85;
        for (let i = 0; i < projected.length; i++) {
          for (let j = i + 1; j < projected.length; j++) {
            const dx = projected[i].p.sx - projected[j].p.sx;
            const dy = projected[i].p.sy - projected[j].p.sy;
            const dist = dx * dx + dy * dy;
            if (dist < 6400) {
              const alpha = (1 - dist / 6400) * 0.26;
              ctx.strokeStyle = (projected[i].gold && projected[j].gold)
                ? 'rgba(243,217,139,' + alpha + ')'
                : 'rgba(16,185,129,' + alpha + ')';
              ctx.beginPath();
              ctx.moveTo(projected[i].p.sx, projected[i].p.sy);
              ctx.lineTo(projected[j].p.sx, projected[j].p.sy);
              ctx.stroke();
            }
          }
        }

        for (let i = 0; i < projected.length; i++) {
          const item = projected[i];
          const r = (item.gold ? 2.8 : 2.1) * item.p.scale;
          ctx.beginPath();
          ctx.arc(item.p.sx, item.p.sy, Math.max(r, 0.9), 0, Math.PI * 2);
          ctx.fillStyle = item.gold ? 'rgba(243,217,139,0.9)' : 'rgba(52,211,153,0.82)';
          ctx.fill();
        }
      };
      draw();
    }
  }

  /* 13. EXECUTIVE FULL-SITE MOUSE-TRACKING AURA, MAGNETIC RING & SPARK TRAIL */
  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const aura = document.createElement('div');
    aura.className = 'cursor-aura';
    aura.setAttribute('aria-hidden', 'true');

    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');

    const trailCanvas = document.createElement('canvas');
    trailCanvas.id = 'cursor-trail-canvas';
    trailCanvas.setAttribute('aria-hidden', 'true');

    document.body.appendChild(aura);
    document.body.appendChild(trailCanvas);
    document.body.appendChild(ring);
    document.body.appendChild(dot);

    const tctx = trailCanvas.getContext('2d');
    const tdpr = Math.min(window.devicePixelRatio || 1, 2);
    let tw = 0;
    let th = 0;

    const resizeTrail = () => {
      tw = window.innerWidth;
      th = window.innerHeight;
      trailCanvas.width = tw * tdpr;
      trailCanvas.height = th * tdpr;
      if (tctx) tctx.setTransform(tdpr, 0, 0, tdpr, 0, 0);
    };
    resizeTrail();
    window.addEventListener('resize', resizeTrail);

    let mx = -200;
    let my = -200;
    let rx = -200;
    let ry = -200;
    let ax = -200;
    let ay = -200;
    let lastSpawnX = -200;
    let lastSpawnY = -200;
    let visible = false;
    const sparks = [];

    const interactiveSel = 'a, button, .glass-card, .media-card, .media-spot-card, .roadmap-step, .insight-card, .partner-card, .faq-trigger, input, select, textarea';

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
        ax = mx;
        ay = my;
        aura.classList.add('cursor-visible');
        ring.classList.add('cursor-visible');
        dot.classList.add('cursor-visible');
      }

      const overInteractive = Boolean(e.target && e.target.closest && e.target.closest(interactiveSel));
      ring.classList.toggle('is-hover', overInteractive);

      const dist = Math.hypot(mx - lastSpawnX, my - lastSpawnY);
      if (dist > 14) {
        lastSpawnX = mx;
        lastSpawnY = my;
        sparks.push({
          x: mx + (Math.random() - 0.5) * 6,
          y: my + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.65,
          vy: (Math.random() - 0.5) * 0.65 - 0.2,
          r: 1.3 + Math.random() * 1.4,
          life: 1,
          gold: Math.random() > 0.45,
        });
        if (sparks.length > 36) sparks.shift();
      }
    });

    window.addEventListener('mousedown', () => ring.classList.add('is-down'));
    window.addEventListener('mouseup', () => ring.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => {
      visible = false;
      aura.classList.remove('cursor-visible');
      ring.classList.remove('cursor-visible');
      dot.classList.remove('cursor-visible');
    });

    const animateCursor = () => {
      requestAnimationFrame(animateCursor);

      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ax += (mx - ax) * 0.08;
      ay += (my - ay) * 0.08;

      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      aura.style.transform = 'translate3d(' + ax.toFixed(1) + 'px,' + ay.toFixed(1) + 'px,0)';

      if (tctx) {
        tctx.clearRect(0, 0, tw, th);
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.x += s.vx;
          s.y += s.vy;
          s.life -= 0.032;
          if (s.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          tctx.beginPath();
          tctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
          tctx.fillStyle = s.gold
            ? 'rgba(243,217,139,' + (s.life * 0.72).toFixed(2) + ')'
            : 'rgba(52,211,153,' + (s.life * 0.68).toFixed(2) + ')';
          tctx.fill();
        }
      }
    };
    requestAnimationFrame(animateCursor);
  }
})();
