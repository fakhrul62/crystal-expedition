// Sound effects and music, synthesised with WebAudio. No audio files.
let ctx: AudioContext | null = null;
let master: GainNode, musicBus: GainNode, sfxBus: GainNode;
export const audioState = { music: true, sfx: true };

export function initAudio() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = audioState.music ? 0.5 : 0; musicBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.gain.value = audioState.sfx ? 1 : 0; sfxBus.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* audio unavailable */ }
}
export function setAudio(music: boolean, sfx: boolean) {
  audioState.music = music; audioState.sfx = sfx;
  if (ctx) { musicBus.gain.value = music ? 0.5 : 0; sfxBus.gain.value = sfx ? 1 : 0; }
}

function tone(f0: number, f1: number, dur: number, type: OscillatorType = 'square', vol = 0.06, delay = 0, bus: GainNode = sfxBus) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf: AudioBuffer | null = null;
function noise(dur: number, freq: number, vol = 0.08, delay = 0) {
  if (!ctx) return;
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + delay;
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(60, freq / 6), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + dur + 0.02);
}

const last: Record<string, number> = {};
export function sfx(name: string, n = 0) {
  if (!ctx || !audioState.sfx) return;
  const now = performance.now();
  if (now - (last[name] ?? 0) < 40) return;
  last[name] = now;
  switch (name) {
    case 'step': tone(90 + Math.random() * 30, 60, 0.04, 'triangle', 0.025); break;
    case 'dig': noise(0.09, 2400, 0.05); break;
    case 'gem': { const b = 880 * Math.pow(1.06, Math.min(n, 12)); tone(b, b, 0.08, 'triangle', 0.08); tone(b * 1.5, b * 1.5, 0.16, 'triangle', 0.06, 0.06); break; }
    case 'clink': tone(1400, 1100, 0.05, 'triangle', 0.04); break;
    case 'thud': noise(0.16, 500, 0.14); tone(80, 40, 0.14, 'sine', 0.12); break;
    case 'roll': noise(0.1, 300, 0.05); break;
    case 'push': noise(0.14, 400, 0.08); tone(70, 55, 0.12, 'triangle', 0.07); break;
    case 'strain': tone(120, 100, 0.08, 'sawtooth', 0.02); break;
    case 'hold': tone(180, 120, 0.3, 'sawtooth', 0.04); break;
    case 'hurt': tone(220, 70, 0.26, 'sawtooth', 0.09); noise(0.12, 900, 0.06); break;
    case 'dead': [300, 240, 180, 120, 80].forEach((f, i) => tone(f, f * 0.8, 0.18, 'square', 0.07, i * 0.12)); break;
    case 'swing': noise(0.07, 3000, 0.05); break;
    case 'bonk': tone(190, 90, 0.1, 'square', 0.07); break;
    case 'kill': case 'squash': tone(300, 60, 0.18, 'square', 0.07); noise(0.12, 1200, 0.07); break;
    case 'break': noise(0.25, 900, 0.14); tone(110, 50, 0.2, 'sawtooth', 0.06); break;
    case 'clang': tone(900, 700, 0.07, 'square', 0.04); break;
    case 'boom': noise(0.5, 700, 0.25); tone(90, 30, 0.45, 'sine', 0.2); break;
    case 'fuse': noise(0.3, 6000, 0.03); break;
    case 'key': [660, 880, 1320].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.07, i * 0.07)); break;
    case 'door': tone(160, 90, 0.22, 'square', 0.06); noise(0.2, 500, 0.06); break;
    case 'locked': case 'needgems': case 'blocked': tone(140, 120, 0.1, 'square', 0.05); tone(110, 100, 0.12, 'square', 0.05, 0.1); break;
    case 'heart': tone(520, 780, 0.2, 'sine', 0.09); break;
    case 'chest': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.08, i * 0.08)); break;
    case 'checkpoint': [392, 523, 659].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.08, i * 0.1)); break;
    case 'plate': tone(300, 420, 0.08, 'square', 0.05); break;
    case 'unplate': tone(420, 300, 0.08, 'square', 0.04); break;
    case 'lever': tone(200, 500, 0.1, 'square', 0.06); noise(0.06, 2000, 0.05); break;
    case 'secret': [392, 494, 587, 740, 988].forEach((f, i) => tone(f, f, 0.22, 'sine', 0.09, i * 0.09)); break;
    case 'splash': noise(0.25, 1800, 0.08); break;
    case 'tele': tone(300, 1600, 0.22, 'sine', 0.08); break;
    case 'pulse': tone(700, 90, 0.4, 'sine', 0.12); tone(90, 700, 0.4, 'triangle', 0.05); break;
    case 'hook': tone(500, 1200, 0.1, 'square', 0.04); break;
    case 'freeze': tone(1800, 2600, 0.2, 'triangle', 0.06); noise(0.15, 7000, 0.04); break;
    case 'shatter': noise(0.22, 5000, 0.1); tone(1500, 600, 0.15, 'triangle', 0.05); break;
    case 'quench': noise(0.5, 3500, 0.1); break;
    case 'flame': noise(0.6, 1500, 0.045); break;
    case 'shoot': case 'charge': tone(700, 180, 0.16, 'sawtooth', 0.045); break;
    case 'bite': tone(160, 110, 0.08, 'square', 0.05); break;
    case 'alert': tone(600, 900, 0.1, 'square', 0.04); break;
    case 'warn': tone(440, 440, 0.08, 'square', 0.04); tone(440, 440, 0.08, 'square', 0.04, 0.14); break;
    case 'strike': noise(0.3, 1200, 0.16); tone(120, 40, 0.3, 'sawtooth', 0.08); break;
    case 'bosshit': tone(200, 50, 0.4, 'sawtooth', 0.12); noise(0.3, 800, 0.14); break;
    case 'bossdead': [0, 1, 2, 3, 4, 5].forEach(i => { noise(0.4, 900, 0.16, i * 0.18); tone(160 - i * 15, 40, 0.3, 'sawtooth', 0.08, i * 0.18); }); break;
    case 'summon': tone(200, 800, 0.3, 'triangle', 0.06); break;
    case 'won': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.09, i * 0.1)); break;
    case 'ui': tone(660, 660, 0.05, 'square', 0.04); break;
    case 'buy': [784, 988, 1175].forEach((f, i) => tone(f, f, 0.1, 'square', 0.05, i * 0.06)); break;
    case 'text': tone(520 + Math.random() * 80, 500, 0.02, 'square', 0.015); break;
  }
}

