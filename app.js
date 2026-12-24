(() => {
  const story = document.getElementById('story');
  const pages = [...document.querySelectorAll('.page')];
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const current = document.getElementById('current');
  const total = document.getElementById('total');
  const progress = document.getElementById('progress');
  let active = 0;

  total.textContent = String(pages.length).padStart(2, '0');
  pages.forEach((page, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `${index + 1} ஆம் பக்கம்: ${page.dataset.title || ''}`);
    dot.addEventListener('click', () => go(index));
    progress.appendChild(dot);
  });
  const dots = [...progress.children];

  function go(index) {
    active = Math.max(0, Math.min(pages.length - 1, index));
    pages[active].scrollIntoView({ behavior: 'smooth', block: 'start' });
    update();
  }
  function update() {
    current.textContent = String(active + 1).padStart(2, '0');
    prev.disabled = active === 0;
    next.disabled = active === pages.length - 1;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === active));
  }
  prev.addEventListener('click', () => go(active - 1));
  next.addEventListener('click', () => go(active + 1));
  document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => go(active + 1)));
  document.querySelectorAll('[data-restart]').forEach(button => button.addEventListener('click', () => go(0)));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.55) {
        active = pages.indexOf(entry.target);
        update();
      }
    });
  }, { root: story, threshold: [0.55, 0.75] });
  pages.forEach(page => observer.observe(page));

  document.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'PageDown') go(active + 1);
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') go(active - 1);
  });

  const shareButton = document.getElementById('share-page');
  const shareStatus = document.getElementById('share-status');
  if (shareButton) {
    shareButton.addEventListener('click', async () => {
      const shareData = {
        title: 'அன்பின் பரிசு | New Creation Church',
        text: 'New Creation Church வழங்கும் அன்பின் பரிசை நண்பர்களுடன் பகிர்ந்துகொள்ளுங்கள்.',
        url: window.location.href
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(shareData.url);
          if (shareStatus) shareStatus.textContent = 'இணைப்பு நகலெடுக்கப்பட்டது. நண்பர்களுடன் பகிருங்கள்.';
        } else {
          window.prompt('இந்த இணைப்பை நகலெடுத்து பகிருங்கள்:', shareData.url);
        }
      } catch (error) {
        if (error && error.name !== 'AbortError' && shareStatus) {
          shareStatus.textContent = 'பகிர முடியவில்லை. இணைப்பை நகலெடுத்து பகிருங்கள்.';
        }
      }
    });
  }
  update();
})();
