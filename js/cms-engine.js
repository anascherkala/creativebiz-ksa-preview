/* ==========================================================================
   CREATIVE BIZ KSA — DYNAMIC CMS, EXECUTIVE VIDEO GALLERY & INSIGHTS ENGINE
   Loads data/cms-content.json + local preview overrides, renders corporate
   media showcase (YouTube + Shorts + Instagram Reels) & company posts.
   ========================================================================== */

(function () {
  'use strict';

  const PROTO = 'https:' + '//';
  const YT_EMBED = PROTO + 'www.youtube.com/embed/';
  const YT_THUMB = PROTO + 'i.ytimg.com/vi/';
  const YT_WATCH = PROTO + 'www.youtube.com/watch?v=';
  const YT_SHORT = PROTO + 'www.youtube.com/shorts/';
  const IG_REEL = PROTO + 'www.instagram.com/reel/';
  const DRAFT_KEY = 'cb_cms_draft_v1';

  // 2026-12-15 -> 15 Dec 2026
  function niceDate(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '');
    if (!m) return str || '';
    return Number(m[3]) + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m[2] - 1] + ' ' + m[1];
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getVideoThumb(video) {
    if (video.customThumb && video.customThumb.trim()) return video.customThumb.trim();
    if (video.platform === 'youtube' && video.code) {
      return YT_THUMB + encodeURIComponent(video.code) + '/hqdefault.jpg';
    }
    return '';
  }

  function getVideoEmbedUrl(video) {
    if (video.platform === 'youtube') {
      return YT_EMBED + encodeURIComponent(video.code) + '?autoplay=1&rel=0&modestbranding=1';
    }
    if (video.platform === 'instagram') {
      return IG_REEL + encodeURIComponent(video.code) + '/embed/';
    }
    return '';
  }

  function getVideoExternalUrl(video) {
    if (video.platform === 'youtube') {
      return (video.format === 'short' ? YT_SHORT : YT_WATCH) + encodeURIComponent(video.code);
    }
    if (video.platform === 'instagram') {
      return IG_REEL + encodeURIComponent(video.code) + '/';
    }
    return '#';
  }

  function loadCmsData() {
    let draft = null;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) draft = JSON.parse(raw);
    } catch (_) {}

    return fetch('data/cms-content.json?v=' + Date.now())
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .then((remote) => {
        const base = remote || window.CREATIVE_BIZ_CMS_DEFAULT || { site: {}, videos: [], posts: [] };
        if (draft && typeof draft === 'object' && Array.isArray(draft.videos)) {
          return {
            data: draft,
            isDraft: true,
          };
        }
        return { data: base, isDraft: false };
      });
  }

  function applySiteSettings(site, isDraft) {
    if (!site) return;

    if (site.heroEyebrow) {
      const el = document.querySelector('[data-cms="heroEyebrow"]');
      if (el) el.textContent = site.heroEyebrow;
    }
    if (site.heroDesc) {
      const el = document.querySelector('[data-cms="heroDesc"]');
      if (el) el.textContent = site.heroDesc;
    }
    if (site.phone1) {
      const clean1 = site.phone1.replace(/\s+/g, '');
      document.querySelectorAll('[data-phone-link="1"]').forEach((el) => el.setAttribute('href', 'tel:' + clean1));
      document.querySelectorAll('[data-phone-text="1"]').forEach((el) => { el.textContent = site.phone1; });
    }
    if (site.phone2) {
      const clean2 = site.phone2.replace(/\s+/g, '');
      document.querySelectorAll('[data-phone-link="2"]').forEach((el) => el.setAttribute('href', 'tel:' + clean2));
      document.querySelectorAll('[data-phone-text="2"]').forEach((el) => { el.textContent = site.phone2; });
    }
    if (site.email) {
      document.querySelectorAll('[data-email-link]').forEach((el) => el.setAttribute('href', 'mailto:' + site.email));
      document.querySelectorAll('[data-email-text]').forEach((el) => { el.textContent = site.email; });
    }
    if (site.jeddahHours) {
      document.querySelectorAll('[data-cms="jeddahHours"]').forEach((el) => { el.textContent = site.jeddahHours; });
    }
    if (site.dammamHours) {
      document.querySelectorAll('[data-cms="dammamHours"]').forEach((el) => { el.textContent = site.dammamHours; });
    }

    // Optional corporate announcement bar
    if (site.announcement && site.announcement.trim()) {
      const existing = document.getElementById('cms-announcement-bar');
      if (!existing) {
        const bar = document.createElement('div');
        bar.id = 'cms-announcement-bar';
        bar.className = 'cms-announcement';
        bar.innerHTML =
          '<div class="container cms-announcement__inner">' +
          '<span class="pulse-dot"></span>' +
          '<span>' + escHtml(site.announcement.trim()) + '</span>' +
          '</div>';
        document.body.prepend(bar);
      }
    }

    // Show subtle preview badge if viewing local unsynced admin edits
    if (isDraft && !document.getElementById('cms-draft-banner')) {
      const pill = document.createElement('a');
      pill.id = 'cms-draft-banner';
      pill.href = 'admin.html';
      pill.className = 'cms-draft-pill';
      pill.textContent = 'Admin Preview Mode — Open Admin Studio';
      document.body.appendChild(pill);
    }
  }

  /* ========================================================================
     ADAPTIVE CINEMA LIGHTBOX (16:9 YouTube + 9:16 Shorts/Reels)
     ======================================================================== */
  function setupCinemaModal() {
    const modal = document.getElementById('video-modal');
    const modalBox = modal ? modal.querySelector('.modal-box') : null;
    const frame = document.getElementById('video-modal-frame');
    const titleEl = document.getElementById('video-modal-title');
    const externalEl = document.getElementById('video-modal-external');
    const closeBtn = document.querySelector('[data-close-video]');

    if (!modal || !frame || !modalBox) return { open: function () {} };

    const close = () => {
      modal.classList.remove('open');
      modalBox.classList.remove('modal-box--portrait', 'modal-box--instagram');
      document.body.classList.remove('no-scroll');
      frame.setAttribute('src', '');
    };

    const open = (video) => {
      const isPortrait = video.format === 'short' || video.platform === 'instagram';
      modalBox.classList.toggle('modal-box--portrait', isPortrait);
      modalBox.classList.toggle('modal-box--instagram', video.platform === 'instagram');
      if (titleEl) titleEl.textContent = video.title || 'Creative Biz KSA Media';
      if (externalEl) {
        externalEl.setAttribute('href', getVideoExternalUrl(video));
        externalEl.textContent = video.platform === 'instagram' ? 'Open on Instagram' : 'Watch on YouTube';
        externalEl.style.display = 'inline-flex';
      }
      frame.setAttribute('src', getVideoEmbedUrl(video));
      modal.classList.add('open');
      document.body.classList.add('no-scroll');
    };

    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
    });

    return { open: open };
  }

  /* ========================================================================
     EXECUTIVE VIDEO GALLERY RENDERER
     ======================================================================== */
  function renderMediaGallery(videos, cinema) {
    const spotlightEl = document.getElementById('media-spotlight');
    const railEl = document.getElementById('media-rail');
    const filtersEl = document.getElementById('media-filters');
    const expandBtn = document.getElementById('media-expand-btn');
    const prevBtn = document.getElementById('media-rail-prev');
    const nextBtn = document.getElementById('media-rail-next');
    const countBadge = document.getElementById('media-total-count');

    if (!spotlightEl || !railEl || !Array.isArray(videos) || !videos.length) return;

    if (countBadge) countBadge.textContent = videos.length + ' Curated Briefings';

    // Pick up to 2 featured videos for the executive spotlight
    const featured = videos.filter((v) => v.featured);
    const primary = featured[0] || videos[0];
    const secondary = featured[1] || videos.find((v) => v.id !== primary.id) || null;

    function buildSpotlightCard(v, isPrimary) {
      const thumb = getVideoThumb(v);
      const badge = v.platform === 'instagram' ? 'Instagram Reel' : (v.format === 'short' ? 'YouTube Short' : 'Featured Briefing');
      return (
        '<article class="media-spot-card ' + (isPrimary ? 'media-spot-card--primary' : 'media-spot-card--secondary') + '" data-play-id="' + escHtml(v.id) + '" tabindex="0" role="button" aria-label="Play ' + escHtml(v.title) + '">' +
          '<div class="media-spot-card__bg">' +
            (thumb
              ? '<img src="' + escHtml(thumb) + '" alt="' + escHtml(v.title) + '" loading="lazy" />'
              : '<div class="media-ig-art"><span class="media-ig-art__mark">CREATIVE BIZ // REEL</span></div>') +
          '</div>' +
          '<div class="media-spot-card__scrim"></div>' +
          '<div class="media-spot-card__top">' +
            '<span class="media-chip ' + (v.platform === 'instagram' ? 'media-chip--ig' : 'media-chip--gold') + '">' + escHtml(badge) + '</span>' +
            '<span class="media-chip">' + escHtml(v.category || 'Corporate') + '</span>' +
          '</div>' +
          '<div class="media-spot-card__play" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
          '</div>' +
          '<div class="media-spot-card__body">' +
            '<h3 class="media-spot-card__title">' + escHtml(v.title) + '</h3>' +
            '<span class="media-spot-card__cta">Play Briefing &#8594;</span>' +
          '</div>' +
        '</article>'
      );
    }

    spotlightEl.innerHTML =
      buildSpotlightCard(primary, true) +
      (secondary ? buildSpotlightCard(secondary, false) : '');

    let activeFilter = 'all';
    let isExpanded = false;
    let railRaf = null;
    let railPaused = false;
    let railPos = 0;

    const ytCount = videos.filter((v) => v.platform === 'youtube').length;
    const igCount = videos.filter((v) => v.platform === 'instagram').length;

    if (filtersEl) {
      filtersEl.innerHTML =
        '<button type="button" class="media-filter active" data-filter="all">All Media (' + videos.length + ')</button>' +
        '<button type="button" class="media-filter" data-filter="youtube">YouTube (' + ytCount + ')</button>' +
        '<button type="button" class="media-filter" data-filter="instagram">Instagram Reels (' + igCount + ')</button>';

      filtersEl.querySelectorAll('.media-filter').forEach((btn) => {
        btn.addEventListener('click', () => {
          filtersEl.querySelectorAll('.media-filter').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          activeFilter = btn.getAttribute('data-filter');
          renderRail();
        });
      });
    }

    function stopAutoScroll() {
      if (railRaf) {
        cancelAnimationFrame(railRaf);
        railRaf = null;
      }
    }

    function startAutoScroll() {
      stopAutoScroll();
      if (isExpanded) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      railPos = railEl.scrollLeft;
      const step = () => {
        if (!isExpanded && !railPaused) {
          const half = railEl.scrollWidth / 2;
          if (half > railEl.clientWidth) {
            railPos += 0.55;
            if (railPos >= half) railPos -= half;
            railEl.scrollLeft = railPos;
          }
        } else {
          railPos = railEl.scrollLeft;
        }
        railRaf = requestAnimationFrame(step);
      };
      railRaf = requestAnimationFrame(step);
    }

    function buildCardHtml(v, idx, clone) {
      const thumb = getVideoThumb(v);
      const isIg = v.platform === 'instagram';
      const label = isIg ? 'Reel' : (v.format === 'short' ? 'Short' : 'Video');
      const num = String(idx + 1).padStart(2, '0');
      return (
        '<article class="media-card ' + (isIg ? 'media-card--ig' : '') + '" data-play-id="' + escHtml(v.id) + '" ' + (clone ? 'aria-hidden="true"' : 'tabindex="0" role="button" aria-label="Play ' + escHtml(v.title) + '"') + '>' +
          '<div class="media-card__thumb">' +
            (thumb
              ? '<img src="' + escHtml(thumb) + '" alt="' + (clone ? '' : escHtml(v.title)) + '" loading="lazy" />'
              : '<div class="media-ig-cover">' +
                  '<div class="media-ig-cover__ring"></div>' +
                  '<span class="media-ig-cover__code">CB // ' + num + '</span>' +
                  '<span class="media-ig-cover__tag">Instagram Reel</span>' +
                '</div>') +
            '<div class="media-card__play" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
            '</div>' +
            '<span class="media-card__badge ' + (isIg ? 'media-card__badge--ig' : '') + '">' + escHtml(label) + '</span>' +
          '</div>' +
          '<div class="media-card__info">' +
            '<div class="media-card__cat">' + escHtml(v.category || 'Briefing') + '</div>' +
            '<h4 class="media-card__title">' + escHtml(v.title) + '</h4>' +
          '</div>' +
        '</article>'
      );
    }

    function renderRail() {
      const list = videos.filter((v) => {
        if (activeFilter === 'youtube') return v.platform === 'youtube';
        if (activeFilter === 'instagram') return v.platform === 'instagram';
        return true;
      });

      railEl.classList.toggle('media-rail--grid', isExpanded);

      const primaryHtml = list.map((v, idx) => buildCardHtml(v, idx, false)).join('');
      const cloneHtml = (!isExpanded && list.length > 3)
        ? list.map((v, idx) => buildCardHtml(v, idx, true)).join('')
        : '';

      railEl.innerHTML = primaryHtml + cloneHtml;
      railEl.scrollLeft = 0;
      railPos = 0;

      if (expandBtn) {
        expandBtn.textContent = isExpanded ? 'Switch to Compact Rail' : 'View All ' + list.length + ' Videos';
      }

      if (!isExpanded && list.length > 3) {
        startAutoScroll();
      } else {
        stopAutoScroll();
      }
    }

    railEl.addEventListener('mouseenter', () => { railPaused = true; });
    railEl.addEventListener('mouseleave', () => { railPaused = false; railPos = railEl.scrollLeft; });
    railEl.addEventListener('touchstart', () => { railPaused = true; }, { passive: true });
    railEl.addEventListener('touchend', () => { setTimeout(() => { railPaused = false; railPos = railEl.scrollLeft; }, 1600); }, { passive: true });
    railEl.addEventListener('focusin', () => { railPaused = true; });
    railEl.addEventListener('focusout', () => { railPaused = false; railPos = railEl.scrollLeft; });

    function bindPlay(container) {
      container.addEventListener('click', (e) => {
        const card = e.target.closest('[data-play-id]');
        if (!card) return;
        const id = card.getAttribute('data-play-id');
        const vid = videos.find((v) => v.id === id);
        if (vid) cinema.open(vid);
      });
      container.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('[data-play-id]');
        if (!card) return;
        e.preventDefault();
        const id = card.getAttribute('data-play-id');
        const vid = videos.find((v) => v.id === id);
        if (vid) cinema.open(vid);
      });
    }

    bindPlay(spotlightEl);
    bindPlay(railEl);

    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        isExpanded = !isExpanded;
        renderRail();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        railPaused = true;
        railEl.scrollBy({ left: -340, behavior: 'smooth' });
        setTimeout(() => { railPos = railEl.scrollLeft; railPaused = false; }, 650);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        railPaused = true;
        railEl.scrollBy({ left: 340, behavior: 'smooth' });
        setTimeout(() => { railPos = railEl.scrollLeft; railPaused = false; }, 650);
      });
    }

    renderRail();
  }

  /* ========================================================================
     CORPORATE NEWS & INSIGHTS POSTS RENDERER + ARTICLE MODAL
     ======================================================================== */
  function renderPosts(posts) {
    const grid = document.getElementById('insights-grid');
    if (!grid || !Array.isArray(posts) || !posts.length) return;

    const postModal = document.getElementById('post-modal');
    const postModalClose = document.querySelector('[data-close-post]');
    const postCat = document.getElementById('post-modal-cat');
    const postDate = document.getElementById('post-modal-date');
    const postTitle = document.getElementById('post-modal-title');
    const postBody = document.getElementById('post-modal-body');
    const postImg = document.getElementById('post-modal-img');

    grid.innerHTML = posts.slice(0, 6).map((p) => {
      return (
        '<article class="glass-card insight-card" data-post-id="' + escHtml(p.id) + '" tabindex="0" role="button">' +
          (p.image
            ? '<div class="insight-card__media"><img src="' + escHtml(p.image) + '" alt="' + escHtml(p.title) + '" loading="lazy" /></div>'
            : '') +
          '<div class="insight-card__meta">' +
            '<span class="media-chip media-chip--gold">' + escHtml(p.category || 'Update') + '</span>' +
            '<span class="insight-card__date">' + escHtml(niceDate(p.date)) + '</span>' +
          '</div>' +
          '<h3 class="insight-card__title">' + escHtml(p.title) + '</h3>' +
          '<p class="insight-card__summary">' + escHtml(p.summary || '') + '</p>' +
          '<span class="insight-card__link">Read Briefing &#8594;</span>' +
        '</article>'
      );
    }).join('');

    const openPost = (post) => {
      if (!postModal) return;
      if (postCat) postCat.textContent = post.category || 'Corporate Update';
      if (postDate) postDate.textContent = niceDate(post.date);
      if (postTitle) postTitle.textContent = post.title || '';
      if (postImg) {
        if (post.image) {
          postImg.src = post.image;
          postImg.style.display = 'block';
        } else {
          postImg.style.display = 'none';
        }
      }
      if (postBody) {
        const paragraphs = String(post.content || post.summary || '').split(/\n+/).filter(Boolean);
        postBody.innerHTML = paragraphs.map((para) => '<p>' + escHtml(para) + '</p>').join('');
      }
      postModal.classList.add('open');
      document.body.classList.add('no-scroll');
    };

    const closePost = () => {
      if (!postModal) return;
      postModal.classList.remove('open');
      document.body.classList.remove('no-scroll');
    };

    grid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-post-id]');
      if (!card) return;
      const post = posts.find((p) => p.id === card.getAttribute('data-post-id'));
      if (post) openPost(post);
    });

    if (postModalClose) postModalClose.addEventListener('click', closePost);
    if (postModal) {
      postModal.addEventListener('click', (e) => { if (e.target === postModal) closePost(); });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && postModal.classList.contains('open')) closePost();
      });
    }
  }

  /* INIT */
  loadCmsData().then(({ data, isDraft }) => {
    applySiteSettings(data.site, isDraft);
    const cinema = setupCinemaModal();
    renderMediaGallery(data.videos || [], cinema);
    renderPosts(data.posts || []);
  });
})();