// ---------------- music: a tiny step sequencer ----------------
interface Track { bpm: number; root: number; lead: OscillatorType; scale: number[]; mel: string; bass: string; arp?: string }
const MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], PHRYG = [0, 1, 3, 5, 7, 8, 10], MAJ = [0, 2, 4, 5, 7, 9, 11], PENT = [0, 3, 5, 7, 10];
// melodies are scale degrees (0-9, a-e for 10-14), '.' rest, '-' hold; 32 steps per phrase
const TRACKS: Record<string, Track> = {
  title: { bpm: 96, root: 50, lead: 'triangle', scale: MINOR,
    mel: '0-4-7-4-6-5-4-2-0-4-7-9-8-7-4---0-4-7-4-6-5-4-2-3-2-0-2-4-------', bass: '0---0---5---5---3---3---4---4---0---0---5---5---3---4---0---0---', arp: '0247024705790579035703570468046802470247057905790357046802470247' },
  w1: { bpm: 112, root: 52, lead: 'square', scale: PENT,
    mel: '0-2-4-2-3---2-0-1-2-4-5-4---2---0-2-4-2-3---5-4-3-2-1-0-1-------', bass: '0-0-0-0-3-3-3-3-1-1-1-1-2-2-2-2-0-0-0-0-3-3-3-3-1-1-2-2-0-0-0-0-', arp: '0.2.4.2.0.2.4.2.1.3.5.3.1.3.5.3.0.2.4.2.0.2.4.2.1.3.2.4.0.2.4.2.' },
  w2: { bpm: 84, root: 48, lead: 'sine', scale: DORIAN,
    mel: '4---7---6-5-4---2---4---5-------4---7---9-8-7---6---5---4-------', bass: '0-------3-------1-------4-------0-------3-------5-------0-------', arp: '0246024603570357013501350468046802460246035703570579057902460246' },
  w3: { bpm: 126, root: 45, lead: 'sawtooth', scale: PHRYG,
    mel: '0-0-1-0-4-3-1-0-0-0-1-0-5-4-3-1-0-0-1-0-4-3-1-0-7-6-5-4-3-1-0---', bass: '0-0-0-0-0-0-1-1-0-0-0-0-3-3-1-1-0-0-0-0-0-0-1-1-4-4-3-3-1-1-0-0-', arp: '0.4.0.4.0.4.1.5.0.4.0.4.3.7.1.5.0.4.0.4.0.4.1.5.4.8.3.7.1.5.0.4.' },
  w4: { bpm: 80, root: 57, lead: 'triangle', scale: MAJ,
    mel: '7---4---5---2---4---0---2-------7---4---5---9---8---7---4-------', bass: '0-------3-------5-------4-------0-------3-------4-------0-------', arp: '0479047903580358057905790468046804790479035803580468046804790479' },
  w5: { bpm: 118, root: 47, lead: 'square', scale: MINOR,
    mel: '0-7-6-7-4-7-3-7-0-7-6-7-9-8-7-4-0-7-6-7-4-7-3-7-5-4-3-2-1-2-0---', bass: '0---0---5---5---3---3---4---4---0---0---5---5---6---4---0---0---', arp: '0.7.0.7.5.c.5.c.3.a.3.a.4.b.4.b.0.7.0.7.5.c.5.c.6.d.4.b.0.7.0.7.' },
  boss: { bpm: 148, root: 43, lead: 'sawtooth', scale: PHRYG,
    mel: '0-0-0-3-0-0-4-3-0-0-0-3-5-4-3-1-0-0-0-3-0-0-4-3-7-7-6-6-5-4-3-1-', bass: '0000000000000000333333331111111100000000000000004444333311110000', arp: '0.4.7.4.0.4.7.4.3.7.a.7.1.5.8.5.0.4.7.4.0.4.7.4.4.8.b.8.1.5.8.5.' },
};
const deg = (ch: string) => ch >= 'a' ? ch.charCodeAt(0) - 87 : Number(ch);
let cur = '', timer = 0, step = 0, nextT = 0;
export function music(name: string) {
  if (name === cur) return;
  cur = name; step = 0;
  clearInterval(timer);
  const tr = TRACKS[name];
  if (!tr || !ctx) return;
  nextT = ctx.currentTime + 0.1;
  const dur = 60 / tr.bpm / 2;
  const hz = (d: number, oct: number) => 440 * Math.pow(2, (tr.root + tr.scale[d % tr.scale.length] + 12 * (Math.floor(d / tr.scale.length) + oct) - 69) / 12);
  const play = () => {
    if (!ctx || !audioState.music) { if (ctx) nextT = ctx.currentTime + 0.1; return; }
    while (nextT < ctx.currentTime + 0.25) {
      const i = step % tr.mel.length, at = nextT - ctx.currentTime;
      const m = tr.mel[i], b = tr.bass[i % tr.bass.length], a = tr.arp?.[i % tr.arp.length];
      if (m !== '.' && m !== '-') { let len = 1; while (tr.mel[(i + len) % tr.mel.length] === '-' && len < 8) len++; tone(hz(deg(m), 1), hz(deg(m), 1), dur * len * 0.95, tr.lead, 0.05, at, musicBus); }
      if (b !== '.' && b !== '-') { let len = 1; while (tr.bass[(i + len) % tr.bass.length] === '-' && len < 8) len++; tone(hz(deg(b), -1), hz(deg(b), -1), dur * len * 0.9, 'triangle', 0.09, at, musicBus); }
      if (a && a !== '.' && a !== '-') tone(hz(deg(a), 2), hz(deg(a), 2), dur * 0.5, 'sine', 0.018, at, musicBus);
      nextT += dur; step++;
    }
  };
  timer = window.setInterval(play, 60);
  play();
}
export function stopMusic() { cur = ''; clearInterval(timer); }
