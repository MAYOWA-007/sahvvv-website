const launch = document.querySelector('[data-video-launch]');
launch?.addEventListener('click', (event) => {
  event.preventDefault();
  const player = document.createElement('iframe');
  player.src = 'https://www.youtube-nocookie.com/embed/Upq4jGPPyRs?autoplay=1&rel=0&playsinline=1';
  player.title = 'SAHVVV — Dangerous (Official Music Video)';
  player.width = '1120';
  player.height = '630';
  player.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.allowFullscreen = true;
  player.tabIndex = 0;
  document.getElementById('video-frame').replaceChildren(player);
  player.focus();
});
