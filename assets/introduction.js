(() => {
  function followLegacyPlaygroundLink() {
    if (location.hash !== '#playground' && location.hash !== '#reading') return false;
    location.replace('playground.html' + location.search + location.hash);
    return true;
  }
  if (followLegacyPlaygroundLink()) return;
  window.addEventListener('hashchange', followLegacyPlaygroundLink);

  const film = document.getElementById('ik-title-film');
  const filmToggle = document.getElementById('ik-title-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function updateFilmToggle() {
    const playing = !film.paused;
    const chinese = document.documentElement.lang.startsWith('zh');
    filmToggle.dataset.playing = String(playing);
    filmToggle.setAttribute('aria-label', playing
      ? (chinese ? '暫停動畫' : 'Pause animation')
      : (chinese ? '播放動畫' : 'Play animation'));
  }

  function playFilm() {
    film.play().catch(updateFilmToggle);
  }

  film.addEventListener('play', updateFilmToggle);
  film.addEventListener('pause', updateFilmToggle);
  window.addEventListener('languagechange', updateFilmToggle);
  filmToggle.addEventListener('click', () => {
    if (film.paused) playFilm();
    else film.pause();
  });
  updateFilmToggle();
  filmToggle.hidden = false;
  if (!reducedMotion.matches) playFilm();
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) film.pause();
  });

  const preview = document.getElementById('mereq-preview');
  const iframe = document.getElementById('mereq-player');
  const offlineNote = document.getElementById('mereq-offline');
  if (!navigator.onLine) return;
  let hasPreview = false;
  preview.addEventListener('load', () => {
    hasPreview = true;
    showVideo(!iframe.hidden);
  });
  preview.src = preview.dataset.src;
  if (location.protocol === 'file:') return;
  const clip = { videoId: 'Cog_cH90_80', startSeconds: 81, endSeconds: 103 };
  function showVideo(visible) {
    iframe.hidden = !visible;
    preview.hidden = visible || !hasPreview;
    offlineNote.hidden = visible || hasPreview;
  }

  function loadDemo() {
    window.onYouTubeIframeAPIReady = () => {
      const url = new URL('https://www.youtube-nocookie.com/embed/' + clip.videoId);
      url.search = new URLSearchParams({
        enablejsapi:'1', origin:location.origin, start:clip.startSeconds, end:clip.endSeconds,
        autoplay:reducedMotion.matches ? '0' : '1', mute:'1', playsinline:'1', rel:'0'
      });
      iframe.src = url.href;
      new YT.Player(iframe, {
        events: {
          onReady({ target }) {
            showVideo(true);
            target.mute();
            if (!reducedMotion.matches) target.playVideo();
          },
          onStateChange({ data, target }) {
            if (data === YT.PlayerState.ENDED && !reducedMotion.matches) target.loadVideoById(clip);
          },
          onError() { showVideo(false); }
        }
      });
    };
    const api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    document.head.append(api);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        loadDemo();
      }
    });
    observer.observe(preview.parentElement);
  } else {
    loadDemo();
  }
})();
