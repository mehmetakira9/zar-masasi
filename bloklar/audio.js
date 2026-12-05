// Kültivasyon Blokları — kodla üretilen sesler ve arka plan müziği (Web Audio)
(function (root) {
  'use strict';
  const MIDI = m => 440 * Math.pow(2, (m - 69) / 12);
  // Âleme göre ton: kök nota, dizi (pentatonik), tempo
  const TONES = [
    { root: 50, scale: [0, 2, 4, 7, 9], bpm: 74 },   // Qi Arıtma — D, aydınlık
    { root: 52, scale: [0, 2, 5, 7, 9], bpm: 78 },   // Temel Kurma — E
    { root: 55, scale: [0, 2, 4, 7, 9], bpm: 82 },   // Altın Çekirdek — G
    { root: 53, scale: [0, 3, 5, 7, 10], bpm: 84 },  // Yeni Doğan Ruh — F, hüzünlü
    { root: 57, scale: [0, 2, 4, 7, 9], bpm: 88 },   // Ruh Dönüşümü — A
    { root: 48, scale: [0, 3, 5, 7, 10], bpm: 90 },  // Boşluk Arıtma — C, karanlık
    { root: 54, scale: [0, 2, 5, 7, 9], bpm: 94 },   // Bütünleşme — F#
    { root: 51, scale: [0, 3, 5, 7, 10], bpm: 98 },  // Büyük Yükseliş — Eb
    { root: 49, scale: [0, 3, 5, 8, 10], bpm: 102 }, // Sıkıntı Aşımı — C#, gergin
    { root: 56, scale: [0, 2, 4, 7, 9], bpm: 106 }   // Ölümsüz — Ab, parlak
  ];

  const AU = {
    ctx: null, musicOn: true, sfxOn: true, vol: 0.8, realm: 1, trib: false,
    timer: null, step: 0, nextT: 0, phrase: [], drone: null,

    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
      const ctx = this.ctx = new AC();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      comp.connect(ctx.destination);
      this.master = ctx.createGain(); this.master.gain.value = this.vol; this.master.connect(comp);
      this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = this.sfxOn ? 1 : 0; this.sfxBus.connect(this.master);
      this.musBus = ctx.createGain(); this.musBus.gain.value = this.musicOn ? 0.55 : 0; this.musBus.connect(this.master);
      // Yankı (oda/vadi hissi)
      const len = Math.floor(ctx.sampleRate * 2.6), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      this.rev = ctx.createConvolver(); this.rev.buffer = ir;
      this.revOut = ctx.createGain(); this.revOut.gain.value = 0.35; this.rev.connect(this.revOut); this.revOut.connect(this.master);
      this.revSend = ctx.createGain(); this.revSend.gain.value = 1; this.revSend.connect(this.rev);
      const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      this.noiseBuf = nb;
      if (this.musicOn && this.wantMusic) this.startMusic();
    },
    setVol(v) { this.vol = v; if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); },
    setSfx(on) { this.sfxOn = on; if (this.sfxBus) this.sfxBus.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.03); },
    setMusic(on) {
      this.musicOn = on;
      if (this.musBus) this.musBus.gain.setTargetAtTime(on ? 0.55 : 0, this.ctx.currentTime, 0.3);
    },

    // ---------- yapı taşları ----------
    tone(f, t, dur, o) {
      o = o || {}; const ctx = this.ctx;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.glide || dur));
      if (o.detune) osc.detune.value = o.detune;
      const a = o.a || 0.005, peak = o.g == null ? 0.2 : o.g;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let node = osc;
      if (o.lp) { const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f2.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur); osc.connect(f2); node = f2; }
      node.connect(g); g.connect(o.bus || this.sfxBus);
      if (o.rev) { const s = ctx.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(this.revSend); }
      osc.start(t); osc.stop(t + dur + 0.05);
    },
    noise(t, dur, o) {
      o = o || {}; const ctx = this.ctx;
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = o.type || 'lowpass'; f.Q.value = o.q || 0.8;
      f.frequency.setValueAtTime(o.f || 2000, t); if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + dur);
      const g = ctx.createGain(); const peak = o.g == null ? 0.2 : o.g;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + (o.a || 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(o.bus || this.sfxBus);
      if (o.rev) { const s = ctx.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(this.revSend); }
      src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
    },
    bell(f, t, g, bus, rev) {
      [[1, 1, 1.6], [2.76, 0.35, 0.9], [5.4, 0.15, 0.5], [0.5, 0.25, 1.2]].forEach(([m, a, d]) =>
        this.tone(f * m, t, d * (1 + (g || 0.15)), { g: (g || 0.15) * a, a: 0.003, bus, rev: rev == null ? 0.6 : rev }));
    },
    gong(f, t, g) {
      [[1, 1, 3.2], [1.48, 0.5, 2.4], [2.03, 0.4, 2], [2.76, 0.3, 1.6], [3.42, 0.2, 1.2]].forEach(([m, a, d]) =>
        this.tone(f * m, t, d, { g: g * a, a: 0.01, to: f * m * 0.985, glide: d, rev: 0.8 }));
      this.noise(t, 0.4, { f: 600, g: g * 0.4, type: 'bandpass', q: 1.5 });
    },
    pluck(f, t, g, bus) {
      this.tone(f, t, 1.3, { type: 'sawtooth', g: g * 0.5, a: 0.002, lp: f * 6, lpTo: f * 1.2, bus, rev: 0.5 });
      this.tone(f * 2, t, 0.7, { type: 'sine', g: g * 0.35, a: 0.002, bus, rev: 0.4 });
      this.tone(f, t, 1.6, { type: 'triangle', g: g * 0.5, a: 0.002, bus, rev: 0.5 });
    },
    scaleNote(deg, oct) {
      const T = TONES[(this.realm - 1) % TONES.length];
      const n = T.scale.length, o = Math.floor(deg / n), d = ((deg % n) + n) % n;
      return MIDI(T.root + 12 * (oct + o) + T.scale[d]);
    },

    // ---------- ses efektleri ----------
    sfx(name, p) {
      if (!this.ctx || !this.sfxOn) return;
      const t = this.ctx.currentTime + 0.005; p = p || {};
      switch (name) {
        case 'move': this.tone(880, t, 0.04, { type: 'triangle', g: 0.035 }); break;
        case 'rotate': this.tone(1100, t, 0.07, { type: 'triangle', g: 0.05, to: 1500, glide: 0.05 }); break;
        case 'hold': this.tone(660, t, 0.12, { g: 0.08 }); this.tone(990, t + 0.06, 0.15, { g: 0.07 }); break;
        case 'lock':
          this.tone(140, t, 0.12, { g: 0.16, to: 70 }); this.noise(t, 0.07, { f: 900, g: 0.06 }); break;
        case 'whoosh':
          this.noise(t, 0.14, { type: 'bandpass', f: 900, fTo: 3200, g: 0.06, q: 1.2, a: 0.03 });
          break;
        case 'hard':
          this.noise(t, 0.12, { type: 'bandpass', f: 3000, fTo: 400, g: 0.1, q: 1 });
          this.tone(110, t + 0.03, 0.22, { g: 0.26, to: 45 }); break;
        case 'clear': {
          const n = p.n || 1;
          for (let i = 0; i <= n; i++) this.bell(this.scaleNote(5 + i * 2, 0), t + i * 0.07, 0.11);
          this.noise(t, 0.5, { type: 'highpass', f: 5000, g: 0.04, rev: 0.6 });
          if (n >= 4) this.gong(this.scaleNote(0, -1), t + 0.1, 0.12);
          break;
        }
        case 'harmony': // element uyumu / saf satır
          [0, 2, 4, 7].forEach((d, i) => this.tone(this.scaleNote(d + 7, 0), t + i * 0.03, 1.4, { g: 0.05, rev: 1 }));
          break;
        case 'chain': {
          const k = p.k || 2;
          for (let i = 0; i < 3; i++) this.bell(this.scaleNote(3 + k + i, 0), t + 0.12 + i * 0.09, 0.09);
          break;
        }
        case 'combo': this.tone(this.scaleNote(6 + Math.min(p.c || 1, 8), 0), t, 0.25, { type: 'triangle', g: 0.06, rev: 0.4 }); break;
        case 'pill':
          if (p.type === 'arinma') {
            this.noise(t, 0.9, { type: 'bandpass', f: 400, fTo: 6000, g: 0.14, q: 2, a: 0.2, rev: 0.6 });
            [0, 4, 7, 9].forEach((d, i) => this.tone(this.scaleNote(d, 1), t + 0.1 + i * 0.05, 0.9, { g: 0.05, rev: 0.8 }));
          } else if (p.type === 'zaman') {
            this.gong(this.scaleNote(0, -2), t, 0.16);
            this.tone(this.scaleNote(4, 1), t + 0.15, 1.2, { g: 0.05, to: this.scaleNote(0, 0), glide: 1.0, rev: 1 });
          } else {
            this.noise(t, 0.25, { type: 'highpass', f: 2500, fTo: 9000, g: 0.16 });
            this.tone(2400, t + 0.02, 0.6, { type: 'sine', g: 0.08, rev: 0.8 });
            this.tone(3600, t + 0.02, 0.4, { type: 'sine', g: 0.05, rev: 0.8 });
          }
          break;
        case 'warn': this.tone(1500, t, 0.07, { type: 'square', g: 0.03, lp: 3000 }); this.tone(1500, t + 0.11, 0.07, { type: 'square', g: 0.03, lp: 3000 }); break;
        case 'strike':
          this.noise(t, 0.06, { type: 'highpass', f: 3000, g: 0.4 });
          this.noise(t + 0.02, 0.7, { f: 5000, fTo: 200, g: 0.25, rev: 0.7 });
          this.tone(70, t + 0.02, 0.9, { g: 0.35, to: 32 });
          if (p.hit) this.tone(220, t + 0.05, 0.4, { type: 'sawtooth', g: 0.08, to: 90, lp: 1200 });
          break;
        case 'tribStart':
          this.noise(t, 1.8, { f: 140, fTo: 500, g: 0.25, a: 0.8, rev: 0.6 });
          this.tone(55, t, 1.8, { g: 0.2, a: 0.6, to: 48 });
          this.tone(this.scaleNote(0, 0), t + 0.3, 1.4, { type: 'sawtooth', g: 0.03, lp: 900, a: 0.4 });
          break;
        case 'realm':
          this.gong(this.scaleNote(0, -1), t, 0.2);
          [0, 2, 4, 5, 7, 9].forEach((d, i) => this.bell(this.scaleNote(d, 1), t + 0.25 + i * 0.09, 0.09));
          [0, 4, 7].forEach(d => this.tone(this.scaleNote(d, 0), t + 0.8, 2.6, { type: 'triangle', g: 0.05, a: 0.3, rev: 1 }));
          break;
        case 'fail':
          [4, 3, 1, 0].forEach((d, i) => this.tone(this.scaleNote(d, 0), t + i * 0.16, 0.5, { type: 'triangle', g: 0.08, to: this.scaleNote(d, 0) * 0.97, rev: 0.6 }));
          this.noise(t, 0.8, { f: 300, g: 0.15 });
          break;
        case 'gameover':
          [7, 5, 4, 2, 0].forEach((d, i) => this.pluck(this.scaleNote(d, 0), t + i * 0.22, 0.12));
          this.gong(this.scaleNote(0, -2), t + 1.1, 0.14);
          break;
        case 'start': [0, 4, 7].forEach((d, i) => this.bell(this.scaleNote(d, 1), t + i * 0.08, 0.08)); break;
        case 'ui': this.tone(740, t, 0.06, { type: 'triangle', g: 0.04 }); break;
        case 'slowEnd': this.tone(this.scaleNote(0, 1), t, 0.4, { g: 0.05, to: this.scaleNote(4, 1), glide: 0.3 }); break;
        case 'time': this.tone(1200, t, 0.08, { type: 'triangle', g: 0.05 }); break;
      }
    },

    // ---------- müzik ----------
    setRealm(r) { this.realm = r; this.phrase = []; if (this.drone) this.restartDrone(); },
    setTrib(on) { this.trib = on; },
    startMusic() {
      this.wantMusic = true;
      if (!this.ctx || this.timer) return;
      this.nextT = this.ctx.currentTime + 0.15; this.step = 0; this.phrase = [];
      this.restartDrone();
      this.timer = setInterval(() => this.schedule(), 60);
    },
    stopMusic() {
      this.wantMusic = false;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      this.stopDrone();
    },
    stopDrone() {
      if (!this.drone) return; const t = this.ctx.currentTime;
      this.drone.g.gain.setTargetAtTime(0.0001, t, 0.4);
      const d = this.drone; setTimeout(() => d.oscs.forEach(o => { try { o.stop(); } catch (e) { } }), 2000);
      this.drone = null;
    },
    restartDrone() {
      this.stopDrone(); if (!this.ctx) return;
      const ctx = this.ctx, t = ctx.currentTime, T = TONES[(this.realm - 1) % TONES.length];
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 2.5);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 2;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 250;
      lfo.connect(lg); lg.connect(f.frequency);
      const oscs = [lfo];
      [[T.root - 12, 0, 'sine'], [T.root - 5, 4, 'triangle'], [T.root - 12, -6, 'sawtooth']].forEach(([m, det, type]) => {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = MIDI(m); o.detune.value = det;
        const og = ctx.createGain(); og.gain.value = type === 'sawtooth' ? 0.25 : 1;
        o.connect(og); og.connect(f); o.start(t); oscs.push(o);
      });
      lfo.start(t);
      f.connect(g); g.connect(this.musBus);
      const s = ctx.createGain(); s.gain.value = 0.5; g.connect(s); s.connect(this.revSend);
      this.drone = { g, oscs };
    },
    makePhrase() {
      // 16 adımlık (iki ölçü) basit, kendini tekrar eden ezgi
      const p = []; let deg = 5 + Math.floor(Math.random() * 3);
      for (let i = 0; i < 16; i++) {
        const strong = i % 4 === 0;
        if (strong || Math.random() < 0.38) {
          deg += [-2, -1, -1, 1, 1, 2, 0, 3, -3][Math.floor(Math.random() * 9)];
          deg = Math.max(2, Math.min(11, deg));
          p.push(deg);
        } else p.push(null);
      }
      p[14] = null; p[15] = null;
      return p;
    },
    schedule() {
      const ctx = this.ctx; if (!ctx) return;
      const T = TONES[(this.realm - 1) % TONES.length];
      const bpm = T.bpm * (this.trib ? 1.12 : 1);
      const stepDur = 60 / bpm / 2;
      while (this.nextT < ctx.currentTime + 0.3) {
        const s = this.step % 64, t = this.nextT;
        if (s % 32 === 0 || !this.phrase.length) { this.phrase = this.makePhrase(); this.variant = this.makePhrase(); }
        const ph = (Math.floor(s / 16) % 2 === 0) ? this.phrase : this.variant;
        const deg = ph[s % 16];
        if (deg != null) this.pluck(this.scaleNote(deg, 0), t, 0.07, this.musBus);
        if (s % 16 === 0) this.tone(this.scaleNote(0, -2), t, 2.2, { type: 'triangle', g: 0.09, a: 0.02, bus: this.musBus, rev: 0.3 });
        if (s % 16 === 8) this.tone(this.scaleNote(3, -2), t, 1.6, { type: 'triangle', g: 0.06, a: 0.02, bus: this.musBus, rev: 0.3 });
        if (s === 0) this.bell(this.scaleNote(7, 1), t, 0.04, this.musBus, 1);
        // tahta tokmak (çok hafif)
        if (s % 8 === 0) this.noise(t, 0.05, { type: 'bandpass', f: 1800, q: 6, g: 0.05, bus: this.musBus });
        if (this.trib) {
          if (s % 4 === 0) { this.tone(70, t, 0.3, { g: 0.22, to: 45, bus: this.musBus }); this.noise(t, 0.12, { f: 300, g: 0.06, bus: this.musBus }); }
          if (s % 8 === 6) this.tone(70, t, 0.25, { g: 0.14, to: 45, bus: this.musBus });
        }
        this.nextT += stepDur; this.step++;
      }
    }
  };
  root.AU = AU;
})(window);
