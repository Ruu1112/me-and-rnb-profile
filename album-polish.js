/* Apply only after scrapbook.js has assembled the record-shelf introduction. */
(() => {
  const index = document.querySelector('.album-index');
  if (!index) return;
  const title = index.querySelector('h3');
  title.replaceChildren(document.createTextNode('我的'),document.createElement('br'),document.createTextNode('唱片索引'));
  const count = document.createElement('small');
  count.className = 'album-collection-count';
  count.textContent = `${String(portfolio.albums.items.length).padStart(2,'0')} RECORDS / PERSONAL COLLECTION`;
  index.querySelector('.index-signature').before(count);
  // The original scroll scene derives its travel distance from the full reel width.
  // Measure once decoration/layout has applied and again when cover assets settle.
  requestAnimationFrame(measureScenes);
  document.querySelectorAll('#albumReel img').forEach(image => {
    if (!image.complete) image.addEventListener('load',measureScenes,{once:true});
  });
  if (document.fonts?.ready) document.fonts.ready.then(measureScenes);
})();
