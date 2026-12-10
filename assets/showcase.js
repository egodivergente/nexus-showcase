(() => {
  const cards = [...document.querySelectorAll('.capture')];
  const entries = cards.map(card => ({
    id: card.id,
    category: card.dataset.category,
    title: card.querySelector('h3').textContent,
    caption: card.querySelector('.capture-caption').textContent,
    src: card.querySelector('[data-open]').getAttribute('href'),
    alt: card.querySelector('img').alt
  }));
  const filters = [...document.querySelectorAll('.filter')];
  const counter = document.getElementById('result-count');
  document.getElementById('gallery-filters').hidden = false;
  const dialog = document.getElementById('image-dialog');
  const viewerImage = document.getElementById('viewer-image');
  const viewerCanvas = document.getElementById('viewer-canvas');
  const zoomButton = document.getElementById('viewer-zoom');
  let activeFilter = 'all';
  let viewerEntries = entries;
  let current = 0;
  let lastFocus = null;

  filters.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    let count = 0;
    cards.forEach(card => {
      card.hidden = activeFilter !== 'all' && card.dataset.category !== activeFilter;
      if (!card.hidden) count++;
    });
    counter.textContent = `${count} ${count === 1 ? 'vista' : 'vistas'}`;
  }));

  function setZoom(zoomed) {
    dialog.classList.toggle('is-zoomed', zoomed);
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    zoomButton.setAttribute('aria-label', zoomed ? 'Ajustar imagen a la pantalla' : 'Ampliar imagen a su tamaño original');
    zoomButton.replaceChildren(document.createTextNode(zoomed ? 'Ajustar −' : 'Ampliar +'));
    viewerCanvas.scrollTop = 0;
    viewerCanvas.scrollLeft = 0;
  }

  function renderViewer() {
    const entry = viewerEntries[current];
    setZoom(false);
    const nextUrl = new URL(entry.src, location.href).href;
    if (viewerImage.src !== nextUrl) {
      viewerImage.classList.add('is-loading');
      viewerImage.src = entry.src;
      if (viewerImage.complete && viewerImage.naturalWidth > 0) {
        viewerImage.classList.remove('is-loading');
      }
    }
    viewerImage.alt = entry.alt;
    document.getElementById('viewer-title').textContent = entry.title;
    document.getElementById('viewer-caption').textContent = entry.caption;
    document.getElementById('viewer-counter').textContent = `${current + 1} / ${viewerEntries.length} · Android · 26 nov 2026`;
    const single = viewerEntries.length < 2;
    document.getElementById('viewer-prev').hidden = single;
    document.getElementById('viewer-next').hidden = single;
  }

  function step(direction) {
    current = (current + direction + viewerEntries.length) % viewerEntries.length;
    renderViewer();
  }

  document.querySelectorAll('[data-open]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
    viewerEntries = activeFilter === 'all' || link.classList.contains('hero-shot') ? entries : entries.filter(entry => entry.category === activeFilter);
    current = viewerEntries.findIndex(entry => entry.id === link.dataset.open);
    if (current < 0) return;
    event.preventDefault();
    lastFocus = link;
    renderViewer();
    dialog.showModal();
    document.body.classList.add('modal-open');
    document.getElementById('viewer-close').focus();
  }));

  viewerImage.addEventListener('load', () => viewerImage.classList.remove('is-loading'));
  viewerImage.addEventListener('error', () => viewerImage.classList.remove('is-loading'));
  document.getElementById('viewer-close').addEventListener('click', () => dialog.close());
  document.getElementById('viewer-prev').addEventListener('click', () => step(-1));
  document.getElementById('viewer-next').addEventListener('click', () => step(1));
  zoomButton.addEventListener('click', () => setZoom(!dialog.classList.contains('is-zoomed')));
  viewerImage.addEventListener('click', () => setZoom(!dialog.classList.contains('is-zoomed')));
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (lastFocus?.isConnected) lastFocus.focus({preventScroll: true});
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target === viewerCanvas || event.target.classList.contains('viewer-image-wrap')) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    if (event.key === 'Home') { event.preventDefault(); current = 0; renderViewer(); }
    if (event.key === 'End') { event.preventDefault(); current = viewerEntries.length - 1; renderViewer(); }
  });
})();
