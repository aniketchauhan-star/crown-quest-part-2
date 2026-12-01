#!/usr/bin/env node
/**
 * Part 2's music and its musical sound effects, played on real instruments (asked 2026-11-30: "change the bg
 * music ... music and sound effect ... do this nicely"). Until then Part 2 had Part 1's sounds, and its music
 * was made in code (js/audio.js, SONGS): the one sound left that was not a real recording (every other one
 * has been since 2026-11-20: "replace with natural").
 *
 * The instruments are real recordings: the Versilian Studios Chamber Orchestra 2, Community Edition
 * (https://github.com/sgossner/VSCO-2-CE), CC0 (public domain): a marimba, a harp, a glockenspiel, string
 * sections plucked (pizzicato) and bouncing the bow (spiccato), a flute, a clarinet, a bassoon, trumpets,
 * horns, a trombone, timpani, cymbals and hand percussion. Each note below is one of those recordings, the
 * one nearest in pitch, retuned the few semitones to its note (as a sampler plays it), in a small hall.
 *
 * Everything is in G major (the stories' key) or its E minor, so the music and the chimes over it never clash:
 *   assets/audio/music-intro.mp3   the story's opening (CQAudio.music('title')): Zippy's theme, bright, 104 BPM
 *   assets/audio/music-game.mp3    the levels (CQAudio.music('game')): the theme in E minor, tiptoeing on
 *                                  plucked strings and a bassoon past the sleeping Grumble, 92 BPM, 84 s
 *   assets/audio/music-finale.mp3  the finale (CQAudio.music('finale')): the theme on trumpets, 120 BPM, so
 *                                  Zippy's dance is four bars (8 s: js/activities.js, DANCE_FOR)
 *   and the musical sound effects, on the same instruments: correct, tryagain, focus.in, balance.level,
 *   crown.sparkle, fanfare (CONTENT.audio.overrides in js/content.js).
 * Each loop has 0.1 s of itself on each side (the game loops it from `from` to `to`: CONTENT.audio.music), so
 * it goes round with no seam whatever the MP3's own edges do.
 *
 * Run from the project folder (needs ffmpeg and Node 18+):
 *   node tools/make_music.mjs            fetch the samples (once, into art/audio/vsco/), make everything
 *   node tools/make_music.mjs intro      only one: intro | game | finale | sfx | <a cue, e.g. correct>
 *   node tools/make_music.mjs check      list each instrument's samples and their measured pitch
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIB = path.join(ROOT, 'art', 'audio', 'vsco'); // the samples (fetched, kept out of git)
const OUT = path.join(ROOT, 'assets', 'audio');
const REPO = 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/';
const TREE = 'https://api.github.com/repos/sgossner/VSCO-2-CE/git/trees/master?recursive=1';
const SR = 44100;
const HANDLE = 0.1; // s of the loop kept on each side of it in the file

/* ---------------------------------------------------------------- the instruments
 * re: which files of the library (by path); pitched: notes by the name in the file (checked against the
 * sound: measure()); sus: a held note (it lasts the note's length, then `rel` s to die away); otherwise it
 * rings as recorded, for at most `max` s. lead: s a held note is started early (bows and breath speak late).
 * pan: -1 left ... 1 right, as an orchestra sits; send: how much of it goes to the hall; db: its level. */
const INST = {
  marimba: { re: /^Percussion\/Marimba\/.*\.wav$/, pitched: true, max: 2.2, rel: 0.3, pan: -0.15, send: 0.16, db: 0 },
  glock: { re: /^Percussion\/Glock\/.*\.wav$/, pitched: true, max: 2.4, rel: 0.5, pan: 0.3, send: 0.22, db: -2 },
  harp: { re: /^Strings\/Harp\/KSHarp_[A-G]#?[2-6]_.*\.wav$/, pitched: true, max: 2.6, rel: 0.5, pan: -0.4, send: 0.24, db: 0 },
  vlnPizz: { re: /^Strings\/Violin Section\/Pizz\/.*_v[12]_rr[12]\.wav$/, pitched: true, max: 1.1, rel: 0.12, pan: -0.5, send: 0.2, db: 0 },
  vcPizz: { re: /^Strings\/Cello Section\/pizzT\/.*_v[12]_RR[12]\.wav$/, pitched: true, max: 1.4, rel: 0.15, pan: 0.4, send: 0.16, db: 0 },
  cbPizz: { re: /^Strings\/Solo Contrabass\/Pizz\/.*_v1_rr[12]\.wav$/, pitched: true, max: 1.6, rel: 0.2, pan: 0.15, send: 0.1, db: 0 },
  vlnSpic: { re: /^Strings\/Violin Section\/Spic\/.*_v[12]_rr[12]\.wav$/, pitched: true, max: 0.6, rel: 0.08, pan: -0.45, send: 0.2, db: -1 },
  flute: { re: /^Woodwinds\/Flute\/susNV\/.*_v1_1\.wav$/, pitched: true, sus: true, rel: 0.22, lead: 0.035, pan: 0.2, send: 0.26, db: 0 },
  fluteStac: { re: /^Woodwinds\/Flute\/stac\/.*_v2_rr[12]\.wav$/, pitched: true, max: 0.7, rel: 0.1, pan: 0.2, send: 0.26, db: 0 },
  clarStac: { re: /^Woodwinds\/Clarinet\/stac\/.*_v2_rr[12]_sum\.wav$/, pitched: true, max: 0.6, rel: 0.08, pan: 0.25, send: 0.2, db: 0 },
  bsnStac: { re: /^Woodwinds\/Bassoon\/stac\/.*_v2_rr[12]\.wav$/, pitched: true, max: 0.6, rel: 0.08, pan: 0.3, send: 0.16, db: 0 },
  tptStac: { re: /^Brass\/Trumpet\/stac\/.*_v[23]_rr[12]\.wav$/, pitched: true, max: 0.7, rel: 0.1, pan: 0.15, send: 0.22, db: 0 },
  tptSus: { re: /^Brass\/Trumpet\/sus\/.*\.wav$/, pitched: true, sus: true, rel: 0.2, lead: 0.02, pan: 0.15, send: 0.22, db: 0 },
  horn: { re: /^Brass\/F Horn\/sus\/.*\.wav$/, pitched: true, sus: true, rel: 0.3, lead: 0.04, pan: -0.25, send: 0.3, db: 0 },
  tbn: { re: /^Brass\/Tenor Trombone\/sus\/.*_v2_1\.wav$/, pitched: true, sus: true, rel: 0.3, lead: 0.03, pan: 0.35, send: 0.24, db: 0 },
  timp: { re: /^Percussion\/Timpani\/Timpani\d_Hit_v[34]_rr[12]_Sum\.wav$/, pitched: 'measure', max: 2.4, rel: 0.5, pan: 0.05, send: 0.2, db: 0 },
  shaker: { re: /^VSCO 1 Percussion\/varWood\/Camo's Shaker\/.*\.wav$/, max: 0.4, rel: 0.05, pan: 0.35, send: 0.08, db: 0 },
  bongo: { re: /^VSCO 1 Percussion\/drums\/other\/Bongos\/.*\.wav$/, max: 0.8, rel: 0.1, pan: -0.3, send: 0.12, db: 0 },
  hand: { re: /^Percussion\/(Conga-HitN_v[12]|Quinto-HitN_v[12]|LogDrum(Hi|Lo)_MedM_v[12])_rr[12]_Sum\.wav$/, max: 1.0, rel: 0.15, pan: 0.25, send: 0.12, db: 0 },
  snare: { re: /^VSCO 1 Percussion\/drums\/snare\/drum1\/snare1_(pp|p|mp|f)_1\.wav$/, max: 0.8, rel: 0.1, pan: 0.1, send: 0.18, db: 0 },
  bdrum: { re: /^Percussion\/BDrumNewhit_v[35]_rr1_Sum\.wav$/, max: 1.6, rel: 0.3, pan: 0, send: 0.14, db: 0 },
  cymbal: { re: /^VSCO 1 Percussion\/varMetal\/Cymbals\/.*\/(crash_hit_mp_loose|susp_hit_softmall_roll2_cresc|susp_hit_softmall_mp)\.wav$/, max: 4, rel: 0.8, pan: 0.2, send: 0.2, db: 0 },
  tamb: { re: /^VSCO 1 Percussion\/varWood\/tambourine_(up|down)(_[234])?\.wav$/i, max: 0.5, rel: 0.08, pan: 0.45, send: 0.12, db: 0 },
  gliss: { re: /^Miscellania Raw\/Misc 2\/glock_glisses\/glock_fx_up_pentatonic_med_0[12]\.wav$/, max: 3, rel: 0.4, pan: 0.25, send: 0.2, db: 0 },
};
// the flute and the trumpets each have two: a note of half a beat or less is played short (staccato)
const BOTH = { flute: ['fluteStac', 'flute'], tpt: ['tptStac', 'tptSus'] };

/* ---------------------------------------------------------------- small things */
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { maxBuffer: 1 << 30, ...opts });
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(name) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) throw new Error('not a note: ' + name);
  return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const nameOf = (m) => NAMES[((Math.round(m) % 12) + 12) % 12] + (Math.floor(Math.round(m) / 12) - 1);
