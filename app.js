(() => {
  'use strict';
  const data = window.PORTFOLIO_MEDIA || {};
  const photos = Array.isArray(data.photos) ? data.photos.filter(item => item.src) : [];
  const videos = Array.isArray(data.videos) ? data.videos.filter(item => item.src) : [];
  const diplomas = Array.isArray(data.diplomas) ? data.diplomas.filter(item => item.file) : [];
  const labels = {vocal:'Вокал',acting:'Актерлік',dance:'Би',fashion:'Сән көрсетілімі',advertising:'Жарнамалық жұмыс',portrait:'Фотосессия'};
  const categoryOrder = ['vocal','acting','dance','fashion','advertising'];
  const $ = selector => document.querySelector(selector);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };
  const label = category => labels[category] || 'Шығармашылық';
  const image = (src, alt, className) => {
    const img = el('img', className);
    img.src = src;
    img.alt = alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    return img;
  };
  function hideSection(id, hide) {
    const section = document.getElementById(id);
    if (section) section.hidden = hide;
    document.querySelectorAll(`[data-nav-section="${id}"]`).forEach(link => { link.hidden = hide; });
  }

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealObserver = !motionPreference.matches && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, {threshold:0.07, rootMargin:'0px 0px 35px 0px'}) : null;
  function revealElements(nodes) {
    if (!revealObserver || motionPreference.matches) return;
    Array.from(nodes).forEach((node, index) => {
      node.classList.add('scroll-reveal');
      node.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 55}ms`);
      revealObserver.observe(node);
    });
  }
  function resetGrid(grid) {
    if (revealObserver) grid.querySelectorAll('.scroll-reveal').forEach(node => revealObserver.unobserve(node));
    grid.replaceChildren();
  }
  motionPreference.addEventListener('change', event => {
    if (event.matches) {
      revealObserver?.disconnect();
      document.querySelectorAll('.scroll-reveal').forEach(node => node.classList.add('is-visible'));
    }
  });

  const hero = data.hero?.src ? data.hero : photos[0];
  if (hero) {
    const heroImg = $('#hero-image');
    heroImg.src = hero.src;
    heroImg.alt = hero.alt || 'Айсананың портреті';
    if (hero.position) heroImg.style.objectPosition = hero.position;
    const about = photos.find(item => item.category === 'portrait' && item.src !== hero.src) || photos.find(item => item.src !== hero.src) || hero;
    $('#about-image').src = about.src;
    $('#about-image').alt = about.alt || 'Айсананың портреті';
  } else {
    $('.hero-art').hidden = true;
    $('.about-visual').hidden = true;
  }

  function validInstagramUrl(value) {
    try {
      const url = new URL(value || '');
      return url.protocol === 'https:' && /^(www\.)?instagram\.com$/.test(url.hostname) ? url.href : '';
    } catch { return ''; }
  }
  const instagramUrl = validInstagramUrl(data.instagram?.url);
  if (instagramUrl) {
    const handle = data.instagram.handle ? `@${String(data.instagram.handle).replace(/^@/, '')}` : 'Instagram';
    function instagramLink(className, title) {
      const anchor = el('a', className);
      anchor.href = instagramUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.setAttribute('aria-label', `${handle} — Instagram парақшасын жаңа бетте ашу`);
      const icon = el('span', 'instagram-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.7" cy="6.4" r=".9" fill="currentColor" stroke="none"/></svg>';
      anchor.append(icon, el('span', '', title));
      return anchor;
    }
    $('#main-nav').append(instagramLink('nav-instagram', 'Instagram'));
    const social = el('div', 'hero-social');
    social.append(instagramLink('instagram-link', handle));
    $('.hero-actions').after(social);
    $('.site-footer').append(instagramLink('instagram-link footer-instagram', handle));
    $('.site-footer').classList.add('has-instagram');
  }

  const instagramPosts = Array.isArray(data.instagram?.posts) ? data.instagram.posts.map(post => ({...post, url:validInstagramUrl(post.url)})).filter(post => post.url) : [];
  hideSection('social', !instagramPosts.length);
  if (instagramPosts.length) {
    const grid = $('#social-post-grid');
    instagramPosts.forEach(post => {
      const card = el('a', 'social-post');
      card.href = post.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.setAttribute('aria-label', `${post.title || 'Instagram жарияланымы'} — Instagram-да жаңа бетте ашу`);
      const top = el('div', 'social-post-top');
      const icon = el('span', 'social-post-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.7" cy="6.4" r=".9" fill="currentColor" stroke="none"/></svg>';
      top.append(icon, el('span', 'social-post-type', new URL(post.url).pathname.startsWith('/reel/') ? 'Instagram · Reels' : 'Instagram · Жарияланым'));
      card.append(top, el('h3', '', post.title || 'Instagram жарияланымы'));
      if (post.description) card.append(el('p', '', post.description));
      card.append(el('span', 'social-post-link', 'Instagram-да ашу'));
      grid.append(card);
    });
    revealElements(grid.children);
  }

  const menu = $('.menu-toggle');
  const nav = $('#main-nav');
  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => { if (!event.target.closest('.header-inner')) closeMenu(); });
  window.matchMedia('(min-width:701px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

  function createFilters(container, entries, onChange) {
    container.replaceChildren();
    entries.forEach(([value, text], index) => {
      const button = el('button', '', text);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(index === 0));
      button.addEventListener('click', () => {
        container.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        onChange(value);
      });
      container.append(button);
    });
    container.hidden = entries.length < 3;
  }

  const playIcon = () => {
    const icon = el('span', 'play-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg viewBox="0 0 20 20"><path d="M5 2.5v15L17 10Z"/></svg>';
    return icon;
  };
  function renderVideos(category = 'all') {
    const items = category === 'all' ? videos : videos.filter(item => item.category === category);
    const grid = $('#video-grid');
    resetGrid(grid);
    items.forEach(item => {
      const article = el('article', 'video-card');
      const button = el('button', 'video-open');
      button.type = 'button';
      button.setAttribute('aria-label', `${item.title || label(item.category)} — видеоны көру`);
      const thumbnail = el('div', 'video-thumbnail');
      if (item.poster) thumbnail.append(image(item.poster, '', ''));
      thumbnail.append(playIcon());
      if (item.duration) thumbnail.append(el('span', 'video-duration', item.duration));
      const details = el('div', 'video-details');
      details.append(el('span', 'media-category', label(item.category)), el('h3', '', item.title || label(item.category)));
      if (item.description) details.append(el('p', '', item.description));
      button.append(thumbnail);
      button.addEventListener('click', () => openVideo(item));
      article.append(button, details);
      grid.append(article);
    });
    revealElements(grid.children);
    $('#video-status').textContent = `${items.length} видео көрсетілді.`;
  }
  hideSection('works', !videos.length);
  if (videos.length) {
    const categories = categoryOrder.filter(category => videos.some(item => item.category === category));
    createFilters($('#video-filters'), [['all','Барлығы'], ...categories.map(category => [category, label(category)])], renderVideos);
    renderVideos();
  }

  let activePhotoCategory = 'all';
  function renderPhotos() {
    const grid = $('#photo-grid');
    resetGrid(grid);
    const filtered = photos.map((item, index) => ({item, index})).filter(({item}) => activePhotoCategory === 'all' || item.category === activePhotoCategory);
    filtered.forEach(({item, index}) => {
      const button = el('button', 'photo-card');
      button.type = 'button';
      button.setAttribute('aria-label', `${item.alt || label(item.category)} — фотосуретті үлкейту`);
      const frame = el('span', 'photo-card-image');
      const img = image(item.src, item.alt || 'Айсананың фотосуреті');
      if (item.position) img.style.objectPosition = item.position;
      frame.append(img);
      const zoom = el('span', 'photo-zoom');
      zoom.setAttribute('aria-hidden', 'true');
      zoom.innerHTML = '<svg viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4M8.5 5.5v6M5.5 8.5h6"/></svg>';
      frame.append(zoom);
      button.append(frame, el('span', 'photo-card-caption', label(item.category)));
      button.addEventListener('click', () => openPhoto(index));
      grid.append(button);
    });
    revealElements(grid.children);
    $('#photo-status').textContent = `${filtered.length} фотосурет көрсетілді.`;
  }
  hideSection('gallery', !photos.length);
  if (photos.length) {
    const categories = ['portrait', ...categoryOrder].filter(category => photos.some(item => item.category === category));
    createFilters($('#photo-filters'), [['all','Барлығы'], ...categories.map(category => [category, label(category)])], category => {
      activePhotoCategory = category;
      renderPhotos();
    });
    renderPhotos();
  }

  function pdfLink(item, text = 'PDF ашу') {
    const anchor = el('a', 'document-link', text);
    anchor.href = item.file;
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    anchor.setAttribute('aria-label', `${item.title || 'Құжат'} — PDF жаңа бетте ашу`);
    return anchor;
  }
  function renderDiplomas(year = 'all') {
    const items = year === 'all' ? diplomas : diplomas.filter(item => String(item.year) === String(year));
    const grid = $('#diploma-grid');
    resetGrid(grid);
    items.forEach(item => {
      const article = el('article', 'diploma-card');
      const button = el('button', 'diploma-open');
      button.type = 'button';
      button.setAttribute('aria-label', `${item.title || 'Диплом'} — құжатты қарау`);
      const frame = el('div', 'diploma-frame');
      if (item.cover) frame.append(image(item.cover, `${item.title || 'Диплом'} — мұқаба`));
      const details = el('div', 'diploma-details');
      const meta = el('div', 'diploma-meta');
      if (item.year) meta.append(el('span', '', `${item.year} жыл`));
      meta.append(el('span', '', item.page ? `Жинақтағы ${item.page}-бет` : (item.pages ? `PDF · ${item.pages} бет` : 'PDF құжат')));
      details.append(meta, el('h3', '', item.title || 'Шығармашылық жетістік'));
      button.append(frame);
      button.addEventListener('click', () => openDocument(item));
      article.append(button, details, pdfLink(item));
      grid.append(article);
    });
    revealElements(grid.children);
    $('#diploma-status').textContent = `${items.length} құжат көрсетілді.`;
  }
  hideSection('achievements', !diplomas.length && !data.journal?.file);
  if (diplomas.length) {
    const years = [...new Set(diplomas.map(item => item.year).filter(Boolean))].sort((a,b) => Number(a)-Number(b));
    createFilters($('#diploma-filters'), [['all','Барлық жыл'], ...years.map(year => [String(year),String(year)])], renderDiplomas);
    renderDiplomas();
  }
  if (data.journal?.file) {
    const item = data.journal;
    const journal = $('#journal');
    journal.hidden = false;
    if (item.cover) journal.append(image(item.cover, item.title || 'Журналдағы материал', 'journal-image'));
    const copy = el('div');
    copy.append(el('p', 'eyebrow', 'Баспасөз бетінде'), el('h3', '', item.title || 'Журналдағы материал'), el('p', '', 'Айсананың шығармашылығына арналған басылым материалы.'), pdfLink(item, 'Журналды қарау'));
    journal.append(copy);
  }

  revealElements(document.querySelectorAll('.section-heading, .about-visual, .about-copy, .closing, .journal:not([hidden])'));

  const dialog = $('#media-dialog');
  const viewer = $('#viewer-content');
  const actions = $('#viewer-actions');
  let currentPhoto = -1;
  let returnFocus = null;
  function prepareViewer(title, category, description) {
    viewer.querySelectorAll('video').forEach(video => { video.pause(); video.removeAttribute('src'); video.load(); });
    viewer.replaceChildren();
    actions.replaceChildren();
    $('#viewer-title').textContent = title || 'Айсана';
    $('#viewer-category').textContent = category || '';
    $('#viewer-description').textContent = description || '';
    currentPhoto = -1;
  }
  function showViewer() {
    if (!dialog.open) {
      returnFocus = document.activeElement;
      dialog.showModal();
      document.body.classList.add('dialog-open');
    }
  }
  function openVideo(item) {
    prepareViewer(item.title || label(item.category), label(item.category), item.description);
    const video = el('video');
    video.src = item.src;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    if (item.poster) video.poster = item.poster;
    video.setAttribute('aria-label', item.title || label(item.category));
    viewer.append(video);
    showViewer();
  }
  function openPhoto(index) {
    const focusedDirection = document.activeElement?.dataset?.direction;
    const normalized = (index + photos.length) % photos.length;
    const item = photos[normalized];
    if (!item) return;
    prepareViewer(item.alt || 'Айсананың фотосуреті', label(item.category), '');
    currentPhoto = normalized;
    viewer.append(image(item.src, item.alt || 'Айсананың фотосуреті'));
    actions.append(el('span', 'viewer-count', `${normalized + 1} / ${photos.length}`));
    if (photos.length > 1) {
      const previous = el('button', '', 'Алдыңғы');
      const next = el('button', '', 'Келесі');
      previous.type = next.type = 'button';
      previous.dataset.direction = 'previous';
      next.dataset.direction = 'next';
      previous.addEventListener('click', () => openPhoto(normalized - 1));
      next.addEventListener('click', () => openPhoto(normalized + 1));
      actions.append(previous, next);
    }
    showViewer();
    if (focusedDirection) actions.querySelector(`[data-direction="${focusedDirection}"]`)?.focus();
  }
  function openDocument(item) {
    if (!item.cover) { window.open(item.file, '_blank', 'noopener'); return; }
    prepareViewer(item.title || 'Жетістік құжаты', item.year ? `${item.year} жыл` : 'Жетістіктер', item.page ? `${item.year} жылғы жинақтың ${item.page}-беті. Дипломды үлкейтіп немесе PDF түрінде қарай аласыз.` : (item.pages ? `Толық құжат: ${item.pages} бет. PDF нұсқасын ашып, барлық бетін қарай аласыз.` : 'Толық нұсқасын PDF форматында қарай аласыз.'));
    viewer.append(image(item.cover, item.title || 'Жетістік құжаты'));
    actions.append(pdfLink(item, item.page ? 'PDF бетін ашу' : 'Толық PDF ашу'));
    if (item.page) {
      const index = diplomas.indexOf(item);
      actions.append(el('span', 'viewer-count', `${index + 1} / ${diplomas.length}`));
      for (const [step, title] of [[-1, 'Алдыңғы'], [1, 'Келесі']]) {
        const button = el('button', '', title);
        button.type = 'button';
        button.addEventListener('click', () => openDocument(diplomas[(index + step + diplomas.length) % diplomas.length]));
        actions.append(button);
      }
    }
    showViewer();
  }
  $('.viewer-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    viewer.querySelectorAll('video').forEach(video => { video.pause(); video.removeAttribute('src'); video.load(); });
    viewer.replaceChildren();
    currentPhoto = -1;
    document.body.classList.remove('dialog-open');
    if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
  });
  dialog.addEventListener('keydown', event => {
    if (currentPhoto < 0) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); openPhoto(currentPhoto + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); openPhoto(currentPhoto - 1); }
  });
})();
