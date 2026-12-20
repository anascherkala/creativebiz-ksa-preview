/* ==========================================================================
   CREATIVE BIZ KSA — EXECUTIVE ADMIN STUDIO CONTROLLER
   Handles Authentication, Smart Video URL Parsing, Video/Post/Site CRUD,
   Instant Local Preview Sync, JSON Export/Import & One-Click GitHub Publish
   ========================================================================== */

(function () {
  'use strict';

  const PROTO = 'https:' + '//';
  const YT_THUMB = PROTO + 'i.ytimg.com/vi/';
  const GH_API = PROTO + 'api.github.com/repos/';

  const DRAFT_KEY = 'cb_cms_draft_v1';
  const AUTH_KEY = 'cb_admin_session_v1';
  const PASS_KEY = 'cb_admin_pass_v1';
  const GH_KEY = 'cb_admin_gh_v1';
  const DEFAULT_PASS = 'creativebiz2026';

  let cmsData = null;

  /* Helpers */
  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = document.getElementById('admin-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function setStatus(text) {
    const pill = document.getElementById('admin-save-status');
    if (pill) {
      const span = pill.querySelector('span:last-child');
      if (span) span.textContent = text;
    }
  }

  function parseVideoLink(input) {
    const raw = (input || '').trim();
    if (!raw) return null;

    // YouTube Shorts
    let m = raw.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
    if (m) return { platform: 'youtube', format: 'short', code: m[1] };

    // YouTube standard watch?v=
    m = raw.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
    if (m) return { platform: 'youtube', format: 'video', code: m[1] };

    // YouTube short domain youtu.be/
    m = raw.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
    if (m) return { platform: 'youtube', format: 'video', code: m[1] };

    // YouTube embed
    m = raw.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/);
    if (m) return { platform: 'youtube', format: 'video', code: m[1] };

    // Instagram Reel or Post
    m = raw.match(/instagram\.com\/(?:reel|reels|p)\/([a-zA-Z0-9_-]{5,})/);
    if (m) return { platform: 'instagram', format: 'reel', code: m[1] };

    return null;
  }

  function saveDraft(reason) {
    cmsData.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(cmsData));
      setStatus('Saved to Preview');
      if (reason) showToast(reason);
    } catch (err) {
      showToast('Could not save locally: ' + err.message);
    }
  }

  function loadInitialData() {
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
        cmsData = (draft && Array.isArray(draft.videos)) ? draft : JSON.parse(JSON.stringify(base));
        if (!Array.isArray(cmsData.videos)) cmsData.videos = [];
        if (!Array.isArray(cmsData.posts)) cmsData.posts = [];
        if (!cmsData.site) cmsData.site = {};
        renderAll();
      });
  }

  /* ========================================================================
     AUTHENTICATION GATE
     ======================================================================== */
  const authSection = document.getElementById('admin-auth');
  const shell = document.getElementById('admin-shell');
  const loginForm = document.getElementById('admin-login-form');
  const loginError = document.getElementById('admin-login-error');

  function unlockStudio() {
    authSection.style.display = 'none';
    shell.classList.add('is-active');
    loadInitialData();
    loadGithubConfig();
  }

  if (sessionStorage.getItem(AUTH_KEY) === '1') {
    unlockStudio();
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('admin-pass').value.trim();
      const storedPass = localStorage.getItem(PASS_KEY) || DEFAULT_PASS;
      if (input === storedPass) {
        sessionStorage.setItem(AUTH_KEY, '1');
        loginError.textContent = '';
        unlockStudio();
      } else {
        loginError.textContent = 'Incorrect passcode. Please try again.';
      }
    });
  }

  document.getElementById('admin-logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem(AUTH_KEY);
    shell.classList.remove('is-active');
    authSection.style.display = 'flex';
    document.getElementById('admin-pass').value = '';
  });

  /* ========================================================================
     TAB NAVIGATION
     ======================================================================== */
  const tabMeta = {
    videos: {
      title: 'Video Gallery Manager',
      sub: 'Paste any YouTube, YouTube Shorts, or Instagram Reel link to add it to your homepage showcase.',
    },
    posts: {
      title: 'Posts & Updates Manager',
      sub: 'Create, edit, or delete corporate news briefings and Vision 2030 insights.',
    },
    site: {
      title: 'Site Content & Contacts',
      sub: 'Edit homepage copy, top announcement banner, phone lines, and office hours.',
    },
    publish: {
      title: 'Publish & Live Sync',
      sub: 'Push updates live to GitHub Pages / Cloudflare Pages or export JSON backups.',
    },
  };

  function switchTab(tab) {
    document.querySelectorAll('.admin-nav__btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    document.querySelectorAll('.admin-panel').forEach((p) => {
      p.classList.toggle('active', p.id === 'panel-' + tab);
    });
    if (tabMeta[tab]) {
      document.getElementById('admin-page-title').textContent = tabMeta[tab].title;
      document.getElementById('admin-page-sub').textContent = tabMeta[tab].sub;
    }
  }

  document.querySelectorAll('.admin-nav__btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  document.getElementById('quick-publish-btn').addEventListener('click', () => {
    const cfg = getGithubConfig();
    if (cfg.token && cfg.repo) {
      publishToGithub();
    } else {
      switchTab('publish');
      showToast('Add your GitHub token once to enable 1-click live publishing.');
    }
  });

  /* ========================================================================
     RENDER ALL VIEWS
     ======================================================================== */
  function renderAll() {
    document.getElementById('count-videos').textContent = String(cmsData.videos.length);
    document.getElementById('count-posts').textContent = String(cmsData.posts.length);
    renderVideoList();
    renderPostList();
    populateSiteForm();
  }

  /* ========================================================================
     VIDEO MANAGER
     ======================================================================== */
  const videoUrlInput = document.getElementById('video-url');
  const detectBox = document.getElementById('video-detect-box');
  const detectText = document.getElementById('video-detect-text');
  const detectCode = document.getElementById('video-detect-code');

  videoUrlInput.addEventListener('input', () => {
    const parsed = parseVideoLink(videoUrlInput.value);
    if (parsed) {
      detectBox.style.display = 'flex';
      detectText.textContent = 'Detected: ' + parsed.platform.toUpperCase() + ' (' + parsed.format + ')';
      detectCode.textContent = 'ID: ' + parsed.code;
    } else {
      detectBox.style.display = 'none';
    }
  });

  // Auto-compress uploaded cover image (great for Instagram Reels)
  const thumbFileInput = document.getElementById('video-thumb-file');
  if (thumbFileInput) {
    thumbFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 640;
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          document.getElementById('video-thumb').value = canvas.toDataURL('image/jpeg', 0.78);
          showToast('Cover thumbnail compressed & ready! Click Save/Add.');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderVideoList() {
    const listEl = document.getElementById('admin-video-list');
    if (!cmsData.videos.length) {
      listEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem;">No videos yet. Add your first YouTube or Instagram link above.</p>';
      return;
    }

    listEl.innerHTML = cmsData.videos.map((v, idx) => {
      const thumb = v.customThumb || (v.platform === 'youtube' ? YT_THUMB + encodeURIComponent(v.code) + '/hqdefault.jpg' : '');
      const platformTag = v.platform === 'instagram'
        ? '<span class="admin-tag admin-tag--ig">Instagram Reel</span>'
        : '<span class="admin-tag">YouTube ' + (v.format === 'short' ? 'Short' : 'Video') + '</span>';
      const featTag = v.featured ? '<span class="admin-tag admin-tag--gold">Spotlight</span>' : '';

      return (
        '<div class="admin-item" data-vid-idx="' + idx + '">' +
          '<div class="admin-item__thumb">' +
            (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" />' : '<span>IG REEL</span>') +
          '</div>' +
          '<div>' +
            '<div class="admin-item__meta">' + platformTag + featTag + '<span class="admin-tag">' + esc(v.category || 'General') + '</span></div>' +
            '<div class="admin-item__title">' + esc(v.title) + '</div>' +
            '<div class="admin-item__sub">ID: ' + esc(v.code) + '</div>' +
          '</div>' +
          '<div class="admin-item__actions">' +
            '<button type="button" class="icon-btn" data-v-act="up" data-idx="' + idx + '" title="Move Up">&#8593;</button>' +
            '<button type="button" class="icon-btn" data-v-act="down" data-idx="' + idx + '" title="Move Down">&#8595;</button>' +
            '<button type="button" class="icon-btn" data-v-act="edit" data-idx="' + idx + '">Edit</button>' +
            '<button type="button" class="icon-btn icon-btn--danger" data-v-act="del" data-idx="' + idx + '">Delete</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  document.getElementById('admin-video-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-v-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-v-act');
    const idx = parseInt(btn.getAttribute('data-idx'), 10);
    const arr = cmsData.videos;

    if (act === 'up' && idx > 0) {
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      saveDraft('Video order updated.');
      renderAll();
    } else if (act === 'down' && idx < arr.length - 1) {
      [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
      saveDraft('Video order updated.');
      renderAll();
    } else if (act === 'del') {
      arr.splice(idx, 1);
      saveDraft('Video removed from gallery.');
      renderAll();
    } else if (act === 'edit') {
      const v = arr[idx];
      document.getElementById('video-edit-id').value = v.id;
      document.getElementById('video-url').value = v.platform === 'instagram'
        ? (PROTO + 'www.instagram.com/reel/' + v.code + '/')
        : (v.format === 'short' ? (PROTO + 'youtube.com/shorts/' + v.code) : (PROTO + 'youtu.be/' + v.code));
      document.getElementById('video-title').value = v.title || '';
      document.getElementById('video-category').value = v.category || 'KSA Insights';
      document.getElementById('video-thumb').value = v.customThumb || '';
      document.getElementById('video-featured').checked = Boolean(v.featured);
      document.getElementById('video-form-heading').textContent = 'Edit Video';
      document.getElementById('video-submit-btn').textContent = 'Update Video';
      document.getElementById('video-cancel-btn').style.display = 'inline-flex';
      videoUrlInput.dispatchEvent(new Event('input'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  function resetVideoForm() {
    document.getElementById('video-form').reset();
    document.getElementById('video-edit-id').value = '';
    document.getElementById('video-form-heading').textContent = 'Add New Video Link';
    document.getElementById('video-submit-btn').textContent = 'Add Video to Gallery';
    document.getElementById('video-cancel-btn').style.display = 'none';
    detectBox.style.display = 'none';
  }

  document.getElementById('video-cancel-btn').addEventListener('click', resetVideoForm);

  document.getElementById('video-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const parsed = parseVideoLink(videoUrlInput.value);
    if (!parsed) {
      showToast('Please paste a valid YouTube, YouTube Shorts, or Instagram Reel link.');
      return;
    }

    const editId = document.getElementById('video-edit-id').value;
    const item = {
      id: editId || ('vid-' + Date.now()),
      platform: parsed.platform,
      format: parsed.format,
      code: parsed.code,
      title: document.getElementById('video-title').value.trim(),
      category: document.getElementById('video-category').value,
      featured: document.getElementById('video-featured').checked,
      customThumb: document.getElementById('video-thumb').value.trim(),
    };

    if (editId) {
      const idx = cmsData.videos.findIndex((v) => v.id === editId);
      if (idx !== -1) cmsData.videos[idx] = item;
      saveDraft('Video updated! Click "Preview Live Site" to check.');
    } else {
      cmsData.videos.unshift(item);
      saveDraft('New video added to gallery!');
    }

    resetVideoForm();
    renderAll();
  });

  /* ========================================================================
     POSTS MANAGER
     ======================================================================== */
  function renderPostList() {
    const listEl = document.getElementById('admin-post-list');
    if (!cmsData.posts.length) {
      listEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem;">No posts yet. Create your first corporate update above.</p>';
      return;
    }

    listEl.innerHTML = cmsData.posts.map((p, idx) => {
      return (
        '<div class="admin-item">' +
          '<div class="admin-item__thumb">' +
            (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy" />' : '<span>POST</span>') +
          '</div>' +
          '<div>' +
            '<div class="admin-item__meta"><span class="admin-tag admin-tag--gold">' + esc(p.category || 'Update') + '</span><span class="admin-tag">' + esc(p.date || '') + '</span></div>' +
            '<div class="admin-item__title">' + esc(p.title) + '</div>' +
            '<div class="admin-item__sub">' + esc(p.summary) + '</div>' +
          '</div>' +
          '<div class="admin-item__actions">' +
            '<button type="button" class="icon-btn" data-p-act="edit" data-idx="' + idx + '">Edit</button>' +
            '<button type="button" class="icon-btn icon-btn--danger" data-p-act="del" data-idx="' + idx + '">Delete</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function resetPostForm() {
    document.getElementById('post-form').reset();
    document.getElementById('post-edit-id').value = '';
    document.getElementById('post-date').value = new Date().toISOString().slice(0, 10);
    document.getElementById('post-form-heading').textContent = 'Create New Corporate Post';
    document.getElementById('post-submit-btn').textContent = 'Save Post';
    document.getElementById('post-cancel-btn').style.display = 'none';
  }

  document.getElementById('post-date').value = new Date().toISOString().slice(0, 10);
  document.getElementById('post-cancel-btn').addEventListener('click', resetPostForm);

  document.getElementById('admin-post-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-p-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-p-act');
    const idx = parseInt(btn.getAttribute('data-idx'), 10);

    if (act === 'del') {
      cmsData.posts.splice(idx, 1);
      saveDraft('Post deleted.');
      renderAll();
    } else if (act === 'edit') {
      const p = cmsData.posts[idx];
      document.getElementById('post-edit-id').value = p.id;
      document.getElementById('post-title').value = p.title || '';
      document.getElementById('post-category').value = p.category || 'Company News';
      document.getElementById('post-date').value = p.date || '';
      document.getElementById('post-summary').value = p.summary || '';
      document.getElementById('post-content').value = p.content || '';
      document.getElementById('post-image').value = p.image || '';
      document.getElementById('post-form-heading').textContent = 'Edit Corporate Post';
      document.getElementById('post-submit-btn').textContent = 'Update Post';
      document.getElementById('post-cancel-btn').style.display = 'inline-flex';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  document.getElementById('post-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('post-edit-id').value;
    const post = {
      id: editId || ('post-' + Date.now()),
      title: document.getElementById('post-title').value.trim(),
      category: document.getElementById('post-category').value.trim() || 'Company News',
      date: document.getElementById('post-date').value || new Date().toISOString().slice(0, 10),
      summary: document.getElementById('post-summary').value.trim(),
      content: document.getElementById('post-content').value.trim(),
      image: document.getElementById('post-image').value.trim(),
    };

    if (editId) {
      const idx = cmsData.posts.findIndex((p) => p.id === editId);
      if (idx !== -1) cmsData.posts[idx] = post;
      saveDraft('Post updated!');
    } else {
      cmsData.posts.unshift(post);
      saveDraft('New post published to preview!');
    }

    resetPostForm();
    renderAll();
  });

  /* ========================================================================
     SITE CONTENT & CONTACTS FORM
     ======================================================================== */
  function populateSiteForm() {
    const s = cmsData.site || {};
    document.getElementById('site-announcement').value = s.announcement || '';
    document.getElementById('site-eyebrow').value = s.heroEyebrow || '';
    document.getElementById('site-desc').value = s.heroDesc || '';
    document.getElementById('site-phone1').value = s.phone1 || '';
    document.getElementById('site-phone2').value = s.phone2 || '';
    document.getElementById('site-email').value = s.email || '';
    document.getElementById('site-jeddah-hours').value = s.jeddahHours || '';
    document.getElementById('site-dammam-hours').value = s.dammamHours || '';
  }

  document.getElementById('site-form').addEventListener('submit', (e) => {
    e.preventDefault();
    cmsData.site = {
      announcement: document.getElementById('site-announcement').value.trim(),
      heroEyebrow: document.getElementById('site-eyebrow').value.trim(),
      heroDesc: document.getElementById('site-desc').value.trim(),
      phone1: document.getElementById('site-phone1').value.trim(),
      phone2: document.getElementById('site-phone2').value.trim(),
      email: document.getElementById('site-email').value.trim(),
      jeddahHours: document.getElementById('site-jeddah-hours').value.trim(),
      dammamHours: document.getElementById('site-dammam-hours').value.trim(),
    };
    saveDraft('Site details updated!');
  });

  /* ========================================================================
     PUBLISH TO GITHUB + BACKUP/RESTORE + PASSCODE
     ======================================================================== */
  function getGithubConfig() {
    try {
      return JSON.parse(localStorage.getItem(GH_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function loadGithubConfig() {
    const cfg = getGithubConfig();
    document.getElementById('gh-repo').value = cfg.repo || 'anascherkala/creativebiz-ksa-preview';
    document.getElementById('gh-branch').value = cfg.branch || 'main';
    document.getElementById('gh-token').value = cfg.token || '';
  }

  document.getElementById('github-config-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cfg = {
      repo: document.getElementById('gh-repo').value.trim(),
      branch: document.getElementById('gh-branch').value.trim() || 'main',
      token: document.getElementById('gh-token').value.trim(),
    };
    localStorage.setItem(GH_KEY, JSON.stringify(cfg));
    showToast('GitHub connection saved in this browser.');
  });

  function toBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function publishToGithub() {
    const cfg = {
      repo: document.getElementById('gh-repo').value.trim(),
      branch: document.getElementById('gh-branch').value.trim() || 'main',
      token: document.getElementById('gh-token').value.trim(),
    };

    if (!cfg.repo || !cfg.token) {
      showToast('Enter your GitHub repo and token first.');
      return;
    }
    localStorage.setItem(GH_KEY, JSON.stringify(cfg));
    setStatus('Publishing...');

    const endpoint = GH_API + cfg.repo + '/contents/data/cms-content.json';
    const headers = {
      Authorization: 'Bearer ' + cfg.token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    };

    fetch(endpoint + '?ref=' + encodeURIComponent(cfg.branch), { headers: headers })
      .then((res) => (res.ok ? res.json() : {}))
      .then((existing) => {
        const body = {
          message: 'CMS update via Creative Biz KSA Admin Studio',
          content: toBase64Utf8(JSON.stringify(cmsData, null, 2)),
          branch: cfg.branch,
        };
        if (existing && existing.sha) body.sha = existing.sha;

        return fetch(endpoint, {
          method: 'PUT',
          headers: headers,
          body: JSON.stringify(body),
        });
      })
      .then((res) => {
        if (!res.ok) throw new Error('GitHub returned HTTP ' + res.status);
        localStorage.removeItem(DRAFT_KEY);
        setStatus('Published Live');
        showToast('Published live! Your website will update in ~30 seconds.');
      })
      .catch((err) => {
        setStatus('Publish Error');
        showToast('Publish failed: ' + err.message);
      });
  }

  document.getElementById('publish-github-btn').addEventListener('click', publishToGithub);

  document.getElementById('export-json-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(cmsData, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cms-content.json';
    a.click();
    showToast('Downloaded cms-content.json');
  });

  document.getElementById('import-json-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.videos)) throw new Error('Invalid format');
        cmsData = parsed;
        saveDraft('Imported JSON into preview!');
        renderAll();
      } catch (_) {
        showToast('Invalid cms-content.json file.');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('reset-draft-btn').addEventListener('click', () => {
    localStorage.removeItem(DRAFT_KEY);
    loadInitialData().then(() => {
      setStatus('Synced with Live');
      showToast('Local preview edits cleared.');
    });
  });

  document.getElementById('passcode-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('new-passcode').value.trim();
    if (val.length < 6) {
      showToast('Passcode must be at least 6 characters.');
      return;
    }
    localStorage.setItem(PASS_KEY, val);
    document.getElementById('new-passcode').value = '';
    showToast('Admin passcode updated for this browser.');
  });
})();
