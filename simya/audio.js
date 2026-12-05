/* Simya Bulmacası — sesler (Web Audio, dosya yok; hepsi kodla üretilir) */
'use strict';
const SES = (() => {
  let ctx = null, master = null, nbuf = null, on = true;
  function init() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ctx = new AC(); } catch { return null; }
      master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination);
      nbuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(f, dur, o = {}) {
    if (!init()) return; const t = ctx.currentTime + (o.at || 0);
    const os = ctx.createOscillator(), g = ctx.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    const v = o.vol == null ? .2 : o.vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || .008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = g;
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); out = f; }
    os.connect(g); out.connect(master); os.start(t); os.stop(t + dur + .05);
  }
  function noise(dur, o = {}) {
    if (!init()) return; const t = ctx.currentTime + (o.at || 0);
    const s = ctx.createBufferSource(); s.buffer = nbuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f || 1000, t); f.Q.value = o.q || 1;
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    const g = ctx.createGain(), v = o.vol == null ? .2 : o.vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || .01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const api = {
    get on() { return on; },
    set(v) { on = !!v; if (!on && ctx) ctx.suspend(); else if (on && ctx) init(); },
    unlock() { init(); },
    tap() { tone(720, .06, { type: 'triangle', vol: .07 }); },
    plop() { tone(rnd(240, 300), .22, { f2: 80, vol: .32 }); noise(.08, { type: 'bandpass', f: 900, q: 2, vol: .12 }); tone(rnd(500, 700), .1, { at: .12, f2: 1200, vol: .06 }); },
    bubble(at = 0) { const f = rnd(280, 680); tone(f, .09, { f2: f * 1.9, vol: .1, at }); },
    remove() { tone(520, .1, { f2: 300, type: 'triangle', vol: .08 }); },
    brew(tool, dur) {
      if (tool === 'havan') { for (let t = 0; t < dur; t += .32) noise(.22, { type: 'bandpass', f: rnd(900, 1500), q: 1.4, vol: .22, at: t, att: .05 }); }
      else if (tool === 'damitici') { for (let t = .4; t < dur; t += .45) tone(rnd(1100, 1500), .12, { f2: 500, vol: .09, at: t }); noise(dur, { f: 500, vol: .05, att: .4 }); for (let t = 0; t < dur; t += .2) api.bubble(t); }
      else if (tool === 'kadeh') { [523, 659, 784, 988, 1175, 1319].forEach((f, i) => tone(f, 1.2, { type: 'sine', vol: .05, at: i * dur / 7, att: .3 })); noise(dur, { type: 'bandpass', f: 3000, q: .5, vol: .03, att: .5 }); }
      else { noise(dur, { f: 400, vol: .07, att: .3 }); for (let t = 0; t < dur; t += rnd(.08, .16)) api.bubble(t); }
    },
    success(q = 0) { const base = [523, 659, 784, 1047]; base.forEach((f, i) => tone(f, .35, { type: 'triangle', vol: .13, at: i * .08 })); if (q >= 1) tone(1319, .5, { type: 'triangle', vol: .09, at: .34 }); if (q >= 2) tone(1568, .7, { type: 'sine', vol: .08, at: .44 }); },
    discover() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .55, { type: 'triangle', vol: .12, at: i * .09 })); [1568, 2093].forEach((f, i) => tone(f, 1, { vol: .05, at: .6 + i * .12, att: .1 })); noise(1.2, { type: 'highpass', f: 6000, vol: .03, at: .5, att: .2 }); },
    mud() { tone(150, .6, { type: 'sawtooth', f2: 55, vol: .12, lp: 500 }); tone(110, .35, { f2: 70, vol: .15, at: .35 }); noise(.5, { f: 300, vol: .1, at: .1 }); },
    boom() { noise(1.4, { f: 1400, f2: 60, vol: .9, att: .005 }); tone(90, .9, { f2: 28, vol: .7, att: .005 }); noise(.5, { type: 'highpass', f: 2500, vol: .2, at: .02 }); },
    coin() { tone(988, .08, { type: 'square', vol: .06, lp: 4000 }); tone(1319, .3, { type: 'square', vol: .06, at: .08, lp: 4000 }); },
    levelup() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .3, { type: 'triangle', vol: .12, at: i * .1 })); },
    unlock() { tone(880, .25, { type: 'triangle', vol: .1 }); tone(1320, .4, { type: 'triangle', vol: .1, at: .12 }); }
  };
  return api;
})();
