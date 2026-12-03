const music = document.querySelector('[data-music-video]');
const stage = music.querySelector('[data-video-stage]');
const poster = stage.querySelector('img').cloneNode(true);
const controls = music.querySelector('[data-video-bar]');
const playButton = controls.querySelector('[data-video-toggle]');
const soundButton = controls.querySelector('[data-video-sound]');
const fullscreen = controls.querySelector('[data-video-fullscreen]');
const seek = controls.querySelector('[data-video-seek]');
const elapsed = controls.querySelector('[data-video-elapsed]');
const duration = controls.querySelector('[data-video-duration]');
const status = music.querySelector('[data-video-state]');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let apiReady;
let player;
let ready = false;
let starting = false;
let playRequested = false;
let autoStarted = false;
let progressTimer;
let scrubbing = false;

function youtubeAPI() {
  if (window.YT?.Player) return Promise.resolve();
  if (apiReady) return apiReady;
  apiReady = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(() => reject(new Error('YouTube API did not respond')), 12000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); reject(new Error('YouTube API could not load')); };
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.append(script);
  });
  return apiReady;
}

function time(value) {
  const seconds = Math.max(0, Math.floor(value || 0));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function videoStatus(message) {
  status.textContent = message;
  status.hidden = !message;
}

function syncProgress() {
  if (!ready) return;
  const total = player.getDuration() || 0;
  const current = player.getCurrentTime() || 0;
  duration.textContent = time(total);
  seek.max = Math.ceil(total) || 1;
  if (!scrubbing) {
    seek.value = Math.round(current);
    elapsed.textContent = time(current);
  }
  seek.disabled = !total;
}

function syncPlayerState(event) {
  clearInterval(progressTimer);
  const active = event.data === window.YT.PlayerState.PLAYING;
  const buffering = event.data === window.YT.PlayerState.BUFFERING && playRequested;
  playButton.textContent = active || buffering ? 'Pause' : 'Play';
  if (active) {
    videoStatus('');
    progressTimer = setInterval(syncProgress, 300);
  }
  syncProgress();
}

function videoFrame() {
  const src = new URL(`https://www.youtube-nocookie.com/embed/${stage.dataset.videoId}`);
  src.search = new URLSearchParams({ playsinline: '1', rel: '0', controls: '0', enablejsapi: '1', origin: location.origin });
  const frame = document.createElement('iframe');
  frame.src = src.href;
  frame.title = 'Dangerous by SAHVVV, official music video on YouTube';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allowFullscreen = true;
  return frame;
}

function showVideoFallback() {
  clearInterval(progressTimer);
  ready = false;
  if (player) player.destroy();
  player = undefined;
  stage.replaceChildren(poster);
  controls.hidden = true;
  videoStatus('Use the YouTube link to watch the music video.');
}

async function start() {
  if (starting || ready) return;
  starting = true;
  playButton.disabled = true;
  playButton.textContent = 'Loading';
  try {
    await youtubeAPI();
    const frame = videoFrame();
    stage.replaceChildren(frame);
    const readiness = setTimeout(showVideoFallback, 14000);
    player = new window.YT.Player(frame, { events: {
      onReady: ({ target }) => {
        clearTimeout(readiness);
        ready = true;
        playButton.disabled = false;
        playButton.textContent = 'Play';
        soundButton.disabled = false;
        target.mute();
        syncProgress();
        if (playRequested) target.playVideo();
      },
      onStateChange: syncPlayerState,
      onAutoplayBlocked: () => {
        playButton.textContent = 'Play';
        videoStatus('Select Play to start the music video.');
      },
      onError: () => { clearTimeout(readiness); showVideoFallback(); },
    } });
  } catch {
    showVideoFallback();
  }
}

function pauseVideo() {
  playRequested = false;
  if (ready) player.pauseVideo();
}

controls.hidden = false;
playButton.addEventListener('click', () => {
  if (!ready) { playRequested = true; void start(); return; }
  const state = player.getPlayerState();
  const active = state === window.YT.PlayerState.PLAYING || (state === window.YT.PlayerState.BUFFERING && playRequested);
  if (active) pauseVideo();
  else { playRequested = true; player.playVideo(); }
});

soundButton.addEventListener('click', () => {
  const enableSound = player.isMuted();
  if (enableSound) player.unMute(); else player.mute();
  soundButton.textContent = enableSound ? 'Mute' : 'Sound on';
});

seek.addEventListener('input', () => {
  scrubbing = true;
  elapsed.textContent = time(Number(seek.value));
});
seek.addEventListener('change', () => {
  player.seekTo(Number(seek.value), true);
  scrubbing = false;
});
seek.addEventListener('blur', () => { scrubbing = false; });
seek.addEventListener('pointercancel', () => { scrubbing = false; });

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await music.requestFullscreen();
  } catch { videoStatus('Full screen is unavailable in this browser.'); }
});
document.addEventListener('fullscreenchange', () => {
  fullscreen.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
});

