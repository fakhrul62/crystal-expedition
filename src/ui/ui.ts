// DOM user interface: menus, world map, shop, HUD, dialogue and cutscenes.
import type { Sim, ToolName } from '../sim/sim';
import { TOOL_NAMES, BREATH_MAX } from '../sim/sim';
import type { Art } from '../game/art';
import { WORLDS, mainStages, secretStages, findLevel, parentOf, allLevels } from '../data/worlds';
import { CUTSCENES, PAGES, TOOL_INFO } from '../data/story';
import { save, store, stageUnlocked, worldUnlocked, nextStage, maxHp, ARMOR, LIFE_PRICE, resetSave } from '../game/save';
import { cloud, topScores, linkEmail, signIn } from '../game/cloud';
import { sfx, setAudio } from '../game/audio';

export interface AppApi {
  play(id: string): void; resume(): void; recall(): void; restartStage(): void; quitStage(): void;
  compassAngle(): number; onCheckpoint(): boolean; inStage(): boolean;
}
export interface Result { id: string; gems: number; total: number; gain: number; ruby: boolean; hasRuby: boolean; page: boolean; ticks: number; perfect: boolean; newLife: boolean; secret: string | null; best: number | null }

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
export const fmtTime = (ticks: number) => { const s = ticks / 20; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };

export class UI {
  private screen = $('#screen');
  private hudEl = $('#hud');
  private cache: Record<string, string> = {};
  private toastT = 0;
  private back: (() => void) | null = null;
  private advance: (() => void) | null = null;
  mapWorld = 1;

  constructor(private app: AppApi, private art: Art) {
    $('#h-pause').onclick = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  }
  ico(name: string, scale = 2, cls = '') { return `<img class="px ${cls}" src="${this.art.url(name, scale)}" alt="">`; }
  get busy() { return !this.screen.hidden || !$('#dialog').hidden; }

  /** Enter/Space: advance dialogue or press the primary button. Escape: go back. Returns true if handled. */
  key(k: string): boolean {
    if (!$('#dialog').hidden || this.advance) { if (k === 'Enter' || k === ' ' || k === 'Escape') { this.advance?.(); return true; } return false; }
    if (this.screen.hidden) return false;
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return true;
    if (k === 'Enter' || k === ' ') { (this.screen.querySelector('button.primary:not(:disabled)') as HTMLElement | null)?.click(); return true; }
    if (k === 'Escape') { this.back?.(); return true; }
    return true;
  }

  private open(cls: string, html: string, acts: Record<string, (el: HTMLElement) => void> = {}, back: (() => void) | null = null) {
    this.screen.className = 'screen ' + cls; this.screen.innerHTML = html; this.screen.hidden = false; this.back = back;
    this.screen.querySelectorAll<HTMLElement>('[data-a]').forEach(b => {
      b.onclick = () => { sfx('ui'); acts[b.dataset.a!]?.(b); };
    });
    this.screen.scrollTop = 0;
  }
  close() { this.screen.hidden = true; this.screen.innerHTML = ''; this.back = null; }

  // ---------------- title ----------------
  title() {
    const started = Object.keys(save.cleared).length > 0, next = nextStage();
    const found = save.rubies.length, pages = save.pages.length;
    this.hudShow(false);
    this.open('title', `
      <div class="logo"><div class="gemrow">${this.ico('gem0', 4, 'float')}${this.ico('ruby0', 4, 'float d2')}${this.ico('gem0', 4, 'float d3')}</div>
        <h1>CRYSTAL<br>EXPEDITION</h1><p class="sub">The Five Heartstones</p></div>
      <div class="hero-pic">${this.ico('hero_d0', 8)}${this.ico('ico_compass', 5, 'float')}</div>
      <div class="menu">
        <button class="primary" data-a="go">${started ? 'Continue · Stage ' + next : 'Begin the Expedition'}</button>
        <button data-a="map">World Map</button>
        <button data-a="shop">Outfitter</button>
        <button data-a="journal">Journal <small>${pages}/15</small></button>
        <button data-a="help">How to Play</button>
        <button data-a="opts">Options</button>
      </div>
      <p class="foot">${this.ico('ruby0', 1)} ${found} rubies · ${Object.keys(save.cleared).length}/${allLevels().length} stages · ${cloud.online ? 'cloud save on' : 'saved on this device'}</p>`,
      { go: () => this.app.play(next), map: () => this.map(), shop: () => this.shop(() => this.title()), journal: () => this.journal(), help: () => this.help(), opts: () => this.options() });
  }

