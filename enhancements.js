/* Shared interactions for the listening archive. No remote services required. */
function pager(index, total, previous, next, label) {
  const row = makeElement('div', 'detail-pager');
  row.setAttribute('aria-label', label);
  const before = action('上一' + label, 'paper-action', previous);
  const after = action('下一' + label, 'paper-action', next);
  before.disabled = index === 0;
  after.disabled = index === total - 1;
  const status = makeElement('span', 'pager-status', `${index + 1} / ${total}`);
  status.setAttribute('aria-live', 'polite');
  row.append(before, status, after);
  return row;
}
function openTrack(index, direction = 0) {
  if (index < 0 || index >= portfolio.tracks.length) return;
  const track = portfolio.tracks[index];
  const panel = makeElement('article', 'track-detail');
  panel.dataset.direction = direction < 0 ? 'previous' : 'next';
  panel.append(makeElement('p', 'eyebrow', 'TRACK NOTES / SIDE ' + (track.side || (index < 4 ? 'A' : 'B'))));
  panel.append(trackCard(track, index, true));
  if (track.personalNote) panel.append(makeElement('p', 'personal-note', track.personalNote));
  if (track.listeningFocus?.length) {
    const guide = makeElement('section', 'track-listening-guide');
    guide.append(makeElement('h3', '', '这一遍，可以听什么'));
    const list = makeElement('ol');
    track.listeningFocus.forEach(note => list.append(makeElement('li', '', note)));
    guide.append(list); panel.append(guide);
  }
  if (track.audio) {
    const player = makeElement('audio');
    player.src = track.audio;
    player.controls = true;
    player.preload = 'metadata';
    player.setAttribute('aria-label', track.title + ' 试听');
    panel.append(player);
  }
  const navigate = delta => {
    openTrack(index + delta, delta);
    dialog.querySelector('.detail-pager button:' + (delta < 0 ? 'first-child' : 'last-child'))?.focus({preventScroll:true});
  };
  panel.append(pager(index, portfolio.tracks.length, () => navigate(-1), () => navigate(1), '首'));
  openDetail(panel, track.title, 'track');
  detailStep = navigate;
}
// Keep the two-by-two arrangement while giving each side one focal card.
for (const [side, container] of sides) {
  const cards = [...container.children];
  const tracks = portfolio.tracks.filter((track, index) => (track.side || (index < 4 ? 'A' : 'B')) === side);
  const selected = tracks.findIndex(track => track.featured);
  cards.forEach((card, index) => {
    card.classList.toggle('featured-track', index === (selected < 0 ? 0 : selected));
    if (index === (selected < 0 ? 0 : selected)) {
      card.querySelector('.card-meta').prepend(makeElement('span', 'featured-label', 'PERSONAL PICK'));
      if (tracks[index].personalNote) card.querySelector('.card-copy').append(makeElement('span', 'pick-note', tracks[index].personalNote));
    }
  });
}

// Native players share a single audio focus, including players created in dialogs.
document.addEventListener('play', event => {
  const current = event.target;
  if (!(current instanceof HTMLMediaElement) || current.paused) return;
  document.querySelectorAll('audio, video').forEach(player => {
    if (player !== current && !player.paused) player.pause();
  });
}, true);

mountRepeatPlayer();

