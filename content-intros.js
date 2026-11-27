/* Short section guides on the page; longer listening notes stay inside the existing dialogs. */
(() => {
  const intros = portfolio.sectionIntros || {};
  function lead(text, cls = '') {
    const p = document.createElement('p'); p.className = 'section-lead ' + cls; p.textContent = text; return p;
  }
  if (intros.recent) document.querySelector('#nowPlaying .rotation-header')?.after(lead(intros.recent,'rotation-lead'));
  if (intros.tracks) document.querySelector('#tracks > h2')?.after(lead(intros.tracks,'tracks-lead'));
  if (intros.gallery) document.querySelector('#gallery > h2')?.after(lead(intros.gallery,'gallery-lead'));
  if (intros.contact) byId('contact')?.before(lead(intros.contact,'contact-lead'));
  document.querySelectorAll('#tracks .te-group').forEach(group => {
    const side = group.getAttribute('aria-labelledby')?.replace('te-side-','');
    const text = portfolio.sideIntros?.[side];
    if (text) group.querySelector('.te-toolbar')?.after(lead(text,'te-side-intro'));
  });
  document.querySelector('.camera-caption').textContent = '方大同 · 舞台与钢琴';
  byId('galleryOne')?.closest('figure')?.querySelector('figcaption')?.replaceChildren(document.createTextNode('舞台剪影 · 光线里的瞬间'));
  requestAnimationFrame(measureScenes);
})();
