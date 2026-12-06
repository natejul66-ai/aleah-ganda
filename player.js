/* Full-window Spotify playlist view using Spotify’s official Embed iFrame API. */
const Player = (() => {
  const seedMusic = clone(SEED.music);
  const savedMusic = Store.get('music', {});
  const S = Object.assign({ ...seedMusic, current: 'mine', playlist: 'main', liked: [], volume: 0.6, expanded: false, queueOpen: innerWidth > 800, dockHidden: true, queue: [], shuffle: false, repeat: 1 }, savedMusic);
  if (Store.get('musicVersion', 0) < 2) {
    // Remove the unrelated demo loops and sample playlists from older builds.
    S.playlists = clone(seedMusic.playlists);
    S.tracks = clone(seedMusic.tracks);
    S.current = 'mine';
    S.playlist = 'main';
    S.queue = [];
    S.liked = (S.liked || []).filter(id => S.tracks[id]);
    Store.set('musicVersion', 2);
  }
  if (!S.tracks.mine) {
    S.tracks = clone(seedMusic.tracks);
    S.playlists = clone(seedMusic.playlists);
    S.current = 'mine';
    S.playlist = 'main';
  }
  S.liked = (S.liked || []).filter(id => S.tracks[id]);
  S.queue = (S.queue || []).filter(id => S.tracks[id]);
  let playing = false, pos = 0, dur = 0, search = '', api = null, controller = null, loadedUri = '', apiFailed = false, wantPlay = false;
  let ctx, gain, timer, nextNote = 0, noteIdx = 0, last = 0;
  const save = () => Store.set('music', S);
  const cur = () => S.tracks[S.current] || Object.values(S.tracks)[0];
  const list = () => S.playlists.find(p => p.id === S.playlist) || S.playlists[0];
  const uri = t => `spotify:${t.kind}:${t.sid}`;
  const url = t => t.url || `https://open.spotify.com/${t.kind}/${t.sid}`;
  const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const hue = id => [...id].reduce((a, c) => a + c.charCodeAt(0) * 37, 0) % 360;
  const art = (t, cls = '') => t.thumb ? `<img class="art ${cls}" src="${esc(t.thumb)}" alt="">` : `<span class="art ${cls}" style="background:hsl(${hue(t.id)} 45% 38%)">${icon('music')}</span>`;
  const pbtn = (a, ic, title, extra = '', filled) => `<button class="pb" data-p="${a}" title="${title}" aria-label="${title}" ${extra}>${icon(ic, filled)}</button>`;

  /* ----- synth engine ----- */
  function synthStart() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { toast('This browser cannot generate audio'); return false; }
    if (!ctx) { ctx = new AC(); gain = ctx.createGain(); gain.connect(ctx.destination); }
    ctx.resume(); gain.gain.value = S.volume;
    clearInterval(timer); nextNote = ctx.currentTime + 0.05; last = performance.now();
    timer = setInterval(() => {
      const t = cur(), now = performance.now();
      pos += (now - last) / 1000; last = now;
      if (pos >= t.length) return ended();
      while (nextNote < ctx.currentTime + 0.4) {
        const midi = t.notes[noteIdx++ % t.notes.length], o = ctx.createOscillator(), g = ctx.createGain();
        o.type = t.wave; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
        g.gain.setValueAtTime(0.0001, nextNote); g.gain.exponentialRampToValueAtTime(0.22, nextNote + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, nextNote + t.step * 1.8);
        o.connect(g).connect(gain); o.start(nextNote); o.stop(nextNote + t.step * 2);
        nextNote += t.step;
      }
      progress();
    }, 100);
    return true;
  }
  function synthStop() { clearInterval(timer); ctx?.suspend(); }

  /* ----- Spotify embed ----- */
  function loadApi() {
    if (api || $('#spotifyApi')) return;
    window.onSpotifyIframeApiReady = a => { api = a; apiFailed = false; if (cur().type === 'spotify') mountEmbed(); };
    const s = document.createElement('script');
    s.id = 'spotifyApi'; s.async = true; s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.onerror = () => { s.remove(); fallback(); };
    document.body.appendChild(s);
    setTimeout(() => { if (!api) fallback(); }, 8000);
  }
  function fallback() {
    if (api) return;
    apiFailed = true;
    const t = cur(); if (t.type !== 'spotify') return;
    $('#dockMsg').textContent = navigator.onLine ? 'Use the controls in the embed' : 'You are offline';
    $('#embedHost').innerHTML = navigator.onLine ? `<iframe title="Spotify player" src="https://open.spotify.com/embed/${t.kind}/${t.sid}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>` : '<p>Playback needs an internet connection.</p>';
    loadedUri = '';
  }
  function mountEmbed() {
    const t = cur();
    $('#dockLink').href = url(t);
    if (!api) { if (apiFailed) fallback(); else { $('#dockMsg').textContent = 'Loading your Spotify playlist…'; loadApi(); } return; }
    $('#dockMsg').textContent = 'Spotify playlist';
    if (controller) { if (loadedUri !== uri(t)) { loadedUri = uri(t); controller.loadUri(loadedUri); } if (wantPlay) { wantPlay = false; controller.play(); } return; }
    $('#embedHost').innerHTML = '<div></div>';
    loadedUri = uri(t);
    api.createController($('#embedHost > div'), { uri: loadedUri, width: '100%', height: '100%' }, c => {
      controller = c;
      c.addListener('ready', () => { if (loadedUri !== uri(cur()) && cur().type === 'spotify') mountEmbed(); else if (wantPlay) { wantPlay = false; c.play(); } });
      c.addListener('playback_update', e => {
        if (cur().type !== 'spotify') return;
        const was = playing;
        pos = e.data.position / 1000; dur = e.data.duration / 1000; playing = !e.data.isPaused;
        if (was !== playing) render(); else progress();
      });
    });
  }

  /* ----- transport ----- */
  function select(id, autoplay) {
    synthStop(); controller?.pause();
    S.current = id; pos = 0; noteIdx = 0; playing = false;
    const t = cur(); dur = t.length || 0; save();
    if (t.type === 'synth') { if (autoplay) playing = synthStart(); }
    else { wantPlay = !!autoplay; if (autoplay) S.dockHidden = false; mountEmbed(); }
    render();
  }
  function toggle() {
    const t = cur();
    if (t.type === 'synth') { if (playing) { synthStop(); playing = false; } else playing = synthStart(); return render(); }
    S.dockHidden = false;
    if (controller && loadedUri === uri(t)) controller.togglePlay();
    else { wantPlay = true; mountEmbed(); if (apiFailed) toast('Press play inside the Spotify embed, or open it in Spotify'); }
    render();
  }
  const homeList = () => list().tracks.includes(S.current) ? list() : S.playlists.find(p => p.tracks.includes(S.current)) || list();
  function step(dir, auto) {
    if (dir > 0 && S.queue.length) return select(S.queue.shift(), true);
    const ids = homeList().tracks;
    if (!ids.length) return;
    let i = ids.indexOf(S.current) + dir;
    if (S.shuffle && ids.length > 1) do i = Math.floor(Math.random() * ids.length); while (ids[i] === S.current);
    select(ids[(i + ids.length) % ids.length], auto || playing);
  }
  function ended() {
    if (S.repeat === 2) return select(S.current, true);
    const ids = homeList().tracks;
    if (!S.queue.length && !S.shuffle && !S.repeat && ids.indexOf(S.current) === ids.length - 1) { synthStop(); playing = false; pos = 0; noteIdx = 0; return render(); }
    step(1, true);
  }
  function seek(frac) {
    if (!dur) return;
    if (cur().type === 'synth') { pos = frac * dur; progress(); }
    else controller?.seek(Math.floor(frac * dur));
  }

  /* ----- rendering ----- */
  function progress() {
    document.querySelectorAll('.seek').forEach(r => { if (r !== document.activeElement) r.value = dur ? pos / dur * 1000 : 0; r.disabled = !dur; });
    document.querySelectorAll('.t-pos').forEach(e => e.textContent = time(pos));
    document.querySelectorAll('.t-dur').forEach(e => e.textContent = dur ? time(dur) : '–:––');
  }
  function controls() {
    const t = cur(), sp = t.type === 'spotify', whole = sp && t.kind !== 'track', inside = 'disabled title="Use the controls inside the Spotify player"';
    const skip = (a, i, n) => whole && !(a === 'next' && S.queue.length) ? `<button class="pb" ${inside} aria-label="${n}">${icon(i)}</button>` : pbtn(a, i, n);
    const mode = (a, i, n, on) => sp ? `<button class="pb mode" ${inside} aria-label="${n}">${icon(i)}</button>` : pbtn(a, i, n, `aria-pressed="${on}" data-mode`);
    return `<div class="ctrl"><div>${mode('shuffle', 'shuffle', 'Shuffle', S.shuffle)}${skip('prev', 'prev', 'Previous')}${pbtn('toggle', playing ? 'pause' : 'play', playing ? 'Pause' : 'Play', 'id="playBtn"', !playing)}${skip('next', 'next', 'Next')}${mode('repeat', 'repeat', ['Repeat off', 'Repeat playlist', 'Repeat this track'][S.repeat], S.repeat > 0)}${!sp && S.repeat === 2 ? '<sup>1</sup>' : ''}</div>
      <div class="prog"><span class="t-pos"></span><input type="range" class="seek" min="0" max="1000" aria-label="Playback position"><span class="t-dur"></span></div></div>`;
  }
  function renderBar() {
    const t = cur(), liked = S.liked.includes(t.id), sp = t.type === 'spotify';
    $('#bar').innerHTML = `<div class="now">${art(t)}<div class="meta"><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></div>${pbtn('like', 'heart', liked ? 'Remove like' : 'Like', liked ? 'aria-pressed="true"' : '', liked)}</div>${controls()}
      <div class="right">${S.expanded ? pbtn('queue', 'queue', 'Show or hide queue') : ''}<label class="vol" title="${sp ? 'Use your device volume for Spotify' : 'Volume'}">${icon('volume')}<input type="range" id="vol" min="0" max="100" value="${Math.round(S.volume * 100)}" ${sp ? 'disabled' : ''} aria-label="Volume"></label>${sp && !S.expanded ? pbtn('hideDock', 'screen', 'Show or hide Spotify player') : ''}${pbtn('expand', S.expanded ? 'down' : 'up', S.expanded ? 'Back to Mail' : 'Open music view')}</div>`;
    progress();
  }
  const shownList = () => S.playlist === 'liked' ? { id: 'liked', name: 'Liked Songs', desc: 'Everything you have liked.', tracks: S.liked } : list();
  const slotted = () => cur().type === 'spotify' && !search && shownList().tracks.includes(S.current);
  function rows() {
    const q = search.toLowerCase();
    const ids = q ? Object.keys(S.tracks).filter(i => (S.tracks[i].title + ' ' + S.tracks[i].artist).toLowerCase().includes(q)) : shownList().tracks;
    if (!ids.length) return `<p class="p-empty">${q ? 'No matches in your library.' : S.playlist === 'liked' ? 'Songs you like appear here.' : 'This playlist is empty. Use a song menu to add it here.'}</p>`;
    return '<ol class="songs">' + ids.map((id, i) => { const t = S.tracks[id]; return `<li class="${id === S.current ? 'on' : ''}"><button class="song" data-p="play" data-id="${id}"><span class="n">${i + 1}</span>${art(t, 'sm')}<span class="meta"><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></span><span class="kind">${t.type === 'synth' ? time(t.length) : 'Spotify ' + t.kind}</span></button>${pbtn('songMenu', 'more', 'Song options', `data-id="${id}"`)}</li>`; }).join('') + '</ol>';
  }
  function renderFull() {
    const f = $('#full');
    f.hidden = !S.expanded; document.body.classList.toggle('music-open', S.expanded);
    ['.header', '.shell', '#compose'].forEach(s => $(s).inert = S.expanded);
    if (!S.expanded) return;
    const p = shownList(), t = cur(), slot = slotted(), solo = slot && p.tracks.length === 1;
    const heroArt = art(solo ? t : S.tracks[p.tracks[0]] || t, 'big');
    f.classList.toggle('noq', !S.queueOpen || slot);
    const upcoming = [...S.queue, ...p.tracks.slice(p.tracks.indexOf(S.current) + 1)].slice(0, 8);
    const entry = (id, name, sub, pic) => `<button data-p="list" data-id="${esc(id)}" class="${id === S.playlist ? 'on' : ''}">${pic}<span class="meta"><b>${esc(name)}</b><small>${esc(sub)}</small></span></button>`;
    f.innerHTML = `<div class="m-top"><button class="ghost" data-p="expand">${icon('mail')}Back to Mail</button><b>Spotify</b><input id="mq" type="search" placeholder="Search your library" aria-label="Search your library" value="${esc(search)}"></div>
      <aside class="pl"><h2>${icon('library')}Your Library</h2>${entry('liked', 'Liked Songs', S.liked.length + ' saved', `<span class="art sm liked">${icon('heart', true)}</span>`)}${S.playlists.map(x => entry(x.id, x.name, 'Playlist', art(S.tracks[x.tracks[0]] || { id: x.id }, 'sm'))).join('')}</aside>
      <div class="pm ${solo ? 'solo' : ''}"><div class="hero">${heroArt}<div class="h-text"><small>Playlist</small><h1>${esc(solo ? t.title : p.name)}</h1><p>${esc(p.desc || '')}</p><div class="h-act">${solo ? '' : '<button class="accent" data-p="playAll">Play</button>'}${t.type === 'spotify' && slot ? `<a class="ghost" href="${url(t)}" target="_blank" rel="noopener">${icon('external')}Open in Spotify</a>` : ''}</div></div></div>
      ${solo ? '' : `<div id="songs">${rows()}</div>`}${slot ? `<div id="slot" class="${t.kind === 'track' ? 'short' : ''}"></div>` : ''}</div>
      <aside class="pq"><h3>${playing ? 'Now playing' : 'Selected'}</h3><div class="np">${art(t, 'sm')}<span class="meta"><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></span></div><h3>Next in queue</h3>${upcoming.map(i => S.tracks[i]).filter(Boolean).map(x => `<button class="song" data-p="play" data-id="${x.id}">${art(x, 'sm')}<span class="meta"><b>${esc(x.title)}</b><small>${esc(x.artist)}</small></span></button>`).join('') || `<p class="p-empty">${t.type === 'spotify' && t.kind !== 'track' ? 'Track order for this playlist is shown inside the Spotify player.' : 'Nothing queued.'}</p>`}${S.queue.length ? '<button class="ghost" data-p="clearQueue">Clear queue</button>' : ''}</aside>`;
    $('#mq').oninput = e => { search = e.target.value.trim(); renderFull(); renderDock(); const q = $('#mq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); };
    $('.pm').onscroll = place;
    progress();
  }
  /* The one Spotify iframe is never moved in the page (that would reload it); it is positioned over the slot. */
  function place() {
    const d = $('#dock'), slot = S.expanded && $('#slot');
    d.classList.toggle('slotted', !!slot);
    if (!slot) return d.removeAttribute('style');
    const r = slot.getBoundingClientRect();
    Object.assign(d.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  }
  function renderDock() {
    const sp = cur().type === 'spotify', d = $('#dock');
    d.hidden = !sp;
    d.classList.toggle('away', S.expanded && !slotted());
    d.classList.toggle('min', !S.expanded && S.dockHidden);
    document.body.classList.toggle('has-embed', sp && !S.dockHidden);
    if (sp) $('#dockLink').href = url(cur());
    place();
  }
  function render() { renderBar(); renderFull(); renderDock(); }
  function expand(v) { S.expanded = v; if (!v) search = ''; save(); render(); }

  /* ----- library editing ----- */
  async function details(t) {
    try {
      const r = await fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(url(t)));
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      t.thumb = j.thumbnail_url; if (j.title) { t.title = j.title; const main = S.playlists.find(p => p.id === 'main'); if (main && t.id === 'mine') main.name = j.title; } save(); render();
    } catch { /* offline or blocked: the saved title and drawn artwork remain */ }
  }
  const acts = {
    toggle, prev: () => step(-1), next: () => step(1),
    like() { const i = S.liked.indexOf(S.current); i < 0 ? S.liked.push(S.current) : S.liked.splice(i, 1); save(); render(); toast(i < 0 ? 'Added to Liked Songs' : 'Removed from Liked Songs'); },
    expand: () => expand(!S.expanded),
    hideDock() { S.dockHidden = !S.dockHidden; save(); renderDock(); },
    shuffle() { S.shuffle = !S.shuffle; save(); render(); },
    repeat() { S.repeat = (S.repeat + 1) % 3; save(); render(); },
    queue() { S.queueOpen = !S.queueOpen; save(); render(); },
    list(el) {
      S.playlist = el.dataset.id; search = '';
      const only = shownList().tracks;
      if (!playing && only.length && S.tracks[only[0]].type === 'spotify' && !only.includes(S.current)) return select(only[0], false);
      save(); render();
    },
    play(el) { select(el.dataset.id, true); },
    playAll() { const ids = S.playlist === 'liked' ? S.liked : list().tracks; ids.length ? select(ids[0], true) : toast('Nothing to play yet'); },
    clearQueue() { S.queue = []; save(); render(); },
    songMenu(el) {
      const id = el.dataset.id, t = S.tracks[id];
      const items = [{ label: 'Add to queue', run: () => { S.queue.push(id); save(); render(); toast('Added to queue'); } },
        ...S.playlists.filter(p => !p.tracks.includes(id)).map(p => ({ label: 'Add to ' + p.name, run: () => { p.tracks.push(id); save(); render(); toast('Added to ' + p.name); } }))];
      if (t.type === 'spotify') items.push({ label: 'Open in Spotify', run: () => window.open(url(t), '_blank', 'noopener') });
      if (S.playlist !== 'liked' && list().tracks.includes(id)) items.push({ label: 'Remove from this playlist', run: () => { list().tracks = list().tracks.filter(x => x !== id); save(); render(); } });
      menu(el, items);
    }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { e.stopPropagation(); if (!b.closest('#menu')) $('#menu').hidden = true; acts[b.dataset.p](b); } }, true);
  document.addEventListener('input', e => { if (e.target.id === 'vol') { S.volume = e.target.value / 100; if (gain) gain.gain.value = S.volume; save(); } });
  document.addEventListener('change', e => { if (e.target.classList.contains('seek')) { seek(e.target.value / 1000); e.target.blur(); } });

  if (!S.tracks[S.current]) S.current = 'mine';
  dur = cur().length || 0;
  window.addEventListener('resize', place);
  save(); render();
  if (cur().type === 'spotify') mountEmbed();
  Object.values(S.tracks).filter(t => t.type === 'spotify' && !t.thumb).forEach(details);
  return { expand, isExpanded: () => S.expanded };
})();
window.Player = Player;