// Build a single photo sequence from both the collage and media wall.
const photoSequence = [];
function registerPhoto(image, item) {
  if (!item.src || !image) return;
  const index = photoSequence.length;
  photoSequence.push(item);
  const button = action('', 'photo-open', () => openPhoto(index));
  button.setAttribute('aria-label', '放大查看：' + item.title);
  image.replaceWith(button);
  button.append(image);
}
for (const [id, src] of Object.entries(portfolio.photos)) {
  if (!src || !byId(id)?.closest('#galleryStage')) continue;
  const image = byId(id).querySelector('img');
  const metadata = portfolio.photoNotes?.[id] || {};
  registerPhoto(image, {src, title: metadata.title || image?.alt || '听歌照片', date: metadata.date, note: metadata.note, source: metadata.source});
}
const wallPhotos = [...mediaWall.querySelectorAll('.media-photo')];
portfolio.gallery.filter(item => item.type === 'photo').forEach((item, index) => {
  registerPhoto(wallPhotos[index]?.querySelector('img'), item);
});
function openPhoto(index, direction = 0) {
  if (index < 0 || index >= photoSequence.length) return;
  const item = photoSequence[index];
  const panel = makeElement('article', 'photo-detail');
  panel.dataset.direction = direction < 0 ? 'previous' : 'next';
  const image = makeElement('img', 'full-photo'); image.src = item.src; image.alt = item.alt || item.title || '照片';
  const viewport = makeElement('div', 'photo-viewport'); viewport.append(image);
  const description = makeElement('div', 'photo-description');
  description.append(makeElement('p', 'eyebrow', 'FROM THE LISTENING ARCHIVE'), makeElement('h2', 'editorial-title', item.title));
  if (item.date) description.append(makeElement('p', 'photo-date', item.date));
  if (item.note) description.append(makeElement('p', 'photo-note', item.note));
  if (item.source) description.append(externalLink('查看原始出处', item.source));
  const navigate = delta => {
    openPhoto(index + delta, delta);
    dialog.querySelector('.detail-pager button:' + (delta < 0 ? 'first-child' : 'last-child'))?.focus({preventScroll:true});
  };
  panel.append(viewport, description, pager(index, photoSequence.length, () => navigate(-1), () => navigate(1), '张'));
  let touchStart;
  viewport.addEventListener('touchstart', event => {
    if (event.touches.length === 1) touchStart = {x:event.touches[0].clientX, y:event.touches[0].clientY};
    else touchStart = null;
  }, {passive:true});
  viewport.addEventListener('touchend', event => {
    if (!touchStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) navigate(dx < 0 ? 1 : -1);
  }, {passive:true});
  viewport.addEventListener('touchcancel', () => { touchStart = null; }, {passive:true});
  openDetail(panel, item.title, 'photo');
  detailStep = navigate;
}