  // ---------------- world map ----------------
  map(world = 0, selected = '') {
    if (world) this.mapWorld = world;
    else if (!selected) this.mapWorld = parseInt(nextStage());
    const w = WORLDS[this.mapWorld - 1], main = mainStages(w), secrets = secretStages(w), open = worldUnlocked(w.id);
    this.hudShow(false);
    const pos = (i: number) => { const row = Math.floor(i / 6), col = row % 2 ? 5 - (i % 6) : i % 6; return { x: 9 + col * 16.4, y: 30 + row * 40 }; };
    let nodes = '', lines = '';
    main.forEach((l, i) => {
      const p = pos(i), rec = save.cleared[l.id], un = stageUnlocked(l.id);
      if (i > 0) { const q = pos(i - 1); lines += `<line x1="${q.x}%" y1="${q.y}%" x2="${p.x}%" y2="${p.y}%" class="${save.cleared[main[i - 1].id] ? 'done' : ''}"/>`; }
      nodes += `<button class="node ${rec ? 'done' : ''} ${rec?.perfect ? 'perfect' : ''} ${l.boss ? 'boss' : ''} ${l.id === selected ? 'sel' : ''}" style="left:${p.x}%;top:${p.y}%" data-a="sel" data-id="${l.id}" ${un ? '' : 'disabled'}>
        ${l.boss ? this.ico(`boss${l.boss}_0`, 1) : i + 1}${save.rubies.includes(l.id) ? '<i class="rb"></i>' : ''}</button>`;
    });
    secrets.forEach(l => {
      const par = parentOf(l.id), pi = main.findIndex(m => m.id === par?.id);
      if (pi < 0) return;
      const p = pos(pi), y = p.y + (pi < 6 ? -19 : 19), un = stageUnlocked(l.id), rec = save.cleared[l.id];
      lines += `<line x1="${p.x}%" y1="${p.y}%" x2="${p.x}%" y2="${y}%" class="sec ${un ? 'done' : ''}"/>`;
      nodes += `<button class="node secret ${rec ? 'done' : ''} ${l.id === selected ? 'sel' : ''}" style="left:${p.x}%;top:${y}%" data-a="sel" data-id="${l.id}" ${un ? '' : 'disabled'}>${un ? '?' : ''}</button>`;
    });
    const sel = selected ? findLevel(selected) : null, rec = sel ? save.cleared[sel.id] : null;
    const info = sel ? `<div class="info"><h3>${sel.id.replace('S', 'Secret ')} · ${esc(sel.name)}</h3>
        <p>${rec ? `Best ${fmtTime(rec.ticks)} · ${rec.gems} crystals${rec.perfect ? ' · <b class="gold">PERFECT</b>' : ''}` : 'Not cleared yet'}${save.rubies.includes(sel.id) ? ' · ' + this.ico('ruby0', 1) : ''}</p>
        <div id="lb" class="lb"></div>
        <button class="primary" data-a="play">Enter stage</button></div>`
      : `<div class="info"><p class="dim">${open ? 'Choose a stage.' : `Sealed. Defeat the guardian of ${WORLDS[w.id - 2].name} and hold ${w.rubyGate} rubies (you have ${save.rubies.length}).`}</p></div>`;
    this.open('map', `
      <header><button data-a="back">◀ Back</button><h2>${esc(w.name)}</h2><span class="stat">${this.ico('ruby0', 1)} ${save.rubies.length} &nbsp; ${this.ico('gem0', 1)} ${save.bank} &nbsp; ${this.ico('ico_life', 1)} ${save.lives}</span></header>
      <nav>${WORLDS.map(x => `<button class="${x.id === w.id ? 'on' : ''} ${worldUnlocked(x.id) ? '' : 'lock'}" data-a="world" data-id="${x.id}">${x.id}. ${esc(x.name)}${worldUnlocked(x.id) ? '' : ' 🔒'}</button>`).join('')}</nav>
      <p class="tag">${esc(w.tagline)}</p>
      <div class="board" style="background-image:url(${this.art.bg[w.id - 1].toDataURL()})"><svg>${lines}</svg>${nodes}</div>
      ${info}`,
      {
        back: () => this.title(), world: b => this.map(Number(b.dataset.id)), sel: b => this.map(this.mapWorld, b.dataset.id!),
        play: () => this.app.play(selected),
      }, () => this.title());
    if (sel && cloud.online) this.leaderboard(sel.id, $('#lb'));
  }
  private async leaderboard(id: string, box: HTMLElement | null) {
    if (!box) return;
    box.innerHTML = '<span class="dim">Loading fastest explorers…</span>';
    const rows = await topScores(id);
    if (!box.isConnected) return;
    box.innerHTML = rows.length ? '<b>Fastest explorers</b>' + rows.slice(0, 5).map((r, i) => `<div class="${r.mine ? 'me' : ''}"><span>${i + 1}. ${esc(r.name)}${r.perfect ? ' ★' : ''}</span><span>${fmtTime(r.ticks)}</span></div>`).join('') : '<span class="dim">No times recorded yet. Be the first.</span>';
  }

