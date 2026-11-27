/* Editorial Track Notes grid. Detail dialogs and their audio use the archive's existing openTrack(). */
(() => {
  const host = byId('cards');
  if (!host || !portfolio.tracks.length) return;
  const element = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const section = byId('tracks');
  section.classList.add('editorial-tracks');
  const heading = section.querySelector('h2');
  heading.before(element('p', 'te-eyebrow', 'THE LISTENING ARCHIVE'));
  const groups = new Map();
  portfolio.tracks.forEach((track, index) => {
    const side = track.side || (index < 4 ? 'A' : 'B');
    if (!groups.has(side)) groups.set(side, []);
    groups.get(side).push({track,index});
  });
  const fragment = document.createDocumentFragment();
  for (const [side, entries] of groups) {
    const group = element('section', 'te-group');
    const toolbar = element('div', 'te-toolbar');
    const title = element('h3', 'te-side-title', portfolio.tapeSides[side] || '听歌笔记');
    title.id = 'te-side-' + side;
    group.setAttribute('aria-labelledby', title.id);
    const label = element('span', 'te-side-label', `SIDE ${side} / ${String(entries.length).padStart(2,'0')} TRACKS`);
    toolbar.append(title,label);
    const grid = element('div', 'te-grid');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', `SIDE ${side} 听歌笔记`);
    entries.forEach(({track,index}) => {
      // A single button per card preserves keyboard activation and the original detail dialog origin.
      const card = element('button', 'te-card'); card.type = 'button';
      card.setAttribute('aria-label', `阅读听歌笔记：${track.title} — ${track.artist}`);
      card.setAttribute('aria-haspopup', 'dialog');
      const album = portfolio.albums?.items?.find(item => item.image === track.image);
      const albumInfo = [track.artist,album?.title,album?.year].filter(Boolean).join(' / ');
      const visual = element('span', 'te-visual');
      const image = element('img', 'te-artwork'); image.src = track.image; image.alt = ''; image.loading = 'lazy'; image.decoding = 'async';
      visual.append(image,element('span','te-art-caption',albumInfo));
      const copy = element('span','te-copy');
      const top = element('span','te-card-top');
      const label = track.featured ? 'PERSONAL PICK' : 'LISTENING NOTE';
      top.append(element('span','te-category',label),element('span','te-number',String(index+1).padStart(2,'0')+'.'));
      const name = element('span','te-track-title',track.title);
      const metadata = element('span','te-metadata',[track.artist,album?.title,album?.year].filter(Boolean).join(' · '));
      const prose = element('span','te-prose');
      prose.append(element('span','te-summary',track.summary));
      if (track.personalNote) prose.append(element('span','te-personal-note',track.personalNote));
      const footer = element('span','te-card-footer');
      footer.append(element('span','te-tags',`听歌笔记 / SIDE ${side}`),element('span','te-read','阅读听歌笔记 ↗'));
      copy.append(top,name,metadata,prose,footer); card.append(visual,copy);
      card.addEventListener('click', () => openTrack(index));
      grid.append(card);
    });
    group.append(toolbar,grid);
    fragment.append(group);
  }
  // Remove the retired scrapbook cards only after all replacement groups are ready.
  host.replaceChildren(fragment);
})();
