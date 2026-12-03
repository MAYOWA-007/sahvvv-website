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

function standardClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

const videoFrame = document.getElementById('video-frame');
const launcherTemplate = videoFrame.querySelector('[data-video-launch]').cloneNode(true);
const filmTitle = document.querySelector('[data-film-title]');
const filmDirect = document.querySelector('[data-film-direct]');
const filmControls = document.querySelector('[data-film-controls]');
const filmStatus = document.querySelector('[data-film-status]');
const filmViewport = document.querySelector('[data-film-viewport]');
const films = [...document.querySelectorAll('[data-film]')];
const mobileFilmLayout = matchMedia('(max-width: 700px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let filmIndex = 0;
let filmCarousel;

function selectFilm(index) {
  if (index === filmIndex) return;
  filmIndex = index;
  const selected = films[filmIndex];
  const title = selected.dataset.title;
  for (const film of films) film.removeAttribute('aria-current');
  selected.setAttribute('aria-current', 'true');
  filmTitle.textContent = title;
  filmDirect.href = selected.href;
  filmStatus.textContent = `${filmIndex + 1} of ${films.length} · ${title}`;
  const launcher = launcherTemplate.cloneNode(true);
  launcher.href = selected.href;
  launcher.setAttribute('aria-label', `Play ${title} by SAHVVV`);
  launcher.querySelector('img').src = selected.dataset.poster;
  videoFrame.replaceChildren(launcher);
}

function moveFilm(index) {
  const target = (index + films.length) % films.length;
  filmCarousel?.scrollTo(target, reducedMotion.matches);
  selectFilm(target);
}

function syncFilmLayout() {
  filmCarousel?.destroy();
  filmCarousel = undefined;
  filmViewport.classList.remove('film-draggable');
  if (!mobileFilmLayout.matches || !window.EmblaCarousel) return;
  filmViewport.classList.add('film-draggable');
  filmCarousel = window.EmblaCarousel(filmViewport, {
    align: 'start',
    containScroll: 'keepSnaps',
    startIndex: filmIndex,
    breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
  });
  filmCarousel.on('select', api => selectFilm(api.selectedScrollSnap()));
}

syncFilmLayout();
mobileFilmLayout.addEventListener('change', syncFilmLayout);
filmControls.hidden = false;
filmStatus.textContent = `1 of ${films.length} · ${filmTitle.textContent}`;
for (const button of filmControls.querySelectorAll('[data-film-step]')) {
  button.addEventListener('click', () => moveFilm(filmIndex + Number(button.dataset.filmStep)));
}
for (const [index, film] of films.entries()) {
  film.addEventListener('click', (event) => {
    if (!standardClick(event)) return;
    event.preventDefault();
    moveFilm(index);
  });
}
filmViewport.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  moveFilm(filmIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  films[filmIndex].focus({ preventScroll: true });
});

videoFrame.addEventListener('click', (event) => {
  const launch = event.target.closest('[data-video-launch]');
  if (!launch || !standardClick(event)) return;
  const id = new URL(launch.href).searchParams.get('v');
  if (!id || !/^[\w-]{11}$/.test(id)) return;
  event.preventDefault();
  const player = document.createElement('iframe');
  player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  player.title = `${filmTitle.textContent} by SAHVVV`;
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.allowFullscreen = true;
  player.tabIndex = 0;
  videoFrame.replaceChildren(player);
  player.focus();
});

const invitation = document.querySelector('[data-invitation-dialog]');
const inviteOpen = document.querySelector('[data-invitation-open]');
inviteOpen.addEventListener('click', (event) => {
  if (!standardClick(event) || typeof invitation.showModal !== 'function') return;
  event.preventDefault();
  invitation.showModal();
});
invitation.addEventListener('close', () => inviteOpen.focus({preventScroll:true}));

const now = new Date();
const localDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
const days = (Date.UTC(2026, 11, 11) - localDay) / 86400000;
if (days > 0) {
  document.querySelector('[data-release-remaining]').textContent = `${days} ${days === 1 ? 'day' : 'days'} to release`;
} else {
  for (const link of document.querySelectorAll('[data-release-action]')) {
    const label = [...link.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
    if (label) label.nodeValue = 'Open release page ';
  }
}

const game = document.querySelector('[data-game]');
const board = game.querySelector('[data-game-board]');
const gameStatus = game.querySelector('[data-game-status]');
const symbols = [['◆','Diamond'], ['✦','Star'], ['☾','Crescent'], ['❄','Snowflake'], ['◈','Crystal'], ['●','Pearl']];
let first;
let mismatched;
let pairs;
let turns;
let timer;

function tileLabel(tile, name) {
  tile.setAttribute('aria-label', `Tile ${Number(tile.dataset.tile)+1}: ${name}`);
}

function resetGame() {
  clearTimeout(timer);
  first = null;
  mismatched = false;
  pairs = 0;
  turns = 0;
  const cards = [...symbols, ...symbols];
  for (let index = cards.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [cards[index], cards[other]] = [cards[other], cards[index]];
  }
  const tiles = cards.map(([symbol, name], index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'game-tile';
    tile.dataset.tile = index;
    tile.dataset.symbol = symbol;
    tile.dataset.name = name;
    tile.textContent = '·';
    tileLabel(tile, 'face down');
    return tile;
  });
  board.replaceChildren(...tiles);
  gameStatus.textContent = '0 of 6 pairs matched.';
}

board.addEventListener('click', (event) => {
  const tile = event.target.closest('button');
  if (!tile || mismatched || tile.hasAttribute('data-open') || tile.getAttribute('aria-disabled') === 'true') return;
  tile.setAttribute('data-open', '');
  tile.textContent = tile.dataset.symbol;
  tileLabel(tile, tile.dataset.name);
  if (!first) {
    first = tile;
    gameStatus.textContent = `${tile.dataset.name}. Reveal a second tile.`;
    return;
  }
  const previous = first;
  first = null;
  turns++;
  if (previous.dataset.symbol === tile.dataset.symbol) {
    for (const card of [previous, tile]) {
      card.setAttribute('aria-disabled', 'true');
      tileLabel(card, `${card.dataset.name}, matched`);
    }
    pairs++;
    gameStatus.textContent = pairs === 6 ? `You matched all six pairs in ${turns} turns.` : `${pairs} of 6 pairs matched.`;
    return;
  }
  mismatched = true;
  gameStatus.textContent = `${previous.dataset.name} and ${tile.dataset.name}. Try another pair.`;
  timer = setTimeout(() => {
    for (const card of [previous, tile]) {
      card.removeAttribute('data-open');
      card.textContent = '·';
      tileLabel(card, 'face down');
    }
    mismatched = false;
  }, 850);
});

game.querySelector('[data-game-reset]').addEventListener('click', resetGame);
resetGame();
game.hidden = false;