  // ---------------- shop ----------------
  shop(back: () => void) {
    const a = save.armor, item = ARMOR[a];
    this.open('panel', `
      <h2>Outfitter</h2>
      <p class="stat big">${this.ico('gem0', 2)} ${save.bank} crystals &nbsp; ${this.ico('heart', 2)} ${maxHp()} max &nbsp; ${this.ico('ico_life', 2)} ${save.lives}</p>
      <div class="cards">
        <div class="card">${this.ico('heart', 4)}<h3>${item ? esc(item.name) : 'Fully armoured'}</h3><p>${item ? '+1 maximum health, forever.' : 'Nothing more to sell you, explorer.'}</p>
          ${item ? `<button class="primary" data-a="armor" ${save.bank >= item.price ? '' : 'disabled'}>Buy · ${item.price}</button>` : ''}</div>
        <div class="card">${this.ico('ico_life', 4)}<h3>Spare Rope</h3><p>One extra life. Lost crystals stay lost; rope gets you back.</p>
          <button data-a="life" ${save.bank >= LIFE_PRICE && save.lives < 9 ? '' : 'disabled'}>Buy · ${LIFE_PRICE}</button></div>
      </div>
      <p class="dim">Crystals are banked the first time you carry them out of a stage. Running out of lives empties the bank, but never your stages, rubies, tools or armour.</p>
      <button data-a="back">Back</button>`,
      {
        armor: () => { save.bank -= item.price; save.armor++; store(); sfx('buy'); this.shop(back); },
        life: () => { save.bank -= LIFE_PRICE; save.lives++; store(); sfx('buy'); this.shop(back); },
        back,
      }, back);
  }

  journal() {
    const ids = Object.keys(PAGES);
    this.open('panel journal', `
      <h2>Odile's Journal</h2><p class="dim">${save.pages.length} of ${ids.length} pages. One is hidden in every secret stage.</p>
      <div class="pages">${ids.map(id => save.pages.includes(id)
        ? `<article><h4>${esc(PAGES[id].title)}</h4><p>${esc(PAGES[id].text)}</p></article>`
        : `<article class="missing"><h4>· · ·</h4><p>A missing page. World ${id[0]}.</p></article>`).join('')}</div>
      <h3>Tools</h3>
      <div class="tools">${TOOL_NAMES.filter(t => save.tools[t]).map(t => `<div>${this.ico(TOOL_INFO[t].icon, 3)}<b>${esc(TOOL_INFO[t].name)}</b><span>${esc(TOOL_INFO[t].desc)}</span></div>`).join('') || '<span class="dim">Nothing yet.</span>'}</div>
      <button data-a="back">Back</button>`, { back: () => this.title() }, () => this.title());
  }

  help() {
    this.open('panel', `
      <h2>How to Play</h2>
      <div class="help">
        <p>${this.ico('hero_d0', 2)} <b>Move</b> with the arrow keys, WASD, a gamepad, or the on-screen pad. You can climb in any direction.</p>
        <p>${this.ico('w1_dirt0', 2)} <b>Dig</b> by walking into soft ground. It holds boulders up, so think before you dig beneath one.</p>
        <p>${this.ico('w1_boulder', 2)} <b>Boulders</b> fall, roll off each other, and can be pushed sideways. One landing on you hurts badly. If you end up under one you can brace it for two seconds: get out.</p>
        <p>${this.ico('gem0', 2)} <b>Crystals</b> open the exit once you have enough. ${this.ico('ruby0', 2)} <b>Rubies</b> hide in chests and unlock new worlds.</p>
        <p>${this.ico('hammer', 2)} <b>ACT</b> (Space, Z or Enter) uses your tools. Tap a direction while standing still to turn without stepping.</p>
        <p>${this.ico('check1', 2)} <b>Flags</b> are checkpoints. Stuck? Press R twice to recall (costs a life, free while standing on a lit flag).</p>
        <p>${this.ico('secret', 2)} Some walls are not walls. Some stages have a second way out.</p>
      </div>
      <button class="primary" data-a="back">Got it</button>`, { back: () => this.app.inStage() ? this.pause() : this.title() }, () => this.app.inStage() ? this.pause() : this.title());
  }