const db = (x) => Math.pow(10, x / 20);
function rng(seed) { // mulberry32: the same small human wobble every time it is made
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------- fetching the library */
async function tree() {
  const f = path.join(LIB, 'tree.json');
  if (!fs.existsSync(f)) {
    const r = await fetch(TREE, { headers: { 'User-Agent': 'crown-quest-tools' } });
    if (!r.ok) throw new Error('GitHub tree: HTTP ' + r.status);
    fs.mkdirSync(LIB, { recursive: true });
    fs.writeFileSync(f, await r.text());
  }
  return JSON.parse(fs.readFileSync(f, 'utf8')).tree.filter((t) => t.type === 'blob').map((t) => t.path);
}
async function fetchAll() {
  const files = await tree();
  const want = files.filter((p) => Object.values(INST).some((s) => s.re.test(p)));
  const todo = want.filter((p) => !fs.existsSync(path.join(LIB, p)));
  let n = 0;
  async function one(p) {
    const url = REPO + p.split('/').map(encodeURIComponent).join('/');
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`);
    const dst = path.join(LIB, p);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, Buffer.from(await r.arrayBuffer()));
    if (++n % 25 === 0) console.log(`  fetched ${n}/${todo.length}`);
  }
  for (let i = 0; i < todo.length; i += 8) await Promise.all(todo.slice(i, i + 8).map(one));
  if (todo.length) console.log(`fetched ${todo.length} samples into art/audio/vsco/`);
  return want;
}

/* ---------------------------------------------------------------- the samples */
function decode(file) {
  const raw = run('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-']);
  const a = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const n = a.length >> 1, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = a[2 * i]; R[i] = a[2 * i + 1]; }
  return { L, R };
}
// Loaded when first played: trimmed to 3 ms before its sound starts, and levelled so that its loudest
// 50 ms is at -20 dBFS (the velocities of the score then mean the same on every instrument).
function load(s) {
  if (s.L) return s;
  const { L, R } = decode(s.file);
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  let on = 0;
  while (on < L.length && Math.abs(L[on]) < peak * 0.03 && Math.abs(R[on]) < peak * 0.03) on++;
  on = Math.max(0, on - Math.round(0.003 * SR));
  s.L = L.subarray(on);
  s.R = R.subarray(on);
  const w = Math.round(0.05 * SR);
  let best = 0;
  for (let i = 0; i + w < s.L.length; i += w >> 1) {
    let e = 0;
    for (let j = i; j < i + w; j++) e += s.L[j] * s.L[j] + s.R[j] * s.R[j];
    best = Math.max(best, Math.sqrt(e / (2 * w)));
  }
  s.norm = Math.min(30, 0.1 / Math.max(best, 1e-6));
  return s;
}
// The pitch a recording really sounds (YIN, on its steady part): the files' names don't all count octaves
// the same way, so each instrument's names are checked against its sound.
function measure(s, fmin = 30, fmax = 4200) {
  load(s);
  const x = s.L, start = Math.round(0.08 * SR), W = 2048, tmax = Math.min(Math.floor(SR / fmin), 2400);
  const tmin = Math.max(2, Math.floor(SR / fmax)), found = [];
  for (let f = 0; f < 6; f++) {
    const o = start + f * 1024;
    if (o + W + tmax >= x.length) break;
    const d = new Float32Array(tmax + 1);
    for (let t = 1; t <= tmax; t++) {
      let e = 0;
      for (let j = 0; j < W; j++) { const v = x[o + j] - x[o + j + t]; e += v * v; }
      d[t] = e;
    }
    let sum = 0, pick = -1;
    const c = new Float32Array(tmax + 1);
    for (let t = 1; t <= tmax; t++) { sum += d[t]; c[t] = (d[t] * t) / (sum || 1); }
    for (let t = tmin; t < tmax; t++) if (c[t] < 0.2 && c[t] <= c[t - 1] && c[t] <= c[t + 1]) { pick = t; break; }
    if (pick < 0) continue;
    const a = c[pick - 1], b = c[pick], g = c[pick + 1], den = a - 2 * b + g;
    const tau = pick + (den ? (0.5 * (a - g)) / den : 0);
    found.push(69 + 12 * Math.log2(SR / tau / 440));
  }
  if (!found.length) return null;
  found.sort((p, q) => p - q);
  return found[found.length >> 1];
}

let SAMPLES = null;
function samples(files) {
  if (SAMPLES) return SAMPLES;
  SAMPLES = {};
  for (const [name, spec] of Object.entries(INST)) {
    const list = files.filter((p) => spec.re.test(p)).map((p) => {
      const base = path.basename(p, '.wav'), nm = /_([A-G]#?)(-?\d)(?=_|$)/.exec(base);
      return {
        inst: name, key: base, file: path.join(LIB, p),
        named: spec.pitched === true && nm ? 12 * (+nm[2] + 1) + NOTE[nm[1][0]] + (nm[1][1] === '#' ? 1 : 0) : null,
        vel: +((/_v(\d)/.exec(base) || [])[1] || 1),
      };
    });
    if (!list.length) throw new Error(`no samples for ${name}`);
    SAMPLES[name] = list;
  }
  return SAMPLES;
}
// Each pitched instrument: its names' octave checked against the sound of three of its notes; the
// timpani have no notes in their names, so each drum is measured.
const tuned = {};
function tune(inst) {
  if (tuned[inst]) return;
  tuned[inst] = true;
  const list = SAMPLES[inst], spec = INST[inst];
  if (spec.pitched === 'measure') { // each drum: the middle of what its recordings measure (some don't)
    const drums = {};
    for (const s of list) (drums[s.key.split('_')[0]] ||= []).push(s);
    for (const group of Object.values(drums)) {
      const got = group.map((s) => measure(s, 60, 400)).filter((m) => m !== null).sort((a, b) => a - b);
      const mid = got.length && got[got.length - 1] - got[0] < 1 ? got[got.length >> 1] : null;
      for (const s of group) s.midi = mid;
    }
    SAMPLES[inst] = list.filter((s) => s.midi !== null);
    return;
  }
  if (!spec.pitched) return;
  const by = [...list].sort((a, b) => a.named - b.named), votes = {};
  for (const s of [by[0], by[by.length >> 1], by[by.length - 1]]) {
    const m = measure(s);
    if (m === null) continue;
    const k = Math.round((m - s.named) / 12) * 12;
    votes[k] = (votes[k] || 0) + 1;
  }
  const off = +Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0] || 0;
  for (const s of list) s.midi = s.named + off;
  spec.offset = off;
}
const rr = {};
function pick(inst, n) {
  tune(inst);
  const list = SAMPLES[inst];
  let cand;
  if (typeof n.m === 'string') { // unpitched: by name
    cand = list.filter((s) => s.key.includes(n.m));
    if (!cand.length) throw new Error(`${inst}: no sample named like ${n.m}`);
  } else {
    // the nearest recording, rather one below the note (retuned up a little: brighter) than far above
    const dist = (s) => Math.abs(n.m - s.midi) + (s.midi > n.m ? 0.25 : 0);
    const best = Math.min(...list.map(dist));
    cand = list.filter((s) => dist(s) === best);
    if (best > 7) console.warn(`  ! ${inst} ${nameOf(n.m)} is ${best.toFixed(1)} semitones from its nearest recording`);
    // the loudness layer that fits the note's velocity
    const vels = [...new Set(cand.map((s) => s.vel))].sort((a, b) => a - b);
    const want = vels[Math.min(vels.length - 1, Math.floor(n.v * vels.length * 0.999))];
    cand = cand.filter((s) => s.vel === want);
  }
  const k = inst + '|' + (typeof n.m === 'string' ? n.m : n.m);
  rr[k] = (rr[k] || 0) + 1; // round robin: a note played again is the next recording of it
  return load(cand[rr[k] % cand.length]);
}

/* ---------------------------------------------------------------- the hall (Freeverb) */
function hall(input, room = 0.8, damp = 0.32) {
  const fb = room * 0.28 + 0.7, d = damp * 0.4, pre = Math.round(0.018 * SR);
  const comb = (n) => ({ b: new Float32Array(n), i: 0, s: 0 });
  const ap = (n) => ({ b: new Float32Array(n), i: 0 });
  const C = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], A = [556, 441, 341, 225];
  const side = (sp) => ({ c: C.map((n) => comb(n + sp)), a: A.map((n) => ap(n + sp)) });
  const chans = [side(0), side(23)], out = [new Float32Array(input.length), new Float32Array(input.length)];
  for (let i = 0; i < input.length; i++) {
    const x = (i >= pre ? input[i - pre] : 0) * 0.015;
    for (let ch = 0; ch < 2; ch++) {
      const S = chans[ch];
      let y = 0;
      for (const c of S.c) {
        const o = c.b[c.i];
        c.s = o * (1 - d) + c.s * d;
        c.b[c.i] = x + c.s * fb;
        if (++c.i >= c.b.length) c.i = 0;
        y += o;
      }
      for (const a of S.a) {
        const o = a.b[a.i];
        a.b[a.i] = y + o * 0.5;
        if (++a.i >= a.b.length) a.i = 0;
        y = o - y;
      }
      out[ch][i] = y * 3;
    }
  }
  return out;
}

/* ---------------------------------------------------------------- playing a score */
function herm(a, k, f) {
  const xm1 = a[k - 1] || 0, x0 = a[k] || 0, x1 = a[k + 1] || 0, x2 = a[k + 2] || 0;
  const c = (x1 - xm1) * 0.5, v = x0 - x1, w = c + v, A = w + v + (x2 - x0) * 0.5, B = w + A;
  return ((A * f - B) * f + c) * f + x0;
}
function render(p) {
  const spb = 60 / p.bpm, body = Math.round(p.bars * 4 * spb * SR), tail = Math.round(7 * SR);
  const N = body + tail, L = new Float32Array(N), R = new Float32Array(N), send = new Float32Array(N);
  const r = rng(p.seed || 7);
  for (const n of p.notes) {
    const spec = INST[n.i], s = pick(n.i, n);
    const ratio = typeof n.m === 'string' ? n.rate || 1 : Math.pow(2, (n.m - s.midi) / 12);
    const wob = n.exact ? 0 : (r() - 0.5) * 2 * (spec.pitched ? 0.009 : 0.005); // a player, not a grid
    let at = Math.round((n.t * spb + wob - (spec.sus ? spec.lead || 0 : 0) - (n.early || 0)) * SR);
    if (at < 0) at = p.loop ? at + body : 0;
    const most = Math.floor((s.L.length - 3) / ratio), rel = Math.round((n.rel ?? spec.rel) * SR);
    const hold = spec.sus || n.hold ? Math.round(n.d * spb * SR) : Math.round((n.max ?? spec.max) * SR) - rel;
    const len = Math.min(most, hold + rel);
    const vel = Math.max(0, Math.min(1.2, n.v + (n.exact ? 0 : (r() - 0.5) * 0.06)));
    const g = Math.pow(vel, 1.5) * db(spec.db + (n.db || 0)) * s.norm * (p.gain || 1);
    const pan = Math.max(-1, Math.min(1, (n.pan ?? spec.pan) + (r() - 0.5) * 0.08));
    const gl = Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2, gr = Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
    const sendG = n.send ?? spec.send, fin = Math.round(0.002 * SR), fout = Math.round(0.01 * SR);
    for (let j = 0; j < len; j++) {
      const idx = at + j;
      if (idx >= N) break;
      const pos = j * ratio, k = pos | 0, f = pos - k;
      let e = j < fin ? j / fin : 1;
      if (j > hold) e *= 0.5 * (1 + Math.cos((Math.PI * (j - hold)) / Math.max(1, len - hold)));
      if (j > len - fout) e *= (len - j) / fout; // (a recording that ends before its note: never a click)
      const a = herm(s.L, k, f) * g * e, b = herm(s.R, k, f) * g * e;
      L[idx] += a * gl;
      R[idx] += b * gr;
      send[idx] += (a + b) * 0.5 * sendG;
    }
  }
  const [wl, wr] = hall(send, p.room ?? 0.8);
  for (let i = 0; i < N; i++) { L[i] += wl[i]; R[i] += wr[i]; }
  hp(L); hp(R);
  if (!p.loop) return { L, R };
  for (let i = body; i < N; i++) { L[i - body] += L[i]; R[i - body] += R[i]; } // the end rings on into the start
  return { L: L.slice(0, body), R: R.slice(0, body), body };
}
function hp(x, fc = 32) { // a gentle high-pass: no rumble under the music
  const w = (2 * Math.PI * fc) / SR, q = Math.SQRT1_2, al = Math.sin(w) / (2 * q), cs = Math.cos(w);
  const b0 = (1 + cs) / 2 / (1 + al), b1 = -(1 + cs) / (1 + al), b2 = b0, a1 = (-2 * cs) / (1 + al), a2 = (1 - al) / (1 + al);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y;
  }
}

/* ---------------------------------------------------------------- writing the files */
const TMP = path.join(OUT, '_music.f32');
function writeRaw(L, R, gain = 1, mono = false) {
  const n = L.length, a = new Float32Array(mono ? n : 2 * n);
  for (let i = 0; i < n; i++) {
    if (mono) a[i] = (L[i] + R[i]) * 0.5 * gain;
    else { a[2 * i] = L[i] * gain; a[2 * i + 1] = R[i] * gain; }
  }
  fs.writeFileSync(TMP, Buffer.from(a.buffer));
}
const IN = (ch) => ['-f', 'f32le', '-ar', String(SR), '-ac', String(ch), '-i', TMP];
function meter(args) {
  const out = execFileSync('sh', ['-c', 'ffmpeg -hide_banner -nostats -v verbose "$@" -af ebur128=peak=true:framelog=verbose -f null - 2>&1', 'sh', ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const I = +[...out.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1];
  const peak = +[...out.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop()[1];
  const M = Math.max(...[...out.matchAll(/ M:\s*(-?[\d.]+)/g)].map((m) => +m[1]));
  return { I, peak, M };
}

// A loop: its loudness at `target` LUFS (the game sets how loud it plays: CONTENT.audio.music), peaks kept
// under -1 dBFS (by playing it a little quieter, never a limiter, which would mark the seam); the file is
// the last HANDLE s of the loop, the loop, then its first HANDLE s.
function writeLoop(p, dst, target) {
  const { L, R, body } = render(p);
  writeRaw(L, R);
  const m = meter(IN(2));
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const gain = Math.min(db(target - m.I), db(-1.5) / peak);
  const h = Math.round(HANDLE * SR), cat = (x) => {
    const o = new Float32Array(body + 2 * h);
    o.set(x.subarray(body - h), 0); o.set(x, h); o.set(x.subarray(0, h), h + body);
    return o;
  };
  writeRaw(cat(L), cat(R), gain);
  run('ffmpeg', ['-v', 'error', '-y', ...IN(2), '-c:a', 'libmp3lame', '-q:a', '6', dst]);
  fs.unlinkSync(TMP);
  const after = meter(['-i', dst]);
  const kb = Math.round(fs.statSync(dst).size / 1024);
  console.log(`${path.relative(ROOT, dst)}: ${(body / SR).toFixed(2)} s loop (from ${HANDLE} to ${(HANDLE + body / SR).toFixed(2)}), ` +
    `${after.I.toFixed(1)} LUFS, peak ${after.peak.toFixed(1)} dBFS, ${kb} KB`);
  return { from: HANDLE, to: +(HANDLE + body / SR).toFixed(4) };
}
// A sound effect: mono, its loudest moment (400 ms, with silence after it, as it is heard) at `target`
// LUFS, as tools/make_sounds.py levels the others; peaks under -1 dBFS once encoded.
function writeSfx(p, dst, target) {
  let { L, R } = render(p);
  let end = L.length - 1;
  while (end > 0 && Math.abs(L[end]) < 1e-4 && Math.abs(R[end]) < 1e-4) end--;
  end = Math.min(L.length, end + Math.round(0.02 * SR));
  if (p.len) end = Math.min(end, Math.round(p.len * SR));
  L = L.slice(0, end); R = R.slice(0, end);
  const fo = Math.round((p.fade ?? 0.15) * SR); // its last moment fades out
  for (let i = 0; i < fo; i++) { const e = 0.5 * (1 + Math.cos((Math.PI * i) / fo)); L[end - fo + i] *= e; R[end - fo + i] *= e; }
  const padL = new Float32Array(end + Math.round(0.5 * SR)), padR = new Float32Array(padL.length);
  padL.set(L); padR.set(R);
  writeRaw(padL, padR, 1, true);
  let gain = db(target - meter(IN(1)).M);
  for (let k = 0; k < 4; k++) {
    writeRaw(L, R, gain, true);
    run('ffmpeg', ['-v', 'error', '-y', ...IN(1), '-c:a', 'libmp3lame', '-q:a', '4', dst]);
    const over = meter(['-i', dst]).peak + 1;
    if (over <= 0) break;
    gain *= db(-(over + 0.1));
  }
  fs.unlinkSync(TMP);
  console.log(`${path.relative(ROOT, dst)}: ${(end / SR).toFixed(2)} s`);
}

/* ---------------------------------------------------------------- writing music down
 * A piece is bars of 4 beats; t is in beats from its start. A melody is written a bar to a string, each
 * note NAME/beats ("F#5/.5"), "r" a rest: each bar must add up to 4. The chords are a bar each ("Am D":
 * half a bar each); the accompaniment is drawn from them by patterns of chord degrees ("1 3 5", "5+" an
 * octave up), placed from a lowest note `lo`. */
function piece(name, bpm, bars, o = {}) { return { name, bpm, bars, notes: [], chords: [], loop: true, ...o }; }
function add(p, i, t, m, d, v, x) { p.notes.push({ i, t, m, d, v, ...x }); }
function line(p, inst, bar, bars, v, x = {}) {
  bars.forEach((s, k) => {
    let t = 0;
    for (const tok of s.trim().split(/\s+/)) {
      const [nm, len] = tok.split('/'), d = +len;
      if (nm !== 'r') {
        const i = BOTH[inst] ? BOTH[inst][d <= 0.5 ? 0 : 1] : inst;
        const lift = t === 0 ? 0.06 : t === 2 ? 0.03 : 0; // the strong beats a little stronger
        add(p, i, (bar + k - 1) * 4 + t, midi(nm) + 12 * (x.oct || 0), d, v + lift, { mel: true, ...x.note });
      }
      t += d;
    }
    if (Math.abs(t - 4) > 1e-9) throw new Error(`${p.name}: bar ${bar + k} of ${inst} adds up to ${t} beats`);
  });
}
function harm(p, bar, list) { list.forEach((c, k) => { p.chords[bar + k - 1] = c; }); }
function chord(sym) {
  const m = /^([A-G])(#|b)?(m)?(7)?$/.exec(sym);
  if (!m) throw new Error('not a chord: ' + sym);
  return { sym, root: (NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12, minor: !!m[3], sev: !!m[4] };
}
function segments(p, from, to) {
  const out = [];
  for (let b = from; b <= to; b++) {
    const syms = p.chords[b - 1].split(' '), len = 4 / syms.length;
    syms.forEach((s, k) => out.push({ bar: b, t: (b - 1) * 4 + k * len, len, ch: chord(s) }));
  }
  return out;
}
const IV = (ch) => ({ 1: 0, 2: 2, 3: ch.minor ? 3 : 4, 4: 5, 5: 7, 6: 9, 7: ch.sev ? 10 : 11, 8: 12, 9: 14 });
function tone(ch, tok, lo) {
  const m = /^(\d)([+-]*)$/.exec(tok);
  let oct = 0;
  for (const c of m[2]) oct += c === '+' ? 12 : -12;
  return lo + ((((ch.root - lo) % 12) + 12) % 12) + IV(ch)[m[1]] + oct;
}
// pat: [[beat in the chord, "degrees", beats, velocity x], ...]
function comp(p, inst, from, to, lo, pat, v, x = {}) {
  for (const s of segments(p, from, to)) {
    for (const [o, degs, d, dv = 1] of pat) {
      if (o >= s.len - 1e-9) continue;
      for (const g of degs.split(' ')) add(p, inst, s.t + o, tone(s.ch, g, lo), Math.min(d, s.len - o), v * dv, x);
    }
  }
}
// grid: one character a step (16 to a bar: 16ths; 8: eighths): X strong, x, o soft, . nothing
function perc(p, inst, from, to, key, grid, v, x = {}) {
  for (let b = from; b <= to; b++) {
    for (let k = 0; k < grid.length; k++) {
      const c = grid[k];
      if (c !== '.') add(p, inst, (b - 1) * 4 + (k * 4) / grid.length, key, 0.25, v * { X: 1, x: 0.75, o: 0.5 }[c], x);
    }
  }
}

/* ---------------------------------------------------------------- the music */
// Zippy's theme: eight bars in G major, over  G | D | C | D G | Em | C | Am D | G
const THEME = [
  'G4/1 B4/.5 D5/.5 G5/1 E5/1',
  'F#5/.5 G5/.5 A5/1 D5/2',
  'E5/1 G5/.5 F#5/.5 E5/1 C5/1',
  'D5/.5 E5/.5 F#5/.5 A5/.5 G5/2',
  'B4/1 E5/.5 G5/.5 B5/1 A5/.5 G5/.5',
  'A5/1.5 G5/.5 E5/2',
  'C5/.5 D5/.5 E5/.5 G5/.5 F#5/1 A5/1',
  'G5/3 r/1',
];
const THEME_CHORDS = ['G', 'D', 'C', 'D G', 'Em', 'C', 'Am D', 'G'];

// The story's opening: bright and on its way. 4 bars of groove, the theme on the marimba, a song on the
// flute (Em C G D Em C Am D), the theme again on flute, marimba and glockenspiel.
function intro() {
  const p = piece('intro', 104, 28, { seed: 11 });
  harm(p, 1, ['G', 'Em', 'C', 'D']);
  harm(p, 5, THEME_CHORDS);
  harm(p, 13, ['Em', 'C', 'G', 'D7', 'Em', 'C', 'Am', 'D']);
  harm(p, 21, THEME_CHORDS);
  // the bass: plucked double bass, the chord's root and fifth; bouncing in the last part
  comp(p, 'cbPizz', 1, 20, 36, [[0, '1', 1, 1], [2, '5', 1, 0.8]], 0.62);
  comp(p, 'cbPizz', 21, 28, 36, [[0, '1', 1, 1], [1.5, '1', 0.5, 0.55], [2, '5', 1, 0.8], [3, '8', 1, 0.6]], 0.62);
  // the marimba's bubbling broken chords (the groove), then the harp's under the tunes
  const ARP = [[0, '1', 0.5], [0.5, '5', 0.5, 0.7], [1, '8', 0.5, 0.85], [1.5, '5', 0.5, 0.7], [2, '3+', 0.5, 0.9], [2.5, '5', 0.5, 0.7], [3, '8', 0.5, 0.85], [3.5, '5', 0.5, 0.7]];
  comp(p, 'marimba', 1, 4, 55, ARP, 0.5);
  comp(p, 'harp', 5, 28, 43, ARP, 0.35);
  // plucked violins on the off-beats
  comp(p, 'vlnPizz', 3, 4, 62, [[1, '3 5', 0.5], [3, '3 5', 0.5]], 0.42);
  comp(p, 'vlnPizz', 13, 20, 62, [[1, '3 5', 0.5], [3, '3 5', 0.5]], 0.36);
  comp(p, 'vcPizz', 21, 28, 50, [[1, '5', 0.5], [3, '3+', 0.5]], 0.42);
  // the tunes
  line(p, 'marimba', 5, THEME, 0.72);
  line(p, 'vlnPizz', 5, THEME, 0.3);
  line(p, 'flute', 13, [
    'E5/1.5 F#5/.5 G5/1 B5/1',
    'A5/2 G5/1 E5/1',
    'D5/1.5 E5/.5 G5/1 D6/1',
    'C6/1 B5/.5 A5/.5 F#5/2',
    'E5/1.5 F#5/.5 G5/1 B5/1',
    'C6/2 G5/1 E5/1',
    'A5/1.5 G5/.5 E5/1 C5/1',
    'D5/1 F#5/1 A5/2',
  ], 0.62);
  line(p, 'flute', 21, THEME, 0.6);
  line(p, 'marimba', 21, THEME, 0.6);
  line(p, 'glock', 21, THEME, 0.22, { oct: 1 });
  // hands on drums: a shaker, bongos and a low conga; lighter under the flute's song
  perc(p, 'shaker', 1, 12, 'shake', 'oXoxoXox', 0.4);
  perc(p, 'shaker', 13, 20, 'shake', 'o.o.o.o.', 0.33);
  perc(p, 'shaker', 21, 28, 'shake', 'oXoxoXox', 0.42);
  perc(p, 'bongo', 1, 12, 'HighBongo', '......x.....o.x.', 0.5);
  perc(p, 'bongo', 1, 12, 'LowBongo', '............x...', 0.52);
  perc(p, 'bongo', 21, 28, 'HighBongo', '......x...o...x.', 0.52);
  perc(p, 'bongo', 21, 28, 'LowBongo', '........x...x...', 0.52);
  perc(p, 'hand', 1, 28, 'Conga-HitN', 'x...............', 0.48);
  perc(p, 'hand', 21, 28, 'Quinto-HitN', '..........o.....', 0.44);
  return p;
}

// The levels: the theme turned to E minor, tiptoeing (Zippy creeps past the sleeping Grumble) but warm.
// A: plucked bass, cello and violins in turn on the eighths, the marimba's question and answer;
// B: a bassoon joins the bass, a clarinet's staccato tune; C: the light comes in (C G D Em C G Am D), the
// harp and a flute's long notes; A again, the glockenspiel with the marimba.
function game() {
  const p = piece('game', 92, 32, { seed: 23 });
  const A = ['Em', 'Em', 'C', 'C', 'Am', 'Am', 'D', 'D'];
  harm(p, 1, A); harm(p, 9, A);
  harm(p, 17, ['C', 'G', 'D', 'Em', 'C', 'G', 'Am', 'D']);
  harm(p, 25, A);
  const TIP = [1, 16, 25, 32];
  for (const [a, b] of [[TIP[0], TIP[1]], [TIP[2], TIP[3]]]) {
    comp(p, 'cbPizz', a, b, 36, [[0, '1', 1, 1], [2, '5', 1, 0.78]], 0.62);
    comp(p, 'vcPizz', a, b, 52, [[0.5, '3', 0.5, 0.9], [2.5, '5', 0.5]], 0.44);
    comp(p, 'vlnPizz', a, b, 64, [[1, '5', 0.5], [3, '8', 0.5, 0.85]], 0.4);
    perc(p, 'shaker', a, b, 'shake', 'o.x.o.x.', 0.32);
  }
  perc(p, 'hand', 1, 16, 'LogDrumLo', 'x.......', 0.42);
  perc(p, 'hand', 25, 32, 'LogDrumLo', 'x.......', 0.42);
  for (let b = 2; b <= 32; b += 2) if (b < 17 || b > 24) perc(p, 'hand', b, b, 'LogDrumHi', '.......o', 0.38);
  // B: the bassoon walks with the bass, the clarinet's tune
  comp(p, 'bsnStac', 9, 16, 40, [[0, '1', 0.5], [1, '5', 0.5, 0.8], [2, '8', 0.5, 0.9], [3, '5', 0.5, 0.8]], 0.42);
  line(p, 'clarStac', 9, [
    'E4/.5 r/.5 G4/.5 r/.5 B4/.5 A4/.5 G4/.5 r/.5',
    'F#4/.5 r/.5 G4/.5 r/.5 E4/1 r/1',
    'E4/.5 r/.5 G4/.5 r/.5 C5/.5 B4/.5 A4/.5 r/.5',
    'G4/.5 r/.5 E4/.5 r/.5 G4/1 r/1',
    'A4/.5 r/.5 C5/.5 r/.5 E5/.5 D5/.5 C5/.5 r/.5',
    'B4/.5 r/.5 C5/.5 r/.5 A4/1 r/1',
    'F#4/.5 r/.5 A4/.5 r/.5 D5/.5 E5/.5 F#5/.5 r/.5',
    'E5/.5 r/.5 D5/.5 r/.5 C5/.5 B4/.5 A4/1',
  ], 0.52);
  // A: the marimba asks and answers, leaving room for the voice
  const MOTIF = [
    'B4/1 E5/.5 G5/.5 B5/1 r/1',
    'A5/.5 G5/.5 F#5/.5 G5/.5 E5/1 r/1',
    'r/4',
    'r/2 E5/.5 G5/.5 C6/1',
    'B5/1 A5/.5 G5/.5 A5/1 r/1',
    'C6/.5 B5/.5 A5/.5 G5/.5 E5/1 r/1',
    'r/4',
    'r/2 F#5/.5 A5/.5 D5/1',
  ];
  line(p, 'marimba', 1, MOTIF, 0.52);
  line(p, 'marimba', 25, MOTIF, 0.5);
  line(p, 'glock', 25, MOTIF, 0.16, { oct: 1 });
  // C: the harp rolls, a flute sings, the double bass holds
  comp(p, 'cbPizz', 17, 24, 36, [[0, '1', 2], [2, '5', 2, 0.8]], 0.55);
  comp(p, 'harp', 17, 24, 43, [[0, '1', 0.5], [0.5, '5', 0.5, 0.7], [1, '8', 0.5, 0.8], [1.5, '3+', 0.5, 0.75],
    [2, '5+', 0.5, 0.8], [2.5, '3+', 0.5, 0.7], [3, '8', 0.5, 0.75], [3.5, '5', 0.5, 0.65]], 0.32);
  line(p, 'flute', 17, [
    'E5/1.5 D5/.5 E5/1 G5/1',
    'D5/3 B4/1',
    'A4/1.5 B4/.5 D5/1 F#5/1',
    'E5/3 r/1',
    'E5/1.5 D5/.5 E5/1 G5/1',
    'B5/2 A5/1 G5/1',
    'A5/1.5 G5/.5 E5/1 C5/1',
    'D5/2 A4/2',
  ], 0.37);
  perc(p, 'shaker', 17, 24, 'shake', 'o...o...', 0.28);
  return p;
}

// The finale: the theme on trumpets, 120 BPM (a bar is 2 s: Zippy dances four, the glow breathes a bar
// each way: js/activities.js), horns holding the chords, the violins' bouncing bows, timpani, drums and a
// cymbal; the second time round the flute and the glockenspiel join the tune, and it turns back to the start.
function finale() {
  const p = piece('finale', 120, 16, { seed: 31 });
  harm(p, 1, THEME_CHORDS);
  harm(p, 9, [...THEME_CHORDS.slice(0, 7), 'D']);
  line(p, 'tpt', 1, THEME, 0.72);
  const AGAIN = [...THEME.slice(0, 7), 'A5/1 F#5/1 D5/1 r/1'];
  line(p, 'tpt', 9, AGAIN, 0.74);
  line(p, 'flute', 9, AGAIN, 0.42, { oct: 1 });
  line(p, 'glock', 9, AGAIN, 0.26, { oct: 1 });
  comp(p, 'horn', 1, 16, 55, [[0, '3 5', 4]], 0.44);
  comp(p, 'tbn', 1, 16, 40, [[0, '1', 4]], 0.42);
  comp(p, 'cbPizz', 1, 16, 36, [[0, '1', 1], [1, '5', 1, 0.75], [2, '8', 1, 0.85], [3, '5', 1, 0.75]], 0.78);
  comp(p, 'vlnSpic', 1, 16, 62, [[0, '5', 0.5, 0.8], [0.5, '8', 0.5, 0.7], [1, '3+', 0.5, 0.9], [1.5, '8', 0.5, 0.7],
    [2, '5', 0.5, 0.8], [2.5, '8', 0.5, 0.7], [3, '3+', 0.5, 0.9], [3.5, '8', 0.5, 0.7]], 0.55);
  // the timpani are tuned to G and D (low): G under G, C and Em, D under D
  for (const s of segments(p, 1, 16)) {
    const r = s.ch.root;
    if (r === 7 || r === 0 || r === 4) add(p, 'timp', s.t, 43, 1, 0.65);
    else if (r === 2) add(p, 'timp', s.t, 38, 1, 0.65);
  }
  perc(p, 'bdrum', 1, 16, 'BDrumNewhit', 'x.......o.......', 0.6);
  perc(p, 'snare', 1, 7, 'snare1_p', '....x.......x...', 0.45);
  perc(p, 'snare', 9, 15, 'snare1_p', '....x.......x...', 0.47);
  for (const b of [8, 16]) { // a roll of four into the next part
    perc(p, 'snare', b, b, 'snare1_p', '....x.......', 0.45);
    [0.32, 0.4, 0.5, 0.62].forEach((v, k) => add(p, 'snare', (b - 1) * 4 + 3 + k * 0.25, 'snare1_mp', 0.25, v));
  }
  perc(p, 'tamb', 9, 16, 'tambourine', 'oxoxoxox', 0.38);
  add(p, 'cymbal', 0, 'crash_hit_mp_loose', 2, 0.45);
  add(p, 'cymbal', 32, 'crash_hit_mp_loose', 2, 0.55);
  return p;
}

/* ---------------------------------------------------------------- the musical sound effects
 * Written in seconds (60 beats a minute). Their notes are G major's five (G A B D E), so each fits the music
 * playing under it. Levels as before (tools/make_sounds.py, SFX). */
const SFX = {
  // a right answer: a glockenspiel and a marimba, D then G, "ding-ding!"
  correct: { file: 'correct', target: -19, make(p) {
    add(p, 'glock', 0, midi('D6'), 1, 0.62, { exact: true }); add(p, 'marimba', 0, midi('D5'), 1, 0.5, { exact: true });
    add(p, 'glock', 0.12, midi('G6'), 1, 0.72, { exact: true }); add(p, 'marimba', 0.12, midi('G5'), 1, 0.58, { exact: true });
  }, len: 1.0, fade: 0.35 },
  // a wrong one: soft and friendly, never a buzzer: two low marimba notes, falling (G, E)
  tryagain: { file: 'tryagain', target: -22, make(p) {
    add(p, 'marimba', 0, midi('G3'), 1, 0.6, { exact: true }); add(p, 'marimba', 0.17, midi('E3'), 1, 0.52, { exact: true });
  }, len: 0.8, fade: 0.3 },
  // "look here": three harp notes rising, D G B, a glint of glockenspiel on the last
  'focus.in': { file: 'focus-in', target: -23, make(p) {
    add(p, 'harp', 0, midi('D5'), 1, 0.5, { exact: true }); add(p, 'harp', 0.08, midi('G5'), 1, 0.55, { exact: true });
    add(p, 'harp', 0.16, midi('B5'), 1, 0.6, { exact: true }); add(p, 'glock', 0.16, midi('D6'), 1, 0.18, { exact: true });
  }, len: 0.9, fade: 0.35 },
  // the balance level: one bright struck chord that rings (glockenspiel G and D over a harp's G and D)
  'balance.level': { file: 'balance-level', target: -21, make(p) {
    add(p, 'glock', 0, midi('G5'), 1, 0.6, { exact: true }); add(p, 'glock', 0.012, midi('D6'), 1, 0.45, { exact: true });
    add(p, 'harp', 0, midi('G3'), 1, 0.45, { exact: true }); add(p, 'harp', 0.02, midi('D4'), 1, 0.42, { exact: true });
  }, len: 1.3, fade: 0.5 },
  // a crown glints: a real glockenspiel glissando up its five notes (the recording's F#-major five, played a
  // semitone higher: G major's)
  'crown.sparkle': { file: 'crown-sparkle', target: -20, make(p) {
    add(p, 'gliss', 0, 'up_pentatonic_med_01', 1, 0.7, { exact: true, rate: Math.pow(2, 1 / 12) });
  }, len: 1.1, fade: 0.4 },
  // a first-try win and the finale: trumpets "ta-ta-ta TAAA" (D D D, G) over horns, trombone, timpani and a
  // cymbal, in G
  fanfare: { file: 'fanfare', target: -17, make(p) {
    for (const [t, v] of [[0, 0.72], [0.13, 0.66], [0.26, 0.74]]) {
      add(p, 'tptStac', t, midi('D5'), 0.25, v, { exact: true }); add(p, 'tptStac', t, midi('B4'), 0.25, v * 0.8, { exact: true });
    }
    const T = 0.4, H = 1.45;
    add(p, 'tptSus', T, midi('G5'), H, 0.85, { exact: true }); add(p, 'tptSus', T, midi('D5'), H, 0.7, { exact: true });
    add(p, 'horn', T, midi('B4'), H, 0.7, { exact: true }); add(p, 'horn', T, midi('G4'), H, 0.66, { exact: true });
    add(p, 'tbn', T, midi('D3'), H, 0.6, { exact: true }); add(p, 'tbn', T, midi('G2'), H, 0.62, { exact: true });
    add(p, 'timp', T, midi('G2'), 1, 0.8, { exact: true }); add(p, 'bdrum', T, 'BDrumNewhit', 1, 0.5, { exact: true });
    add(p, 'cymbal', T, 'crash_hit_mp_loose', 1, 0.5, { exact: true }); add(p, 'glock', T, midi('G6'), 1, 0.35, { exact: true });
  }, len: 2.5, fade: 0.6 },
};

/* ---------------------------------------------------------------- checking: no clashing notes
 * At each half beat: any two notes sounding a semitone (or a major seventh, or a ninth flat) apart are
 * listed, and a melody's long note on a strong beat that is not in its chord. */
function check(p) {
  const spb = 1, warn = [];
  const sounding = (t) => p.notes.filter((n) => typeof n.m === 'number' && n.t <= t + 1e-9 &&
    t < n.t + Math.min(n.d, INST[n.i].sus ? n.d : 1));
  for (let t = 0; t < p.bars * 4; t += 0.5) {
    const ns = sounding(t);
    for (let a = 0; a < ns.length; a++) for (let b = a + 1; b < ns.length; b++) {
      const iv = Math.abs(ns[a].m - ns[b].m) % 12;
      if ((iv === 1 || iv === 11) && (ns[a].t === t || ns[b].t === t) && Number.isInteger(t)) {
        warn.push(`bar ${Math.floor(t / 4) + 1} beat ${(t % 4) + 1}: ${ns[a].i} ${nameOf(ns[a].m)} against ${ns[b].i} ${nameOf(ns[b].m)}`);
      }
    }
  }
  for (const n of p.notes) {
    if (!n.mel || n.d < 1 || n.t % 2 !== 0) continue;
    const bar = Math.floor(n.t / 4), syms = (p.chords[bar] || '').split(' ');
    const ch = chord(syms[syms.length === 2 && n.t % 4 >= 2 ? 1 : 0]), pc = ((n.m % 12) + 12) % 12;
    const tones = [0, IV(ch)[3], 7, 9, 2, ...(ch.sev ? [10] : [])].map((i) => (ch.root + i) % 12);
    if (!tones.includes(pc)) warn.push(`bar ${bar + 1}: ${n.i} holds ${nameOf(n.m)} over ${ch.sym}`);
  }
  const uniq = [...new Set(warn)];
  console.log(`${p.name}: ${p.notes.length} notes, ${uniq.length ? uniq.length + ' to look at:' : 'no clashes'}`);
  for (const w of uniq.slice(0, 40)) console.log('   ' + w);
}

/* ---------------------------------------------------------------- main */
const MUSIC = { intro: ['music-intro', intro], game: ['music-game', game], finale: ['music-finale', finale] };
const LOUD = -20; // LUFS of each loop; CONTENT.audio.music.<name>.level sets how loud the game plays it

async function main() {
  const only = process.argv[2];
  const files = await fetchAll();
  samples(files);
  if (only === 'check') {
    for (const inst of Object.keys(INST)) {
      tune(inst);
      const list = SAMPLES[inst], pitched = list.filter((s) => s.midi != null);
      const range = pitched.length ? `${nameOf(Math.min(...pitched.map((s) => s.midi)))}-${nameOf(Math.max(...pitched.map((s) => s.midi)))}` : 'unpitched';
      console.log(`${inst.padEnd(10)} ${String(list.length).padStart(3)} samples  ${range}  ${INST[inst].offset ? 'names ' + (INST[inst].offset > 0 ? '+' : '') + INST[inst].offset : ''}`);
      if (INST[inst].pitched === 'measure') console.log('           ' + list.map((s) => `${s.key.split('_')[0]} ${s.midi ? nameOf(s.midi) + ' (' + s.midi.toFixed(2) + ')' : '?'}`).join(', '));
    }
    return;
  }
  const loops = {};
  for (const [name, [file, make]] of Object.entries(MUSIC)) {
    if (only && only !== name) continue;
    const p = make();
    check(p);
    loops[name] = writeLoop(p, path.join(OUT, file + '.mp3'), LOUD);
  }
  for (const [cue, s] of Object.entries(SFX)) {
    if (only && only !== 'sfx' && only !== cue) continue;
    const p = piece(cue, 60, 1, { loop: false, seed: 5, room: 0.7, len: s.len, fade: s.fade });
    s.make(p);
    writeSfx(p, path.join(OUT, s.file + '.mp3'), s.target);
  }
  if (Object.keys(loops).length) console.log('music loops (CONTENT.audio.music):', JSON.stringify(loops));
}
main().catch((e) => { console.error(e); process.exit(1); });
