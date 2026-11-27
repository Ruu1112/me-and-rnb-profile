/* Recent rotation. Hover previews the sleeve; only explicit playback changes the audio. */
function mountRepeatPlayer() {
  const tracks = portfolio.recentTracks;
  if (!tracks?.length) return;
  const section = makeElement('section', 'rotation-section');
  section.id = 'nowPlaying';
  section.setAttribute('aria-labelledby', 'rotationHeading');
  section.innerHTML = `
    <div class="rotation-header"><div><p class="rotation-eyebrow">A LITTLE ROTATION, LATELY</p><h2 id="rotationHeading">On Repeat<span>Lately.</span></h2></div><div class="rotation-caption"><span>ruu’s listening diary</span><p>这一面，留给最近舍不得切掉的歌。</p><small>移到封面，翻开一首歌 ↗</small></div></div>
    <div class="rotation-stage">
      <div class="record-window"><div class="vinyl-disc" aria-hidden="true"><div class="record-label"><span>ME &amp; R&amp;B</span><i></i><small>SIDE R / 33⅓ RPM</small></div></div><div class="record-tracks" role="group" aria-label="最近循环的五首歌"></div><span class="record-side" aria-hidden="true">FIVE SONGS.<br>ONE SIDE.</span></div>
      <div class="rotation-player-space"><article class="rotation-player" aria-label="歌曲试听播放器">
        <div class="rp-top"><span>FROM MY HEADPHONES</span><span class="rp-counter">01 / 05</span></div>
        <div class="rp-art-wrap"><img class="rp-art" alt=""><span class="rp-art-label">ON REPEAT</span></div>
        <div class="rp-track-info" aria-live="polite"><h3 class="rp-title"></h3><p class="rp-artist"></p></div>
        <p class="rp-note"></p>
        <div class="rp-timeline"><input class="rp-seek" type="range" min="0" max="100" value="0" step="0.1" aria-label="试听进度"><div><time class="rp-elapsed">0:00</time><span class="rp-status" role="status">点击播放试听</span><time class="rp-duration">—:—</time></div></div>
        <div class="rp-controls"><button type="button" class="rp-previous" aria-label="上一首"></button><button type="button" class="rp-play" aria-label="播放试听"></button><button type="button" class="rp-next" aria-label="下一首"></button></div>
        <div class="rp-volume"><button type="button" class="rp-mute" aria-label="静音"></button><input type="range" class="rp-volume-input" min="0" max="1" step="0.01" value="0.75" aria-label="音量"><span aria-hidden="true">＋</span></div>
        <div class="rp-footer"><span>官方试听 · provided courtesy of iTunes</span><a class="rp-full" target="_blank" rel="noopener noreferrer">在 iTunes 收听 ↗</a></div>
        <audio class="rp-audio" preload="none"></audio>
      </article></div>
    </div><div class="rotation-bottom"><span>MY CURRENT FIVE / VOL. 01</span><span>好听的歌，总想再听一遍。 <i>♡</i></span></div>`;
  byId('tracks').before(section);
  const q = s => section.querySelector(s);
  const player = q('.rotation-player'), audio = q('audio');
  let viewed = 0, loaded = -1, mutedVolume = .75, animation;
  audio.volume = .75;
  const svg = path => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg>`;
  const playIcon = svg('<path d="M8 4.5 20 12 8 19.5Z" fill="currentColor"/>');
  const pauseIcon = svg('<path d="M7 5h4v14H7zm7 0h4v14h-4z" fill="currentColor"/>');
  const skipIcon = svg('<path d="m3 5 9 7-9 7zm9 0 9 7-9 7z" fill="currentColor"/>');
  q('.rp-next').innerHTML = skipIcon; q('.rp-previous').innerHTML = skipIcon;
  q('.rp-mute').innerHTML = svg('<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q5 4 0 8m3-11q7 7 0 14" fill="none" stroke="currentColor" stroke-width="1.7"/>');
  q('.rp-play').innerHTML = playIcon;
  const format = n => Number.isFinite(n) ? `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}` : '—:—';
  const buttons = tracks.map((track, index) => {
    const button = makeElement('button', 'record-track');
    button.type = 'button';
    button.style.setProperty('--track-color', ['#b67b87','#b4b8ce','#98aeb4','#b4ba92','#c9ae7b'][index]);
    button.style.setProperty('--track-y', [10,26,50,74,90][index] + '%');
    button.style.setProperty('--track-x', [39,71,83,71,39][index] + '%');
    button.style.setProperty('--track-tilt', [-8,-4,3,-3,7][index] + 'deg');
    button.setAttribute('aria-label', `${index+1}. ${track.title} — ${track.artist}，展示播放器`);
    button.setAttribute('aria-controls', 'rotationPlayer');
    const image = makeElement('img'); image.src = track.image; image.alt = ''; image.loading = 'lazy';
    const number = makeElement('span', 'record-track-number', String(index+1).padStart(2,'0'));
    const title = makeElement('span', 'record-track-title', track.title);
    button.append(number,image,title);
    button.addEventListener('pointerenter', e => { if(e.pointerType !== 'touch') select(index); });
    button.addEventListener('focus', () => select(index));
    button.addEventListener('click', () => select(index));
    q('.record-tracks').append(button); return button;
  });
  player.id = 'rotationPlayer';
  function select(index, animate = true) {
    index = (index + tracks.length) % tracks.length;
    if (index === viewed && player.dataset.ready) return;
    viewed = index;
    const track = tracks[index];
    q('.rp-art').src = track.image; q('.rp-art').alt = track.title + ' 封面';
    q('.rp-title').textContent = track.title; q('.rp-artist').textContent = track.artist;
    q('.rp-note').textContent = track.note || '';
    q('.rp-counter').textContent = String(index+1).padStart(2,'0') + ' / 05';
    q('.rp-full').href = track.url;
    buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
    player.dataset.ready = 'true';
    if (animate && !reducedMotion.matches && player.animate) {
      animation?.cancel();
      const origin = buttons[index].getBoundingClientRect(), dest = player.getBoundingClientRect();
      animation = player.animate([
        {opacity:0, transform:`translate(${Math.max(-240,origin.right-dest.left-80)}px,${(origin.top+origin.height/2-dest.top-dest.height/2)*.3}px) scale(.78) rotate(-5deg)`},
        {opacity:1, transform:'translate(0,0) scale(1) rotate(0deg)'}
      ], {duration:520,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
    sync();
  }
  function sync() {
    const current = loaded === viewed;
    const playing = !audio.paused && !audio.ended;
    q('.rp-play').innerHTML = current && playing ? pauseIcon : playIcon;
    q('.rp-play').setAttribute('aria-label', current && playing ? '暂停试听' : '播放试听：' + tracks[viewed].title);
    section.classList.toggle('is-playing', playing);
    buttons.forEach((b,i) => b.classList.toggle('is-sounding', playing && i === loaded));
    q('.rp-elapsed').textContent = format(current ? audio.currentTime : 0);
    q('.rp-duration').textContent = format(current ? audio.duration : NaN);
    const percent = current && audio.duration ? audio.currentTime / audio.duration * 100 : 0;
    q('.rp-seek').value = percent;
    q('.rp-seek').style.setProperty('--progress', percent + '%');
    q('.rp-seek').disabled = !current || !Number.isFinite(audio.duration);
    let status = current && playing ? '正在试听' : current && audio.ended ? '试听结束' : '点击播放试听';
    if (!current && playing) status = '正在播放：' + tracks[loaded].title;
    if (current && audio.error) status = '暂时无法播放，可重试或前往 iTunes';
    q('.rp-status').textContent = status;
  }
  async function play(index = viewed) {
    select(index);
    if (loaded !== index || audio.error) {
      audio.pause(); loaded = index; audio.src = tracks[index].audio; audio.load();
    }
    try { await audio.play(); } catch { q('.rp-status').textContent = '播放未成功，请重试或前往 iTunes'; }
  }
  q('.rp-play').addEventListener('click', () => { if (loaded === viewed && !audio.paused) audio.pause(); else play(); });
  function step(delta) {
    const continuePlaying = !audio.paused;
    select(viewed + delta);
    if (continuePlaying) play(viewed);
  }
  q('.rp-previous').addEventListener('click', () => step(-1));
  q('.rp-next').addEventListener('click', () => step(1));
  q('.rp-seek').addEventListener('input', e => {
    if (loaded === viewed && Number.isFinite(audio.duration)) { audio.currentTime = Number(e.target.value)/100 * audio.duration; sync(); }
  });
  q('.rp-volume-input').addEventListener('input', e => { audio.volume = Number(e.target.value); audio.muted = false; syncVolume(); });
  function syncVolume() {
    q('.rp-mute').setAttribute('aria-label', audio.muted || !audio.volume ? '取消静音' : '静音');
    q('.rp-mute').classList.toggle('is-muted', audio.muted || !audio.volume);
    q('.rp-volume-input').value = audio.muted ? 0 : audio.volume;
  }
  q('.rp-mute').addEventListener('click', () => {
    if (!audio.volume) audio.volume = mutedVolume || .75;
    else { mutedVolume = audio.volume; audio.muted = !audio.muted; }
    syncVolume();
  });
  ['playing','pause','ended','timeupdate','loadedmetadata','error','emptied'].forEach(event => audio.addEventListener(event,sync));
  audio.addEventListener('waiting', () => { if (loaded === viewed) q('.rp-status').textContent = '正在缓冲…'; });
  q('.record-tracks').addEventListener('keydown', e => {
    if (!['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)) return;
    e.preventDefault(); const delta = ['ArrowDown','ArrowRight'].includes(e.key) ? 1 : -1;
    buttons[(viewed + delta + tracks.length) % tracks.length].focus();
  });
  select(0, false);
}