  options(msg = '') {
    const back = () => this.app.inStage() ? this.pause() : this.title();
    this.open('panel', `
      <h2>Options</h2>
      <div class="opts">
        <label><input type="checkbox" id="o-music" ${save.music ? 'checked' : ''}> Music</label>
        <label><input type="checkbox" id="o-sfx" ${save.sfx ? 'checked' : ''}> Sound effects</label>
        <label>Explorer name <input id="o-name" maxlength="16" value="${esc(save.name)}" placeholder="Explorer"></label>
      </div>
      <h3>Cloud save</h3>
      ${!cloud.enabled ? '<p class="dim">Not configured for this build. Progress is saved on this device.</p>'
        : cloud.email ? `<p>Signed in as <b>${esc(cloud.email)}</b>. Progress syncs automatically.</p>`
        : `<p class="dim">${cloud.online ? 'Playing as a guest: progress syncs for this browser. Add an email to continue on other devices.' : 'Offline right now.'}</p>
           <div class="opts"><input id="o-email" type="email" placeholder="email" autocomplete="email"><input id="o-pass" type="password" placeholder="password (8+ characters)" autocomplete="current-password">
           <div class="row"><button data-a="link">Create account</button><button data-a="signin">Sign in</button></div></div>`}
      <p class="msg">${esc(msg)}</p>
      <div class="row"><button class="primary" data-a="back">Done</button><button class="danger" data-a="wipe">Erase progress</button></div>`,
      {
        back: () => { this.readOpts(); back(); },
        link: async () => { const e = await linkEmail($<HTMLInputElement>('#o-email').value.trim(), $<HTMLInputElement>('#o-pass').value); this.options(e || 'Account created. Check your inbox if confirmation is required.'); },
        signin: async () => { const e = await signIn($<HTMLInputElement>('#o-email').value.trim(), $<HTMLInputElement>('#o-pass').value); this.options(e || 'Signed in. Your cloud progress is loaded.'); },
        wipe: b => { if (b.dataset.sure) { resetSave(); this.title(); } else { b.dataset.sure = '1'; b.textContent = 'Really erase? Click again'; } },
      }, () => { this.readOpts(); back(); });
    for (const id of ['#o-music', '#o-sfx']) $(id).onchange = () => this.readOpts();
  }
  private readOpts() {
    const m = $<HTMLInputElement>('#o-music'), s = $<HTMLInputElement>('#o-sfx'), n = $<HTMLInputElement>('#o-name');
    if (!m) return;
    save.music = m.checked; save.sfx = s.checked; save.name = n.value.trim().slice(0, 16);
    setAudio(save.music, save.sfx); store();
  }

  // ---------------- in-stage screens ----------------
  pause() {
    const def = findLevel(this.cache.stageId ?? ''), free = this.app.onCheckpoint();
    this.open('panel', `
      <h2>Paused</h2><p class="dim">${def ? def.id + ' · ' + esc(def.name) : ''}</p>
      ${def?.intro?.length ? `<p class="story">${def.intro.map(esc).join('<br>')}</p>` : ''}
      ${def?.hint ? `<details><summary>Need a hint?</summary><p>${esc(def.hint)}</p></details>` : ''}
      <div class="menu">
        <button class="primary" data-a="resume">Resume</button>
        <button data-a="recall">Recall to checkpoint ${free ? '<small>free</small>' : '<small>−1 life</small>'}</button>
        <button data-a="restart">Restart stage <small>−1 life</small></button>
        <button data-a="help">How to Play</button>
        <button data-a="opts">Options</button>
        <button data-a="quit">Leave to World Map</button>
      </div>`,
      { resume: () => this.app.resume(), recall: () => this.app.recall(), restart: () => this.app.restartStage(), help: () => this.help(), opts: () => this.options(), quit: () => this.app.quitStage() },
      () => this.app.resume());
  }

