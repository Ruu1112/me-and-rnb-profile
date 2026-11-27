function action(label, className, handler) {
  const button = makeElement('button', className, label);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}
function externalLink(label, url) {
  const link = makeElement('a', 'listen', label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

const introScene = byId('home');
const introPin = introScene.querySelector('.intro-pin');
const aboutStage = byId('aboutStage');
const albumScene = byId('albums');
const albumPin = albumScene.querySelector('.album-pin');
const reel = byId('albumReel');
const contactScene = byId('contact');
const contactPin = contactScene.querySelector('.contact-pin');
const clamp = value => Math.max(0, Math.min(1, value));
const mix = (from, to, progress) => from + (to - from) * progress;

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

byId('openProfile').addEventListener('click', () => {
  const { title, photo, text } = portfolio.profile;
  const panel = makeElement('article', 'paper-detail profile-detail');
  const heading = makeElement('header', 'profile-heading');
  heading.append(
    makeElement('h2', 'editorial-title', title),
    makeElement('p', 'profile-name', portfolio.name),
  );
  const copy = makeElement('div', 'profile-scroll');
  copy.tabIndex = 0;
  copy.setAttribute('role', 'region');
  copy.setAttribute('aria-label', '自我介绍正文，可滚动');
  copy.append(makeElement('p', 'profile-text', text));
  panel.append(heading, copy);
  if (photo) {
    const image = makeElement('img');
    image.src = photo;
    image.alt = portfolio.name;
    copy.append(image);
  }
  const startMusic = decorateProfile(panel);
  openDetail(panel, title);
  startMusic?.();
});

byId('albumIntro').textContent = portfolio.albums.intro;
portfolio.albums.items.forEach(album => {
  const { title, artist, image } = album;
  const cover = makeElement('figure', 'album');
  const button = makeElement('button', 'album-open');
  button.type = 'button';
  button.setAttribute('aria-label', '打开 ' + title + ' 的专辑内页');
  const artwork = makeElement('img');
  artwork.src = image;
  artwork.alt = '';
  const cue = makeElement('span', 'album-open-cue', 'Open Liner Notes');
  cue.setAttribute('aria-hidden', 'true');
  button.append(artwork, cue);
  button.addEventListener('click', () => openAlbum(album));
  cover.append(button, makeElement('figcaption', '', [title, artist].filter(Boolean).join(' · ')));
  reel.append(cover);
});

function openAlbum({title, artist, image, entry, moment, url, description, year}) {
  const page = makeElement('article', 'liner-note');
  const artwork = makeElement('img');
  artwork.src = image;
  artwork.alt = '';
  const copy = makeElement('div', 'liner-copy');
  copy.append(makeElement('h2', 'editorial-title', title));
  if (artist) copy.append(makeElement('p', 'liner-artist', [artist, year].filter(Boolean).join(' · ')));
  if (description) copy.append(makeElement('p', 'album-description', description));
  if (entry) {
    const lead = makeElement('div', 'liner-lead');
    lead.append(makeElement('h3', '', 'Start Here'), makeElement('p', '', entry));
    copy.append(lead);
  }
  if (moment) copy.append(makeElement('h3', '', '聆听线索'), makeElement('p', '', moment));
  if (url) {
    const link = makeElement('a', 'listen', '试听这张专辑');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    copy.append(link);
  }
  page.append(artwork, copy);
  openDetail(page, title);
}

function openSound(title, sound) {
  const panel = makeElement('article', 'paper-detail');
  panel.append(makeElement('h2', 'editorial-title', title));
  if (sound.note) panel.append(makeElement('p', '', sound.note));
  if (sound.src) {
    const player = makeElement(sound.type === 'video' ? 'video' : 'audio');
    player.controls = true;
    player.preload = 'metadata';
    if (sound.type === 'video') player.playsInline = true;
    if (sound.start) player.addEventListener('loadedmetadata', () => {
      player.currentTime = Math.min(sound.start, player.duration);
    }, { once: true });
    player.src = sound.src;
    panel.append(player);
  }
  openDetail(panel, title);
}

function videoCard(item) {
  const button = makeElement('button', 'video-cover');
  button.type = 'button';
  button.setAttribute('aria-label', '观看' + item.title);
  const image = makeElement('img');
  image.src = item.poster;
  image.alt = '';
  image.loading = 'lazy';
  button.append(image, makeElement('span', 'video-play', '播放视频'));
  button.addEventListener('click', () => {
    stopMedia(document);
    const panel = makeElement('article', 'paper-detail video-detail');
    panel.append(makeElement('p', 'eyebrow', 'BILIBILI / MUSIC VIDEO'), makeElement('h2', 'editorial-title', item.title));
    const frame = makeElement('iframe', 'official-video');
    frame.title = item.title;
    frame.src = 'https://player.bilibili.com/player.html?isOutside=true&bvid=' + encodeURIComponent(item.bvid) + '&cid=' + encodeURIComponent(item.cid) + '&p=1&autoplay=0&danmaku=0';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    panel.append(frame);
    if (item.note) panel.append(makeElement('p', 'video-note', item.note));
    panel.append(externalLink('在哔哩哔哩观看', item.url), makeElement('p', 'video-access-note', '由哔哩哔哩提供播放；若加载异常，可打开视频原页观看。'));
    openDetail(panel, item.title, 'video');
  });
  return button;
}

const { title: filmTitle, src: filmSource, poster: filmPoster } = portfolio.galleryFeature;
byId('galleryFilmCaption').textContent = filmTitle;
if (portfolio.galleryFeature.bvid) {
  byId('galleryFilm').replaceChildren(videoCard(portfolio.galleryFeature));
} else if (filmSource) {
  const video = makeElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.src = filmSource;
  if (filmPoster) video.poster = filmPoster;
  byId('galleryFilm').replaceChildren(video);
} else if (filmPoster) {
  const image = makeElement('img');
  image.src = filmPoster;
  image.alt = filmTitle;
  byId('galleryFilm').replaceChildren(image);
}

const mediaWall = byId('mediaWall');
mediaWall.classList.toggle('media-wall-empty', portfolio.gallery.length === 0);
if (portfolio.gallery.length) {
  const galleryDecor = [
    ['a908312c-d363-49d7-848c-68490e50732e.webp', 'wall-flower'],
    ['a62e1667-aab6-4dcb-b393-b462cc92886c.webp', 'wall-star'],
    ['99a53b6b-9fc1-4e7b-a21a-9d18e0dc14d4.webp', 'wall-journal'],
    ['3ce413bf-9934-4ba0-8bee-09ce1661ec1d.webp', 'wall-silver'],
  ];
  for (const [asset, position] of galleryDecor) {
    const ornament = makeElement('img', 'wall-ornament ' + position);
    ornament.src = portfolio.decorations[asset] || assetRoot + asset;
    ornament.alt = '';
    mediaWall.append(ornament);
  }
}
portfolio.gallery.forEach(item => {
  const piece = makeElement('figure', 'media-piece media-' + item.type);
  piece.style.setProperty('--tilt', item.tilt || '0deg');
  if (item.ratio) piece.style.setProperty('--ratio', item.ratio);
  let media;
  if (item.type === 'photo' && item.src) {
    media = makeElement('img');
    media.src = item.src;
    media.alt = item.alt || item.title || '';
    media.loading = 'lazy';
  } else if (item.type === 'video' && item.bvid) {
    media = videoCard(item);
  } else if (item.type === 'video' && item.src) {
    media = makeElement('video');
    media.controls = true;
    media.playsInline = true;
    media.preload = 'metadata';
    if (item.src) media.src = item.src;
    if (item.poster) media.poster = item.poster;
  } else if (item.type === 'video' && item.poster) {
    media = makeElement('img');
    media.src = item.poster;
    media.alt = '视频封面';
    media.loading = 'lazy';
  } else if (item.type === 'lyrics') {
    media = makeElement('blockquote', '', item.text);
  } else if (item.type === 'audio' && item.src) {
    media = makeElement('audio');
    media.controls = true;
    media.preload = 'metadata';
    media.src = item.src;
    media.setAttribute('aria-label', item.title || '歌曲播放');
  } else if (item.type === 'embed' && item.src) {
    media = makeElement('iframe');
    media.title = item.title || '歌曲播放器';
    media.src = item.src;
    media.loading = 'lazy';
    media.allow = 'encrypted-media; fullscreen; picture-in-picture';
  } else {
    media = makeElement('div', 'media-placeholder', item.type === 'video' ? '视频位置' : '照片位置');
  }
  piece.append(media);
  if (item.title) piece.append(makeElement('figcaption', '', item.title));
  if (item.type === 'audio' && item.url) piece.append(externalLink('收听完整歌曲', item.url));
  if (item.sound) {
    const sound = makeElement('button', 'sound-link', item.sound.label);
    sound.type = 'button';
    sound.addEventListener('click', () => openSound(item.title, item.sound));
    piece.append(sound);
  }
  mediaWall.append(piece);
});

// Fixed-size sheets: reveal their lower edges first, then pull and spread.
const pageOrigins = [
  [600,70,5], [360,110,-7], [610,85,6], [660,180,-6],
];
const paperPullDistances = [120,150,70,50];
const easePaper = value => { const t = clamp(value); return t*t*(3-2*t); };
function paperPose(index, intro, to) {
  const from = pageOrigins[index];
  const pull = easePaper((intro - (.04 + index*.015)) / .31);
  const spread = easePaper((intro - (.35 + index*.025)) / (.57 - index*.025));
  return [
    mix(from[0],to[0],spread),
    mix(from[1] + paperPullDistances[index]*pull,to[1],spread),
    to[2], to[3], mix(from[2],to[4],spread),
  ];
}
const papers = [...aboutStage.querySelectorAll('.about-paper, .pink-paper')].map((paper,index) => ({
  paper, index,
  to:['x','y','w','h','r'].map(property => parseFloat(paper.style.getPropertyValue('--'+property))),
}));
const letters = [
  [byId('contactCard'), 270, 260, .86, 1],
  [byId('contactMessage'), 0, 230, .88, 10],
  [byId('contactPhoto'), -320, 330, .79, 4],
  ...[...byId('contactStage').querySelectorAll('img.envelope-letter')].map(image => [image, 0, 140, .91, 0]),
];
let albumDistance = 0;
let frame = 0;

function sceneProgress(scene, pin) {
  const offset = parseFloat(getComputedStyle(pin).top);
  const distance = scene.offsetHeight - pin.offsetHeight;
  return distance > 0 ? clamp((offset - scene.getBoundingClientRect().top) / distance) : 1;
}

const chapterLinks = [...document.querySelectorAll('header nav a[href^="#"]')].map(link => ({
  link, target: byId(link.hash.slice(1)),
}));
let currentChapter;

function updateChapterNavigation() {
  const headerBottom = document.querySelector('header').getBoundingClientRect().bottom;
  let current = chapterLinks[0];
  for (const chapter of chapterLinks) {
    if (chapter.target.getBoundingClientRect().top <= headerBottom + 2) current = chapter;
  }
  if (current === currentChapter) return;
  currentChapter?.link.removeAttribute('aria-current');
  current.link.setAttribute('aria-current', 'location');
  currentChapter = current;
}

function renderScenes() {
  updateChapterNavigation();
  frame = 0;
  const intro = reducedMotion.matches ? 1 : sceneProgress(introScene, introPin);
  const cover = easePaper((intro - .23) / .61);
  aboutStage.style.setProperty('--packed-scale', mix(1.04,1,cover));
  introPin.classList.toggle('cover-withdrawn', cover > .75 && !reducedMotion.matches);
  // The cover physically exits upwards. The underlying text never fades in.
  introPin.style.setProperty('--cover-opacity', 1);
  introPin.style.setProperty('--cover-offset', (-1.12*introPin.clientHeight*cover) + 'px');
  aboutStage.style.setProperty('--detail-opacity', 1);
  aboutStage.style.setProperty('--story-ornament-opacity',easePaper((intro-.60)/.30));
  aboutStage.inert = intro < .78;
  for (const {paper,to,index} of papers) {
    const pose = paperPose(index,intro,to);
    ['x','y','w','h','r'].forEach((property,axis) => {
      paper.style.setProperty('--live-'+property,pose[axis]+(axis===4?'deg':''));
    });
    paper.style.setProperty('--live-z',[4,6,3,5][index]);
  }
  reel.style.setProperty('--reel-x', (-albumDistance * sceneProgress(albumScene, albumPin)) + 'px');
  if (reducedMotion.matches) reel.style.setProperty('--reel-x', '0px');
  const contact = reducedMotion.matches ? 1 : sceneProgress(contactScene, contactPin);
  contactScene.classList.toggle('envelope-ready', contact > .82);
  const contents = byId('envelopeContents');
  if (contents) {
    contents.style.setProperty('--pack-left', mix(25,0,contact) + '%');
    contents.style.setProperty('--pack-right', mix(25,0,contact) + '%');
    contents.style.setProperty('--pack-top', mix(32,0,contact) + '%');
  }
  for (const [letter,x,y,scale,turn] of letters) {
    letter.style.setProperty('--letter-x', ((1-contact)*x*byId('contactStage').clientWidth/1280) + 'px');
    letter.style.setProperty('--letter-y', ((1-contact)*y*byId('contactStage').clientHeight/700) + 'px');
    letter.style.setProperty('--letter-scale', mix(scale,1,contact));
    letter.style.setProperty('--letter-turn', ((1-contact)*turn) + 'deg');
  }
}

function requestRender() {
  if (!frame) frame = requestAnimationFrame(renderScenes);
}
function measureScenes() {
  const slow = !reducedMotion.matches;
  albumDistance = Math.max(0, reel.scrollWidth - reel.parentElement.clientWidth);
  introScene.style.height = slow ? (introPin.offsetHeight + Math.max(720,innerHeight * 1.5)) + 'px' : 'auto';
  albumScene.style.height = (albumPin.offsetHeight + (slow ? albumDistance : 0)) + 'px';
  contactScene.style.height = (contactPin.offsetHeight + (slow ? Math.max(370,innerHeight * .75) : 0)) + 'px';
  reel.parentElement.style.overflowX = slow ? 'hidden' : 'auto';
  requestRender();
}
window.addEventListener('scroll', requestRender, {passive:true});
window.addEventListener('resize', measureScenes);
reducedMotion.addEventListener('change', measureScenes);
measureScenes();