if ('IntersectionObserver' in window) {
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .22) { pauseVideo(); return; }
    if (entry.intersectionRatio < .55 || autoStarted || starting || motion.matches || navigator.connection?.saveData) return;
    autoStarted = true;
    playRequested = true;
    void start();
  }, { threshold: [0, .22, .55] });
  visibility.observe(stage);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseVideo(); });

const viewport = document.querySelector('[data-reel-viewport]');
const reelLinks = [...viewport.querySelectorAll('[data-reel]')];
const reelDialog = document.querySelector('[data-reel-dialog]');
const reelPlayer = reelDialog.querySelector('[data-reel-player]');
const reelDirect = reelDialog.querySelector('[data-reel-direct]');
const reelTitle = document.getElementById('reel-dialog-title');
let reelOpener;

for (const link of reelLinks) {
  link.addEventListener('click', event => {
    if (!standardClick(event) || typeof reelDialog.showModal !== 'function') return;
    const id = new URL(link.href).pathname.match(/\/reel\/([\w-]+)\/$/)?.[1];
    if (!id) return;
    event.preventDefault();
    pauseVideo();
    reelOpener = link;
    reelTitle.textContent = link.dataset.title;
    reelDirect.href = link.href;
    const frame = document.createElement('iframe');
    frame.src = `https://www.instagram.com/reel/${id}/embed/`;
    frame.title = `${link.dataset.title} on Instagram`;
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    reelPlayer.replaceChildren(frame);
    reelDialog.showModal();
  });
}

reelDialog.addEventListener('close', () => {
  reelPlayer.replaceChildren();
  reelOpener?.focus({ preventScroll: true });
  reelOpener = undefined;
});

if (reelLinks.length > 1 && window.EmblaCarousel) {
  const layout = matchMedia('(max-width: 760px)');
  const navigation = document.querySelector('[data-reel-navigation]');
  const prev = navigation.querySelector('[data-reel-prev]');
  const next = navigation.querySelector('[data-reel-next]');
  let carousel;
  function updateNavigation() {
    prev.disabled = !carousel.canScrollPrev();
    next.disabled = !carousel.canScrollNext();
  }
  function syncCarousel() {
    carousel?.destroy();
    carousel = undefined;
    viewport.classList.toggle('reel-draggable', layout.matches);
    navigation.hidden = !layout.matches;
    if (!layout.matches) return;
    carousel = window.EmblaCarousel(viewport, {
      align: 'start',
      breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
    });
    carousel.on('select', updateNavigation);
    carousel.on('reInit', updateNavigation);
    updateNavigation();
  }
  prev.addEventListener('click', () => carousel?.scrollPrev(motion.matches));
  next.addEventListener('click', () => carousel?.scrollNext(motion.matches));
  layout.addEventListener('change', syncCarousel);
  syncCarousel();
}