  result(r: Result, next: string | null, onNext: () => void) {
    const def = findLevel(r.id)!;
    this.hudShow(false);
    this.open('panel result', `
      <h2>${def.boss ? 'Guardian Defeated' : 'Stage Clear'}</h2><p class="dim">${def.id} · ${esc(def.name)}</p>
      <div class="tally">
        <div>${this.ico('gem0', 3)}<b>${r.gems}/${r.total}</b><span>crystals${r.gain ? ` (+${r.gain} banked)` : ''}</span></div>
        ${r.hasRuby ? `<div class="${r.ruby ? '' : 'off'}">${this.ico('ruby0', 3)}<b>${r.ruby ? 'Found' : 'Missed'}</b><span>ruby</span></div>` : ''}
        <div>${this.ico('ico_compass', 3)}<b>${fmtTime(r.ticks)}</b><span>${r.best !== null && r.ticks < r.best ? 'new best!' : r.best !== null ? 'best ' + fmtTime(r.best) : 'time'}</span></div>
      </div>
      ${r.perfect ? `<p class="gold big">★ PERFECT CLEAR ★${r.newLife ? ' +1 life' : ''}</p>` : '<p class="dim">Perfect clear: every crystal, the ruby, no hits, no restarts.</p>'}
      ${r.page ? `<p class="gold">${this.ico('ico_page', 2)} A page of Odile's journal! Read it from the title screen.</p>` : ''}
      ${r.secret ? `<p class="gold">${this.ico('secret', 2)} You found another way out. A secret stage has appeared on the map.</p>` : ''}
      <div id="lb" class="lb"></div>
      <div class="row">${next ? '<button class="primary" data-a="next">Next stage</button>' : ''}<button ${next ? '' : 'class="primary"'} data-a="map">World Map</button><button data-a="again">Play again</button></div>`,
      { next: onNext, map: () => this.map(parseInt(r.id), r.id), again: () => this.app.play(r.id) }, () => this.map(parseInt(r.id), r.id));
    if (cloud.online) setTimeout(() => this.leaderboard(r.id, $('#lb')), 900);
  }

  gameOver(onDone: () => void) {
    this.hudShow(false);
    this.open('panel', `<h2>Expedition Lost</h2><p>You are out of lives. The crystals you had not spent are gone.</p>
      <p class="dim">Your stages, rubies, tools, journal pages and armour are safe. You set out again with three lives.</p>
      <button class="primary" data-a="ok">Back to the map</button>`, { ok: onDone }, onDone);
  }

  // ---------------- cutscenes and dialogue ----------------
  cutscene(id: string, done: () => void) {
    const slides = CUTSCENES[id];
    if (!slides) { done(); return; }
    let i = 0, typing = 0, auto = 0, full = '';
    const finish = () => { this.advance = null; clearInterval(typing); clearTimeout(auto); this.close(); done(); };
    const show = () => {
      const s = slides[i]; full = s.text;
      this.open('cut', `
        <div class="pic" style="background-image:url(${this.art.bg[s.world - 1].toDataURL()})">
          ${s.sprites.map(p => `<img class="px" src="${this.art.url(p.f, p.s ?? 6)}" style="left:${p.x}%;top:${p.y}%;${p.flip ? 'transform:translate(-50%,-50%) scaleX(-1)' : ''}">`).join('')}
        </div>
        <div class="cap">${s.who ? `<b>${esc(s.who)}</b>` : ''}<p id="cap"></p><span class="more">▼</span></div>
        <button class="skip" data-a="skip">Skip ▶▶</button>`, { skip: finish });
      const cap = $('#cap'); let n = 0;
      clearInterval(typing);
      typing = window.setInterval(() => {
        n += 2; cap.textContent = full.slice(0, n);
        if (n % 6 === 0) sfx('text');
        if (n >= full.length) { clearInterval(typing); typing = 0; auto = window.setTimeout(() => this.advance?.(), 1600 + full.length * 22); }
      }, 28);
      this.screen.querySelector<HTMLElement>('.pic')!.onclick = this.screen.querySelector<HTMLElement>('.cap')!.onclick = () => this.advance?.();
    };
    this.advance = () => {
      clearTimeout(auto);
      if (typing) { clearInterval(typing); typing = 0; $('#cap').textContent = full; auto = window.setTimeout(() => this.advance?.(), 2200); return; }
      if (++i >= slides.length) finish(); else show();
    };
    show();
  }

  /** small dialogue box over the stage; lines look like "ECHO: text" */
  dialogue(lines: string[], done: () => void) {
    const box = $('#dialog');
    if (!lines.length) { done(); return; }
    let i = 0;
    const show = () => {
      const m = /^([A-Z ]+):\s*(.*)$/.exec(lines[i]);
      const who = m ? m[1] : '', text = m ? m[2] : lines[i];
      const pic = who === 'WREN' ? 'hero_d0' : who === 'ECHO' ? 'ico_compass' : who === 'ODILE' ? 'ico_page' : '';
      box.innerHTML = `${pic ? this.ico(pic, 4) : ''}<div>${who ? `<b>${esc(who)}</b>` : ''}<p>${esc(text)}</p></div><span class="more">▼</span>`;
      box.hidden = false;
    };
    this.advance = () => { sfx('ui'); if (++i >= lines.length) { box.hidden = true; this.advance = null; box.onclick = null; done(); } else show(); };
    box.onclick = () => this.advance?.();
    show();
  }

  /** tool pickup: a banner that never interrupts play */
  toolGet(t: ToolName) {
    const info = TOOL_INFO[t];
    this.toast(`${info.name}: ${info.desc}`, 7000);
    this.keysHint();
  }
  /** the always-visible control reminder under the stage */
  keysHint() {
    const el = $('#keys');
    if (el) el.textContent = 'Arrows / WASD move  ·  Space use tool' + (save.tools.pulse ? '  ·  X flip gravity' : '') + '  ·  R recall  ·  Esc menu';
  }

  toast(msg: string, ms = 2200) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(this.toastT);
    this.toastT = window.setTimeout(() => t.classList.remove('on'), ms);
  }

  // ---------------- HUD ----------------
  hudShow(on: boolean) { this.hudEl.hidden = !on; $('#keys').classList.toggle('on', on); if (on) this.keysHint(); $('#touch').classList.toggle('on', on); if (!on) $('#toast').classList.remove('on'); }
  private set(id: string, html: string) { if (this.cache[id] !== html) { this.cache[id] = html; $(id).innerHTML = html; } }
  hudStage(id: string, name: string) { this.cache.stageId = id; this.set('#h-stage', `${id.replace('S', '★')} · ${esc(name)}`); }
  hud(s: Sim) {
    const h = s.hero;
    let hearts = '';
    for (let i = 0; i < h.maxhp; i++) hearts += `<i class="${i < h.hp ? 'on' : ''}"></i>`;
    this.set('#h-hearts', hearts);
    this.set('#h-lives', `${this.ico('ico_life', 1)}×${save.lives}`);
    const got = s.gems + s.bonus;
    this.set('#h-gems', `${this.ico('gem0', 2)}<b class="${got >= s.quota ? 'ok' : ''}">${got}/${s.quota}</b>`);
    this.set('#h-ruby', s.hasRuby ? this.ico('ruby0', 2, s.ruby ? '' : 'dimmed') : '');
    this.set('#h-keys', (h.keysG ? this.ico('key0', 2) + (h.keysG > 1 ? h.keysG : '') : '') + (h.keysS ? this.ico('key1', 2) + (h.keysS > 1 ? h.keysS : '') : ''));
    const tools = TOOL_NAMES.filter(t => s.tools[t] && t !== 'compass' && !(t === 'hammer' && s.tools.frost));
    this.set('#h-tools', tools.map(t => this.ico(TOOL_INFO[t].icon, 2, t === 'pulse' && s.gdir < 0 ? 'flip' : '')).join(''));
    const br = $('#h-breath');
    const wet = h.breath < BREATH_MAX && !s.tools.charm;
    br.hidden = !wet;
    if (wet) (br.firstElementChild as HTMLElement).style.width = (h.breath / BREATH_MAX * 100) + '%';
    const cp = $('#h-compass');
    cp.hidden = !s.tools.compass;
    if (s.tools.compass) (cp.firstElementChild as HTMLElement).style.transform = `rotate(${Math.round(this.app.compassAngle() / (Math.PI / 8)) * 22.5}deg)`;
    const b = s.boss, bb = $('#h-boss');
    bb.hidden = !s.bossKind || !b;
    if (b) (bb.querySelector('i') as HTMLElement).style.width = (b.hp / s.bossMax * 100) + '%';
  }
}