if (portfolio.contactNote) byId('contactText').append(makeElement('p', 'contact-note-copy', portfolio.contactNote));
const footer = makeElement('footer', 'archive-footer');
footer.append(makeElement('p', '', 'Me & R&B · ruu 的私人听歌档案'), externalLink('素材出处与摄影署名', 'sources.html'));
document.querySelector('main').after(footer);
dialog.addEventListener('keydown', event => {
  if (!detailStep || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault(); detailStep(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

const gift = portfolio.giftPlaylist;
if (gift?.items?.length) {
  const trigger = action('', 'gift-tab', () => {
    const panel = makeElement('article', 'gift-detail paper-detail');
    panel.append(makeElement('p', 'eyebrow', 'ENCLOSED WITH LOVE'), makeElement('h2', 'editorial-title', gift.title), makeElement('p', 'gift-intro', gift.intro));
    const list = makeElement('ol', 'gift-list');
    gift.items.forEach(track => {
      const entry = makeElement('li');
      entry.append(makeElement('h3', '', track.title), makeElement('p', 'gift-artist', track.artist), makeElement('p', '', track.note));
      if (track.url) entry.append(externalLink('听这首歌', track.url));
      list.append(entry);
    });
    panel.append(list);
    trigger.classList.add('gift-open');
    openDetail(panel, gift.title, 'playlist');
  });
  trigger.id = 'giftPlaylist';
  trigger.append(makeElement('span', 'eyebrow', 'A LITTLE SOMETHING FOR YOU'), makeElement('span', 'gift-tab-title', 'Take a Playlist'), makeElement('span', 'gift-tab-hint', '抽出随信歌单'));
  // A separate pocket below the envelope keeps the ticket reachable on narrow screens.
  const pocket = makeElement('div', 'gift-pocket'); pocket.append(trigger);
  contactPin.append(pocket);
}

byId('recommendSong').addEventListener('click', () => {
  const panel = makeElement('article', 'paper-detail recommendation');
  panel.append(makeElement('p', 'eyebrow', 'SEND A SONG BACK'), makeElement('h2', 'editorial-title', 'Recommend a Track'));
  const form = makeElement('form');
  for (const [key, label] of [['track','歌名'], ['artist','歌手'], ['url','歌曲链接（可选）'], ['note','想推荐它的原因']]) {
    const field = makeElement('label', '', label);
    const input = makeElement(key === 'note' ? 'textarea' : 'input');
    input.name = key; input.required = key === 'track';
    if (key === 'url') { input.type = 'url'; input.placeholder = 'https://'; }
    if (key === 'note') input.rows = 3;
    field.append(input); form.append(field);
  }
  const submit = makeElement('button', 'paper-action', '生成推荐文案');
  submit.type = 'submit';
  const draft = makeElement('textarea', 'recommend-draft');
  draft.readOnly = true; draft.hidden = true; draft.rows = 5; draft.setAttribute('aria-label', '推荐文案');
  const status = makeElement('p', 'copy-status'); status.setAttribute('role','status');
  const copy = action('复制推荐文案', 'paper-action', async () => {
    let copied = false;
    try { await navigator.clipboard.writeText(draft.value); copied = true; }
    catch {
      draft.focus(); draft.select();
      try { copied = document.execCommand('copy'); } catch {}
    }
    status.textContent = copied ? '已复制，可以分享这首歌了。' : '文案已选中，请使用复制快捷键。';
  });
  copy.hidden = true;
  const email = portfolio.email ? action('打开邮件草稿', 'paper-action', () => {
    location.href = 'mailto:' + portfolio.email + '?subject=' + encodeURIComponent('给你的 R&B 推荐') + '&body=' + encodeURIComponent(draft.value);
  }) : null;
  if (email) email.hidden = true;
  form.append(submit, draft, copy);
  if (email) form.append(email);
  form.append(status);
  form.addEventListener('input', () => {
    draft.hidden = true; copy.hidden = true; if (email) email.hidden = true; status.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const title = [data.get('track').trim(), data.get('artist').trim()].filter(Boolean).join(' — ');
    if (!data.get('track').trim()) { form.elements.track.setCustomValidity('请填写歌名'); form.elements.track.reportValidity(); return; }
    draft.value = [title, data.get('url').trim(), data.get('note').trim()].filter(Boolean).join('\n\n');
    draft.hidden = false; copy.hidden = false; if (email) email.hidden = false;
    status.textContent = '文案已生成，可以复制。';
  });
  form.elements.track.addEventListener('input', () => form.elements.track.setCustomValidity(''));
  panel.append(form);
  openDetail(panel, 'Recommend a Track');
});


function decorateProfile(panel) {
  const stars = makeElement('div', 'profile-stars');
  stars.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 22; i++) {
    const star = makeElement('span', 'falling-star', '✦');
    star.style.setProperty('--star-left', ((i * 37 + 9) % 100) + '%');
    star.style.setProperty('--star-size', (7 + i % 4 * 3) + 'px');
    star.style.setProperty('--star-duration', (9 + i % 6) + 's');
    star.style.setProperty('--star-delay', (-i * 1.31) + 's');
    star.style.setProperty('--star-drift', ((i % 2 ? 1 : -1) * (12 + i % 5 * 7)) + 'px');
    stars.append(star);
  }
  panel.append(stars);
  const music = portfolio.profile.music;
  if (!music?.src) return null;
  const player = makeElement('audio', 'profile-music');
  player.src = music.src;
  player.preload = 'metadata';
  player.loop = true;
  const bar = makeElement('div', 'profile-music-bar');
  const label = makeElement('span', '', music.title || '背景音乐');
  const toggle = action('播放音乐', 'profile-music-toggle', () => {
    if (player.paused) playMusic(); else player.pause();
  });
  const status = makeElement('span', 'profile-music-status');
  status.setAttribute('role', 'status');
  function playMusic() {
    player.play().catch(() => {
      toggle.textContent = '播放音乐';
      status.textContent = player.error ? '音乐暂时无法播放' : '点击播放音乐';
    });
  }
  player.addEventListener('playing', () => { toggle.textContent = '暂停音乐'; status.textContent = ''; });
  player.addEventListener('pause', () => { toggle.textContent = '播放音乐'; });
  player.addEventListener('error', () => { toggle.textContent = '重试播放'; status.textContent = '音乐暂时无法播放'; });
  bar.append(label, toggle, status);
  if (music.url) bar.append(externalLink('完整歌曲', music.url));
  panel.querySelector('.profile-heading').append(bar);
  panel.append(player);
  return playMusic;
}
