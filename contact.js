/* Presentation only: keep the original playlist and song-recommendation handlers. */
(() => {
  const card = byId('contactCard');
  card.classList.remove('organic-insert');
  card.removeAttribute('aria-hidden');
  const button = action('', 'enclosed-books', () => {
    const originalPlaylist = byId('giftPlaylist');
    if (originalPlaylist) originalPlaylist.click();
  });
  button.append(
    makeElement('span','book-card-title','随信歌单'),
    makeElement('span','book-card-copy','从信封里，\n带走一张小歌单。'),
    makeElement('span','book-card-link','打开歌单')
  );
  card.replaceChildren(button);
  const message = byId('contactMessage');
  message.querySelector('.postage-mark')?.remove();
  byId('recommendPrompt').textContent = portfolio.contactMessage;
  // Keep this same element so the listener registered in enhancements.js survives.
  byId('recommendSong').textContent = '留一首歌给我';
  const lace = makeElement('img','contact-lace');
  lace.src = 'assets/e12ed174-d804-4040-b504-f8981704dd46.webp';
  lace.alt = '';
  message.prepend(lace);
  // Clip the packed contents to the envelope until they are pulled out.
  byId('contactStage').querySelector(':scope > img[src*="e12ed174"]')?.remove();
  const contents = makeElement('div','envelope-contents');
  contents.id = 'envelopeContents';
  byId('contactStage').append(contents);
  [card,message,byId('contactPhoto'),...byId('contactStage').querySelectorAll('img.envelope-letter')].forEach(item => contents.append(item));
  requestRender();
})();
