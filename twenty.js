const menu = document.querySelector('[data-menu]');
const menuSummary = menu.querySelector('summary');

menu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.open) {
    event.preventDefault();
    menu.open = false;
    menuSummary.focus();
  }
});

menu.addEventListener('click', (event) => {
  const link = event.target.closest('nav a');
  if (link) {
    menu.open = false;
    const section = document.getElementById(link.hash.slice(1));
    section?.setAttribute('tabindex', '-1');
    section?.focus({ preventScroll: true });
  }
});

document.addEventListener('pointerdown', (event) => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});

const dialog = document.querySelector('[data-artwork-dialog]');
const cover = dialog.querySelector('[data-full-image]');
const coverError = dialog.querySelector('[data-artwork-error]');
let opener;

cover.addEventListener('error', () => { coverError.hidden = false; });
cover.addEventListener('load', () => { coverError.hidden = true; });

for (const link of document.querySelectorAll('[data-artwork-open]')) {
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    opener = link;
    cover.src = cover.dataset.fullImage;
    dialog.showModal();
  });
}

dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const { top, right, bottom, left } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
    dialog.close();
  }
});

dialog.addEventListener('close', () => {
  opener?.focus({ preventScroll: true });
  opener = null;
});

const spotifyPreview = document.querySelector('[data-spotify-preview]');
const spotifyEmbed = spotifyPreview.querySelector('[data-spotify-embed]');
spotifyPreview.hidden = false;

spotifyPreview.addEventListener('toggle', () => {
  if (!spotifyPreview.open) {
    spotifyEmbed.replaceChildren();
    return;
  }

  const player = document.createElement('iframe');
  player.src = 'https://open.spotify.com/embed/album/4fiudOYmfenqtf5FJeO9gN?theme=0';
  player.title = 'Dangerous preview on Spotify';
  player.allow = 'encrypted-media; fullscreen; picture-in-picture';
  spotifyEmbed.replaceChildren(player);
});

const launch = document.querySelector('[data-video-launch]');

launch.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const player = document.createElement('iframe');
  player.src = 'https://www.youtube-nocookie.com/embed/Upq4jGPPyRs?autoplay=1&rel=0&playsinline=1';
  player.title = 'SAHVVV — Dangerous (Official Music Video)';
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.allowFullscreen = true;
  player.tabIndex = 0;
  document.getElementById('video-frame').replaceChildren(player);
  player.focus();
});
