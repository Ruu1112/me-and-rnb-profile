/* Editorial paper details; existing playback and envelope animation remain in charge. */
(() => {
  document.querySelectorAll('.tape-side .card').forEach((card, index) => {
    card.style.setProperty('--paper-tilt', (index % 2 ? 1 : -1) + 'deg');
    const cover = card.querySelector('.cover');
    const tape = document.createElement('span');
    tape.className = 'sleeve-tape'; tape.setAttribute('aria-hidden', 'true');
    cover.append(tape);
    if (card.classList.contains('featured-track')) {
      const stamp = document.createElement('span');
      stamp.className = 'pick-stamp'; stamp.textContent = 'ruu’s\npick';
      stamp.setAttribute('aria-hidden', 'true'); card.append(stamp);
    }
  });
  const intro = document.querySelector('#albumIntro');
  const index = document.createElement('article');
  index.className = 'album-index';
  const label = document.createElement('span'); label.className = 'index-label'; label.textContent = 'FROM MY RECORD SHELF';
  const title = document.createElement('h3'); title.textContent = '我的唱片索引';
  const list = document.createElement('ol');
  portfolio.albums.items.slice(0, 3).forEach(album => {
    const row = document.createElement('li'); row.textContent = album.title; list.append(row);
  });
  intro.before(index); index.append(label, title, intro, list);
  const note = document.createElement('span'); note.className = 'index-signature'; note.textContent = 'Keep listening, ruu'; index.append(note);
  const decoration = document.createElement('img');
  decoration.src = 'media/envelope-collage.png';
  decoration.alt = '';
  const contactCard = document.querySelector('#contactCard');
  contactCard.replaceChildren(decoration);
  contactCard.classList.add('organic-insert');
  contactCard.setAttribute('aria-hidden', 'true');
  const postage = document.createElement('span'); postage.className = 'postage-mark'; postage.textContent = 'R&B\nPOST'; postage.setAttribute('aria-hidden', 'true'); document.querySelector('#contactMessage').append(postage);
  document.querySelector('#recommendSong').textContent = '留一首歌给我';
  const ornaments = [
    ['assets/a908312c-d363-49d7-848c-68490e50732e.webp', 'collage-flower'],
    ['assets/a62e1667-aab6-4dcb-b393-b462cc92886c.webp', 'collage-star'],
    ['assets/3ce413bf-9934-4ba0-8bee-09ce1661ec1d.webp', 'collage-silver']
  ];
  if (portfolio.gallery.length) ornaments.forEach(([src, cls]) => {
    const image = document.createElement('img'); image.src = src; image.alt = '';
    image.className = 'collage-decoration ' + cls;
    document.querySelector('#mediaWall').append(image);
  });
})();
