(() => {
  const film = document.getElementById('ik-title-film');
  const button = document.getElementById('title-play');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    const file = document.getElementById('title-file');
    file.download = 'IK-in-motion.mp4';
    file.querySelector('[data-lang-en]').textContent = 'Download MP4';
    file.querySelector('[data-lang-zh]').textContent = '下載 MP4';
  }
  function showControl() {
    const labels = film.ended ? ['Replay','重播'] : film.paused ? ['Play','播放'] : ['Pause','暫停'];
    button.querySelector('[data-lang-en]').textContent = labels[0];
    button.querySelector('[data-lang-zh]').textContent = labels[1];
  }
  if (film.canPlayType('video/mp4')) {
    button.hidden = false;
    for (const event of ['play','pause','ended']) film.addEventListener(event, showControl);
    function play() { film.play().catch(showControl); }
    button.addEventListener('click', () => {
      if (film.ended) film.currentTime = 0;
      if (film.paused) play(); else film.pause();
    });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) film.pause();
    });
    film.addEventListener('error', () => { button.hidden = true; });
    if (!reducedMotion.matches) play();
  }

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
